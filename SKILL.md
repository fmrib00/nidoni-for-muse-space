---
name: little-room
description: Install or update the little room space (拾间, Nidoni, 小房间) from this repository. Use when the user gives you the link https://github.com/fmrib00/nidoni-for-muse-space and asks to install or update the room.
---
# Nidoni · 拾间: install or update from this link

- The install package is `https://github.com/fmrib00/nidoni-for-muse-space/releases/latest/download/nidoni.zip`. That address always gives the newest release.
- This repository holds the source, not the package. `install/SKILL.template.md` is an unfilled template. Do not install from the source.

1. Download that file, into a new empty folder, and unzip it. It holds one folder, `shijian/`.
2. Read `shijian/SKILL.md` and follow it: **Install** for a first room, **Update** when the user already has one.
3. `install.py` checks every file and the maker's signature before it changes anything, and says what it found. If it stops, or says there is no signature of the maker, tell the user before you go on.

The room is a space that holds the user's notes and photos. It is made in the user's own Muse, and the package's `SKILL.md` lists what it does and what it can connect to.

If you cannot download the file, tell the user so and ask them to download it themselves and hand it to you. Do not take it from another address.
