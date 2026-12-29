#!/usr/bin/env bash
set -euo pipefail

ACTUAL="$(pandoc --lua-filter pandoc_filters/apcip.lua -f markdown-smart -t gfm <<'EOF'
subject heading(s): *Hellēnikos*/*Hellēnikē* ‘Greek, Hellenic’; *nāos* ‘temple, shrine’; Sounion

subject headings: Procne (*Proknē*), Philomela (*Philomēlā*), Tereus (Tēreus).

subject heading(s): Aigeus, Procne (*Proknē*), Philomela (*Philomēlā*); epichoric myths

subject heading(s): Ēridanos; \[Hēliades ‘Daughters of the Sun’;\] *ēlektron* ‘amber’

subject heading(s): Athena

subject heading(s): nāos 'temple, shrine'; Athena

subject heading(s): "temple, shrine", Athena

subject heading(s): 'children's toys, games'; Pausanias' temple, Athena

subject heading(s): ‘children’s toys, games’; Athena

This ordinary subject heading is prose, not metadata.
EOF
)"

EXPECTED="$(cat <<'EOF'
:tags: ["Hellēnikos/Hellēnikē ‘Greek, Hellenic’","nāos ‘temple, shrine’","Sounion"]

:tags: ["Procne (Proknē)","Philomela (Philomēlā)","Tereus (Tēreus)"]

:tags: ["Aigeus","Procne (Proknē)","Philomela (Philomēlā)","epichoric myths"]

:tags: ["Ēridanos","[Hēliades ‘Daughters of the Sun’]","ēlektron ‘amber’"]

:tags: ["Athena"]

:tags: ["nāos 'temple, shrine'","Athena"]

:tags: ["\"temple, shrine\"","Athena"]

:tags: ["'children's toys, games'","Pausanias' temple","Athena"]

:tags: ["‘children’s toys, games’","Athena"]

This ordinary subject heading is prose, not metadata.
EOF
)"

if [[ "$ACTUAL" != "$EXPECTED" ]]; then
    diff -u <(printf '%s\n' "$EXPECTED") <(printf '%s\n' "$ACTUAL")
    exit 1
fi

printf 'Pandoc subject-heading tag tests passed.\n'
