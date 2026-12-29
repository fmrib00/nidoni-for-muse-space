#!/usr/bin/env python3
# © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
"""Makes the small install package for users: python3 tools/pack.py <out.zip>. Run tools/build.mjs first."""
import hashlib, json, pathlib, re, sys, zipfile

R = pathlib.Path(__file__).resolve().parent.parent
T = R / "template"
files = {"SKILL.md": R / "install/SKILL.template.md", "install.py": R / "install/install.py", "backup.py": R / "tools/backup.py"}
files |= {f"space/{f.relative_to(T).as_posix()}": f for d in ("server", "client") for f in sorted((T / d).rglob("*")) if f.is_file()}
files["space/drizzle/little_room.sql"] = T / "drizzle/0002_little_room.sql"
EN = re.search(r"\ben: '([^']+)'", (R / "web/name.js").read_text(encoding="utf8"))[1]  # the English name is kept only there
text = "\n\n---\n\n".join((R / n).read_text(encoding="utf8").strip() for n in ("NOTICE", "LICENSE", "LICENSE-CLOSED.md", "LICENSE-ART.md", "TRADEMARKS.md", "THIRD-PARTY.md")).replace("{{EN}}", EN) + "\n"
NAME = (R / "web/name.js").read_text(encoding="utf8")
READING, SHOP = "reading: true" in NAME, re.search(r"\bshop: '([^']*)'", NAME)[1]  # the program for readings goes in only once there are any
WISH = re.search(r"\bwish: '([^']+)'", NAME)[1]
HOME, ZIP = (re.search(rf"\b{k}: '([^']+)'", NAME)[1] for k in ("home", "zip"))  # the public repository and the file name of the newest package there
def cut(t):
    return re.sub(r"/\*/?voice\*/", "", t) if READING else re.sub(r"/\*voice\*/.*?/\*/voice\*/", "", t, flags=re.S)
def skill(b):
    return cut(b.decode().replace("{{EN}}", EN).replace("{{SHOP}}", SHOP).replace("{{WISH}}", WISH).replace("{{HOME}}", HOME).replace("{{ZIP}}", f"{HOME}/releases/latest/download/{ZIP}")).encode()
out = {name: skill(f.read_bytes()) if name == "SKILL.md" or name.endswith(".ts") else f.read_bytes() for name, f in files.items()} | {"LICENSES.md": text.encode()}
# Five places may connect to something outside, all in privileged.ts: redeeming (SHOP), the weekly look for a newer version (NEWS, reads only), a wish the user sends (WISH), a work the user uploads to the shop (SHOP too; off until an upload code was redeemed) and the weather of the city they chose (api.met.no). The page gets the user's own files back
# from this space and refuses every other address (ownPiece in web/app.js). Anything else stops the packing.
PAGE = "space/client/src/room/page.js"
OWN = "if (new URL(u, location.href).origin !== location.origin) throw Error('not from this space'); return fetch(u); }"
CALLS = re.compile(rb"urllib\.request|\bfetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts|child_process")
calls = {n: len(CALLS.findall(b)) for n, b in out.items() if not n.endswith((".md", "three.min.js")) and CALLS.search(b)}
if calls != {"space/server/src/privileged.ts": 6 if READING else 5, PAGE: 1} or out[PAGE].decode().count(OWN) != 1 or out["space/server/src/privileged.ts"].decode().count("await fetch(NEWS, { headers: { Accept: \"application/json\" }, signal:") != 1:
    sys.exit(f"These files could connect to something: {calls}")
# The addresses and public keys in privileged.ts are filled in by tools/build.mjs. If one is missing, the build did not run last: the package could not be verified and rooms would not hear of new versions.
FILLED = out["space/server/src/privileged.ts"].decode()
NEED = [f'const SHOP: string = "{SHOP}";', f'const WISH: string = "{WISH}";', 'fetch(`${WISH}/api/wish`', 'fetch(`${SHOP}/api/redeem`', 'fetch(`${SHOP}/api/${act === "send" ? "upload" : "mine"}`', 'fetch(`https://api.met.no/weatherapi/', f'const NEWS: string = "{HOME}/releases/latest/download/news.json";', *re.findall(r"'([A-Za-z0-9+/=]{100,})'", (R / "web/keys.js").read_text(encoding="utf8"))]
if any(n not in FILLED for n in NEED):
    sys.exit("privileged.ts is missing an address or a public key. Run tools/build.mjs, then pack again.")
VERSION = re.search(r"\bversion: '([^']+)'", (R / "web/name.js").read_text(encoding="utf8"))[1]
# Every test package has its own number, readable in release.json and on the 关于 page: Muse takes two packages with the same version for the same one.
if (re.search(r"-(test\d+)\.zip$", sys.argv[1] if len(sys.argv) > 1 else "") or ["", ""])[1] != (VERSION.split() + [""])[1]:
    sys.exit(f"The file name and the version in web/name.js ({VERSION}) do not name the same test number.")
# install/news.json goes up beside the package at every release: rooms read it once a week. It must name this version, in three languages.
news = json.loads((R / "install/news.json").read_text(encoding="utf8"))
if news.get("format") != 1 or news["version"] != VERSION.split()[0] or any(not 1 <= len(news["say"].get(k, [])) <= 3 or any(len(t) > 200 for t in news["say"][k]) for k in ("hans", "hant", "en")):
    sys.exit("install/news.json does not fit this version. Write the version and one to three short lines in hans, hant and en.")
# The installer checks every file against this list. An official release also carries release.sig, made with a key that is not in this repository.
out["release.json"] = (json.dumps({"release": 1, "version": VERSION, "files": {n: hashlib.sha256(b).hexdigest() for n, b in sorted(out.items())}}, indent=1, ensure_ascii=False) + "\n").encode()
with zipfile.ZipFile(sys.argv[1], "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for name, b in out.items():
        z.writestr(zipfile.ZipInfo("shijian/" + name, (2026, 1, 1, 0, 0, 0)), b, zipfile.ZIP_DEFLATED, 9)
print(len(out), "files", pathlib.Path(sys.argv[1]).stat().st_size // 1024, "KB")
# The file for the release page, made from the same source as the package. Its name there is always news.json; see the format in install/NEWS-FORMAT.md.
beside = pathlib.Path(sys.argv[1]).with_suffix(".news.json")
beside.write_text(json.dumps({"format": 1, "version": news["version"], "say": {k: news["say"][k] for k in ("hans", "hant", "en")}}, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
print("news:", beside.name)
