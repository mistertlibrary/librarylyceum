# The faces in this folder

Every copyright line below was read out of the font binary sitting beside it —
its `name` table, fields 0, 13 and 14 — not from a search result. Where a file
could not say who made it, the line was taken from the family's upstream
`OFL.txt` and the source is named.

This file exists because the license asks for it. OFL 1.1, condition 2:
redistributed copies must each carry the copyright notice and the license,
"either as stand-alone text files, human-readable headers or in the appropriate
machine-readable metadata fields." `OFL.txt` beside this note is the license;
this note is the notice.

---

## Under the SIL Open Font License, Version 1.1

See `OFL.txt`.

| Family | Copyright | Files |
| --- | --- | --- |
| Cinzel | Copyright 2020 The Cinzel Project Authors (https://github.com/NDISCOVER/Cinzel) | `cinzel-400`, `-600`, `-700` |
| Cormorant Garamond | Copyright 2015 the Cormorant Project Authors (github.com/CatharsisFonts/Cormorant) | `cormorant-garamond-300-700`, `-300-700-italic` |
| EB Garamond | Copyright 2017 The EB Garamond Project Authors (https://github.com/octaviopardo/EBGaramond12) | `eb-garamond-400-800`, `-400-800-italic` |
| Fraunces | Copyright 2020 The Fraunces Project Authors (github.com/undercasetype/Fraunces) | `fraunces-400`, `-500`, `-500-italic`, `-600`, `-700`, `-800`, `-800-italic`, `-900` |
| Hanken Grotesk | Copyright 2021 The Hanken Grotesk Project Authors (https://github.com/marcologous/hanken-grotesk) | `hanken-grotesk-400`, `-400-italic`, `-500`, `-600`, `-700` |
| IBM Plex Mono | Copyright 2017 IBM Corp. All rights reserved. | `ibm-plex-mono-400`, `-400-italic`, `-500`, `-600` |
| IM Fell English | © 2007 Igino Marini (www.iginomarini.com), with Reserved Font Name IM FELL English Roman / IM FELL English Italic | `im-fell-english-400`, `-400-italic` |
| Inter | Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter) | `inter-400`, `-500`, `-600`, `-700` |
| JetBrains Mono | Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono) | `jetbrains-mono-400`, `-400-italic`, `-500`, `-700` |
| Libre Franklin | Copyright 2020 The Libre Franklin Project Authors (https://github.com/googlefonts/Libre-Franklin) | `libre-franklin-100-900` |
| Lora | Copyright 2011 The Lora Project Authors (https://github.com/cyrealtype/Lora-Cyrillic), with Reserved Font Name "Lora". | `lora-400`, `-400-italic`, `-600`, `-600-italic` |
| Newsreader | Copyright 2020 The Newsreader Project Authors (http://github.com/productiontype/Newsreader) | `newsreader-400`, `-400-italic`, `-500`, `-600` |
| Playfair Display | Copyright 2017 The Playfair Display Project Authors (https://github.com/clauseggers/Playfair-Display), with Reserved Font Name "Playfair Display". | `playfair-display-400`, `-400-italic`, `-700`, `-700-italic` |

Reserved Font Names are declared for IM Fell English, Lora and Playfair Display.
Under condition 3 a modified version may not be released under those names. We
subset and re-encode; we do not rename or redraw, so nothing here is a Modified
Version in the license's sense.

## OpenDyslexic — one license again

All four files are the SIL OFL generation of the project.

| Files | What the binary says |
| --- | --- |
| `opendyslexic-400.woff2`, `opendyslexic-700.woff2`, `opendyslexic-400-italic.woff2`, `opendyslexic-700-italic.woff2` | Copyright © 2019 by Abbie Gonzalez. License field names the SIL OFL and a Reserved Font Name OpenDyslexic. |

The two italics were replaced on 18 September 2026. They had been the older,
pre-OFL generation, carried forward from copies already self-hosted in the guide
network: `.woff` rather than `.woff2`, and licensed CC BY 3.0 over Bitstream
originals rather than under the OFL. The family now sits on one license, and the
italics are `.woff2` besides.

The replacements come from the Fontsource distribution of OpenDyslexic 5.3.0,
subset here to exactly the codepoint set of `opendyslexic-400.woff2` so the four
files cover the same characters. 229 of the roman's 231 codepoints survive; the
two that do not, U+25FC and U+FB04, were absent from the old italics as well, so
nothing regresses. U+00A0 is mapped onto the space glyph.

One difference worth knowing. The romans are TrueType outlines with hinting
tables; the new italics are CFF outlines without them. This is ordinary in a
self-hosted family and renders correctly, but it is not a like-for-like swap at
the binary level. The visual argument for the change is stronger than the
license argument: the old CC BY italic was a narrower face that did not match
the roman's proportions, and the OFL italic does.

**Not yet removed:** `opendyslexic-400-italic.woff` and
`opendyslexic-700-italic.woff` are still in this directory and still in the
repository. Nothing references them. They want `git rm`.

## Five files that could not say what they are

`cormorant-garamond-300-700.woff2`, `cormorant-garamond-300-700-italic.woff2`,
`eb-garamond-400-800.woff2`, `eb-garamond-400-800-italic.woff2` and
`libre-franklin-100-900.woff2` arrived with their `name` tables stripped: no
family, no copyright, no license field. Their copyright lines in the table above
come from the families' upstream `OFL.txt` in `github.com/google/fonts`.

On 11 December 2026 those fields were written back into the five binaries:
copyright (name ID 0), family (1), full name (4), PostScript name (6), license
description (13) and license URL (14), using the upstream copyright lines above.
Nothing else changed. Every glyph, metric and layout table is identical to the
file it replaced; only `head` differs, because its checksum and modified date are
recalculated on save. The files now identify themselves.

## One more artifact worth noting

The Newsreader files report their typographic family as `Newsreader 16pt 16pt` —
the optical-size token doubled. Harmless, since the `@font-face` rules name the
family themselves, but it is another sign that these came through a subsetter
that was not careful with the `name` table.
