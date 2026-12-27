# news.json

Rooms read this one file at most once a week to learn that there is a newer version. Name, place and format stay as they are for good, because rooms that were installed long ago still read it.

- Place: a file named `news.json` beside the package in every release: `https://github.com/fmrib00/nidoni-for-muse-space/releases/latest/download/news.json`
- Source: `install/news.json` in this repository. `tools/pack.py` stops when it does not name the version being packed or a language is missing, and writes the file for the release beside the package.

| Field | |
|---|---|
| `format` | always 1 |
| `version` | the version of the package in the same release, digits and dots: `"0.16.7"` |
| `say` | `hans`, `hant`, `en`: in each, one to three lines of plain text, at most 200 characters a line |

New fields may be added. The fields above are never renamed, removed or given another meaning. The text is only shown; the sentence for updating is part of the room, not of this file.
