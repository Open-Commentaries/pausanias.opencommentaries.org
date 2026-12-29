#!/usr/bin/env bash

FILE="static/commentaries/apcip.docx"
MARKDOWN="static/commentaries/tlg0525.tlg001.apcip-nagy.md"

pandoc --lua-filter pandoc_filters/apcip.lua \
    -f docx+styles --track-changes=accept \
    --extract-media=static/commentaries/img "$FILE" \
    --reference-location=block \
    --standalone \
    -t gfm -o "$MARKDOWN" && \
    sed 's/static//g' "$MARKDOWN" > "$MARKDOWN.tmp" && \
    mv "$MARKDOWN.tmp" "$MARKDOWN"
