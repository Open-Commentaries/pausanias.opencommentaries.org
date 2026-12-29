local locationPattern = "{(%d+%.%d+%.%d+)}"
local authors = {}
local title = ""
local urn = "urn:cts:greekLit:tlg0525.tlg001.apcip-nagy"

function Meta(m)
    m.authors = authors
    m.base_urn = urn
    m.title = title

    return m
end

local function normalizeWhitespace(value)
    -- DOCX uses non-breaking spaces throughout the subject headings. Lua's
    -- %s character class does not include their UTF-8 byte sequence.
    value = value:gsub("\194\160", " ")
    value = value:gsub("%s+", " ")

    return (value:gsub("^%s+", ""):gsub("%s+$", ""))
end

local function splitSubjectHeadings(value)
    value = normalizeWhitespace(value)

    local tags = {}
    local seen = {}
    local current = {}
    local characters = {}

    for _, codepoint in utf8.codes(value) do
        table.insert(characters, utf8.char(codepoint))
    end

    local function isAsciiOpeningQuote(index)
        local previous = characters[index - 1] or ""

        return previous == ""
            or previous:match("%s") ~= nil
            or string.find("([{", previous, 1, true) ~= nil
    end

    local function isClosingQuote(index)
        local following = characters[index + 1] or ""

        return following == ""
            or following:match("%s") ~= nil
            or string.find(",;:.!?)]}", following, 1, true) ~= nil
    end

    local roundDepth = 0
    local squareDepth = 0
    local inSingleQuotes = false
    local inDoubleQuotes = false

    local function pushTag()
        local tag = normalizeWhitespace(table.concat(current))
        tag = tag:gsub("%s*%.%s*$", "")

        if tag ~= "" and not seen[tag] then
            table.insert(tags, tag)
            seen[tag] = true
        end

        current = {}
    end

    local index = 1

    while index <= #characters do
        local character = characters[index]
        local isDelimiter = false

        if (character == ";" or character == ",")
            and not inSingleQuotes
            and not inDoubleQuotes
            and roundDepth == 0 then
            if squareDepth == 0 then
                isDelimiter = true
            elseif character == ";" and characters[index + 1] == "]" then
                -- One source heading places a list semicolon immediately
                -- before a closing bracket. Keep the bracket with its tag.
                table.insert(current, "]")
                squareDepth = squareDepth - 1
                index = index + 1
                isDelimiter = true
            end
        end

        if isDelimiter then
            pushTag()
        else
            if character == "‘" and not inDoubleQuotes then
                inSingleQuotes = true
            elseif character == "’" and not inDoubleQuotes then
                if inSingleQuotes and isClosingQuote(index) then
                    inSingleQuotes = false
                end
            elseif character == "“" and not inSingleQuotes then
                inDoubleQuotes = true
            elseif character == "”" and not inSingleQuotes then
                inDoubleQuotes = false
            elseif character == "'" and not inDoubleQuotes then
                if inSingleQuotes then
                    if isClosingQuote(index) then
                        inSingleQuotes = false
                    end
                elseif isAsciiOpeningQuote(index) then
                    inSingleQuotes = true
                end
            elseif character == '"' and not inSingleQuotes then
                if inDoubleQuotes then
                    if isClosingQuote(index) then
                        inDoubleQuotes = false
                    end
                elseif isAsciiOpeningQuote(index) then
                    inDoubleQuotes = true
                end
            elseif not inSingleQuotes and not inDoubleQuotes then
                if character == "(" then
                    roundDepth = roundDepth + 1
                elseif character == ")" and roundDepth > 0 then
                    roundDepth = roundDepth - 1
                elseif character == "[" then
                    squareDepth = squareDepth + 1
                elseif character == "]" and squareDepth > 0 then
                    squareDepth = squareDepth - 1
                end
            end

            table.insert(current, character)
        end

        index = index + 1
    end

    pushTag()

    return tags
end

function Para(para)
    local text = normalizeWhitespace(pandoc.utils.stringify(para.content))
    local lowerText = text:lower()
    local prefix = lowerText:match("^subject%s+heading%(s%)%s*:")
        or lowerText:match("^subject%s+headings%s*:")

    if prefix == nil then
        return para
    end

    local tags = splitSubjectHeadings(text:sub(#prefix + 1))

    -- A raw Markdown block keeps the JSON on one line when Pandoc wraps the
    -- rest of the document. parseCitable turns this into structured metadata.
    return pandoc.RawBlock("markdown", ":tags: " .. pandoc.json.encode(tags))
end

function Str(str)
    local _, _, location = str.text:find(locationPattern)

    if location ~= nil then
        local citation = "@" .. urn .. ":" .. location

        return {
            pandoc.Str("---"),
            pandoc.Str("\n\n"),
            pandoc.Str(citation),
            pandoc.Str("\n\n")
        }
    end
end

function Div(div)
    local custom_style = div.attributes["custom-style"]

    if custom_style == "chs_h2" then
        return pandoc.Header(2, pandoc.utils.stringify(div.content), div.attr, div.classes)
    end

    if custom_style == "chs_h3" then
        -- we need to unwrap chs_h3 headings because they
        -- contain the references that are turned into URNs
        -- in the next filter
        return div.content
    end

    if custom_style == "chs_h4" then
        return pandoc.Header(4, pandoc.utils.stringify(div.content), div.attr, div.classes)
    end

    if custom_style == "chs_h5" then
        return pandoc.Header(5, pandoc.utils.stringify(div.content), div.attr, div.classes)
    end

    if custom_style == "chs_h6" then
        return pandoc.Header(6, pandoc.utils.stringify(div.content), div.attr, div.classes)
    end

    if custom_style == "chs_essay_author" then
        table.insert(authors, pandoc.utils.stringify(div.content))
        return pandoc.Str("")
    end

    if custom_style == "chs_chapter_title" then
        title = pandoc.utils.stringify(div.content)
        return pandoc.Str("")
    end

    if custom_style == "chs_normal" or
        custom_style == "chs_normal_posthead" then
        return div.content
    end

    return div
end

function Span(span)
    if span.attributes["custom-style"] == "chs_translit_Greek" then
        return pandoc.Emph(span.content)
    end

    return span
end
