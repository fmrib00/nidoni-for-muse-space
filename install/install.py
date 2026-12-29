#!/usr/bin/env python3
# © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
"""Puts the little room into a space, or updates the room that is there:

  python3 install.py find <folder> [<folder> ...]       lists the little rooms below these folders, changes nothing
  python3 install.py new <space>                        a fresh space without a room
  python3 install.py update <space> [<database file>]   a space that already holds a little room
  python3 install.py redeeming <space> off|on           leaves redeeming out of a room, or puts it back; build once afterwards
  python3 install.py update <space> never-opened        the same, for an install that stopped before the room was ever opened

new stops where a room is already, update stops where there is none; neither changes anything then.

On an update it first writes a backup of the room outside the space and stops if
it cannot. Then it copies the files in space/, adds the four room_ tables as the next migration
if they are not there yet, makes shared/kits and the room's random number, and keeps
the tools and SKILL.md in <space>/shijian/ for later. It connects to nothing. Python's standard library only.
"""
import base64, hashlib, json, os, pathlib, re, secrets, shlex, shutil, sys, time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
sys.dont_write_bytecode = True  # no __pycache__ in the space
import backup

SRC = pathlib.Path(__file__).resolve().parent / "space"
# The maker's server for redeem codes, and the public keys of official releases. Both are filled in by the build.
SHOP = "https://redeem.wonderagent.tw"
RELEASE = {"release-1":"MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEmkuI8z2Af3DGLKJ45j+xwCc7WciofQYy1cLvltqy3EOOw2SFkfuwtbZQGrBiZ0mEWJYG4Tsa8xZIJiGzEzsSdQ=="}


def signed(text, sig, spki):
    """ECDSA on P-256 with SHA-256, checking only: the standard library has no signature check of its own."""
    p, a, n = 2**256 - 2**224 + 2**192 + 2**96 - 1, -3, 0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551
    g = (0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296, 0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5)

    def add(u, v):
        if u is None or v is None:
            return u or v
        if u[0] == v[0] and (u[1] + v[1]) % p == 0:
            return None
        m = (3 * u[0] * u[0] + a) * pow(2 * u[1], -1, p) if u == v else (v[1] - u[1]) * pow(v[0] - u[0], -1, p)
        x = (m * m - u[0] - v[0]) % p
        return x, (m * (u[0] - x) - u[1]) % p

    def times(k, u):
        out = None
        while k:
            out, u, k = add(out, u) if k & 1 else out, add(u, u), k >> 1
        return out

    key, raw = base64.b64decode(spki)[-64:], base64.b64decode(sig)
    q, r, s = (int.from_bytes(key[:32], "big"), int.from_bytes(key[32:], "big")), int.from_bytes(raw[:32], "big"), int.from_bytes(raw[32:], "big")
    if len(raw) != 64 or not (0 < r < n and 0 < s < n) or (q[1] ** 2 - q[0] ** 3 - a * q[0] - 0x5AC635D8AA3A93E7B3EBBD55769886BC651D06B0CC53B0F63BCE3C3E27D2604B) % p:
        return False
    e, w = int.from_bytes(hashlib.sha256(text.encode()).digest(), "big"), pow(s, -1, n)
    at = add(times(e * w % n, g), times(r * w % n, q))
    return at is not None and at[0] % n == r


def genuine(pkg):
    """Stops when a file is not the one in the package's own list. Says whether the list carries our signature."""
    try:
        book = json.loads((pkg / "release.json").read_text(encoding="utf8"))
    except FileNotFoundError:
        sys.exit("release.json is missing: this package is not complete. Get it again from where it came from. Nothing was changed.")
    here = {f.relative_to(pkg).as_posix() for f in pkg.rglob("*") if f.is_file() and "__pycache__" not in f.parts} - {"release.json", "release.sig"}
    bad = [f for f, sha in book["files"].items() if f not in here or hashlib.sha256((pkg / f).read_bytes()).hexdigest() != sha] + sorted(here - set(book["files"]))
    if bad:
        sys.exit(f"These files are not the ones in the package's list: {', '.join(bad[:10])}. The package is damaged or was changed. Get it again from where it came from; do not repair it. Nothing was changed.")
    text = "\n".join(["shijian-release-1", book["version"], *(f"{f} {book['files'][f]}" for f in sorted(book["files"]))])
    try:
        sig = json.loads((pkg / "release.sig").read_text(encoding="utf8"))
        ours = sig["k"] in RELEASE and signed(text, sig["s"], RELEASE[sig["k"]])
    except (OSError, ValueError, KeyError):
        ours = False
    print(f"Version {book['version']}. " + ("The files are complete and carry the maker's signature." if ours else "All files match the package's own list. This is a test version from before the first official release: the maker (https://wonderagent.tw/) has not signed it yet. Tell the user so." if not RELEASE else "All files match the package's own list, but there is no signature of the maker (https://wonderagent.tw/). Tell the user so."))


def is_room(space):
    """A little room is known by its marks, never by its name: its tables in a migration (every version), or its number (since 0.5)."""
    try:
        if re.fullmatch(r"[0-9a-f]{32}", (space / "shared" / "room.id").read_text(encoding="utf8").strip()):
            return True
    except (OSError, ValueError):
        pass
    return any("`room_items`" in p.read_text(encoding="utf8", errors="replace") for p in (space / "drizzle").glob("*.sql"))


def number(space):
    """The room's own random number. It says nothing about the user, and one that is there is never changed."""
    f = space / "shared" / "room.id"
    if not f.exists() or not re.fullmatch(r"[0-9a-f]{32}", f.read_text(encoding="utf8").strip()):
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(secrets.token_hex(16) + "\n", encoding="utf8")


def find(roots):
    seen = set()
    for root in roots:
        for at, dirs, _ in os.walk(root):
            here = pathlib.Path(at).resolve()
            dirs[:] = [d for d in dirs if d not in ("node_modules", "dist", "build", "shijian", "shijian-backups") and not d.startswith(".")]
            if len(here.parts) - len(pathlib.Path(root).resolve().parts) >= 6:
                dirs[:] = []
            if (here / "server" / "src").is_dir() and (here / "client" / "src").is_dir():
                dirs[:] = []
                if here not in seen and is_room(here):
                    seen.add(here)
                    try:
                        about = json.dumps(backup.tell(backup.read(backup.database(here))), ensure_ascii=False)
                    except (Exception, SystemExit):
                        about = "(its database was not found here)"
                    print(f"{here}  {about}")
    print(f"{len(seen)} found. Nothing was changed.")


def redeeming(space, on=None):
    """Redeeming is on by default. The user may leave it out: the address in privileged.ts is then empty and the room never connects to that server. Updates keep that choice."""
    mark, f = space / "shared" / "room.no-redeem", space / "server" / "src" / "privileged.ts"
    if on is not None and not is_room(space):
        sys.exit(f"There is no little room in {space}. Nothing was changed.")
    if on is True:
        mark.unlink(missing_ok=True)
        shop = f'const SHOP: string = "{SHOP}";'
    elif on is False or mark.exists():
        mark.write_text("1\n", encoding="utf8")
        shop = 'const SHOP: string = "";'
    else:
        return
    f.write_text(re.sub(r'^const SHOP: string = .*$', lambda _: shop, f.read_text(encoding="utf8"), flags=re.M), encoding="utf8")
    if not on:
        return print("Redeeming is off: codes do not work. Tell the user. To turn it on: install.py redeeming <space> on")
    listed = json.loads((pathlib.Path(__file__).resolve().parent / "release.json").read_text(encoding="utf8"))["files"].get("space/server/src/privileged.ts")
    if hashlib.sha256(f.read_bytes()).hexdigest() != listed:
        return print("The address is back, but server/src/privileged.ts was changed in other ways too, so codes may still not work. Run `install.py update <space>` of the newest package, then build once. Everything in the room stays.")
    print("Redeeming is on. Build once. Everything in the room stays.")


def closed(space):
    """Was the address emptied by hand in the room that is there? Then an update must not put it back on its own."""
    f = space / "server" / "src" / "privileged.ts"
    return f.is_file() and re.search(r"""^const SHOP(: string)? = (""|'');?""", f.read_text(encoding="utf8"), re.M) is not None


def widget(space):
    """Lets the phone offer the room as a widget: two entries in space.json, and everything else in it stays."""
    f = space / "space.json"
    ask = 'For the home screen widget add "widget" to "targets" in space.json and to "widgets" { "id": "room", "name": "Nidoni", "refreshMinutes": 30 }. The room works without it.'
    try:
        book = json.loads(f.read_text(encoding="utf8"))
        targets, list_ = book["targets"], book.setdefault("widgets", [])
        if not isinstance(targets, list) or not isinstance(list_, list):
            return [ask]
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        return [ask]
    if "widget" in targets and any(isinstance(w, dict) and w.get("id") == "room" for w in list_):
        return []
    if "widget" not in targets:
        targets.append("widget")
    if not any(isinstance(w, dict) and w.get("id") == "room" for w in list_):
        list_.append({"id": "room", "name": "Nidoni", "refreshMinutes": 30})
    f.write_text(json.dumps(book, indent=2, ensure_ascii=False) + "\n", encoding="utf8")
    return ["Added the home screen widget to space.json."]


def main(mode, space, database=None):
    if not SRC.is_dir():
        sys.exit("This is the copy kept in the space. It can find rooms and switch redeeming; to install or update, use the full package. Nothing was changed.")
    if not (space / "server" / "src").is_dir() or not (space / "client" / "src").is_dir():
        sys.exit(f"{space} is not a TypeScript space: server/src or client/src is missing. Nothing was changed.")
    room = is_room(space)
    if mode == "update" and not room:
        sys.exit(f"There is no little room in {space}: neither shared/room.id nor its tables. Nothing was changed. Look for the right space with: install.py find <folder>. If there is none, ask the user; do not make a new one.")
    if mode == "new" and room:
        sys.exit(f"{space} already holds a little room. Nothing was changed. To bring it up to date: install.py update {space}")
    if SRC.parent != space / "shijian":
        genuine(SRC.parent)
    notes = []
    if room and closed(space):
        (space / "shared").mkdir(exist_ok=True)
        (space / "shared" / "room.no-redeem").write_text("1\n", encoding="utf8")
    folder = space / "drizzle"
    if room and database == "never-opened":
        if backup.found(space):
            sys.exit("There is a database here, so the room was opened before. Run the update without 'never-opened', so that it is backed up first. Nothing was changed.")
    elif room:
        safe = pathlib.Path.home() / "shijian-backups" / time.strftime("room-%Y%m%d-%H%M%S.zip")
        print("The room before the update:")
        backup.save(space, safe, database)
        notes.append(f"After the build run: {shlex.join(['python3', backup.__file__, 'check', str(space), str(safe), *([database] if database else [])])}")
    schema = space / "server" / "src" / "schema.ts"
    if schema.exists():
        old = schema.read_text(encoding="utf8")
        others = [t for t in re.findall(r'sqliteTable\(\s*["\'`](\w+)', old) if not t.startswith("room_")]
        if others:
            schema.with_name("schema.before.txt").write_text(old, encoding="utf8")
            notes.append(f"The old schema.ts had other tables ({', '.join(others)}). If the build asks for them, add their definitions from server/src/schema.before.txt to the end of schema.ts.")
    n = 0
    for f in sorted(SRC.rglob("*")):
        if f.is_file() and f.parent.name != "drizzle":
            to = space / f.relative_to(SRC)
            to.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(f, to)
            n += 1
    notes += widget(space)
    folder.mkdir(exist_ok=True)
    if any("`room_items`" in p.read_text(encoding="utf8") for p in folder.glob("*.sql")):
        notes.append("The room's tables were already there; no migration added.")
    else:
        journal = folder / "meta" / "_journal.json"
        book = json.loads(journal.read_text(encoding="utf8")) if journal.exists() else {"version": "7", "dialect": "sqlite", "entries": []}
        past = book["entries"]
        taken = [e["idx"] for e in past] + [int(p.name[:4]) for p in folder.glob("[0-9][0-9][0-9][0-9]_*.sql")]
        idx = max(taken, default=-1) + 1
        tag = f"{idx:04d}_little_room"
        shutil.copyfile(SRC / "drizzle" / "little_room.sql", folder / f"{tag}.sql")
        past.append({"idx": idx, "version": past[-1]["version"] if past else "6", "when": max([int(time.time() * 1000)] + [e["when"] + 1 for e in past]), "tag": tag, "breakpoints": True})
        journal.parent.mkdir(exist_ok=True)
        journal.write_text(json.dumps(book, indent=2) + "\n", encoding="utf8")
        notes.append(f"Added the migration {tag}.sql and its journal entry.")
    (space / "shared" / "kits").mkdir(parents=True, exist_ok=True)
    number(space)
    redeeming(space)
    keep = space / "shijian"
    keep.mkdir(exist_ok=True)
    (keep / "release.sig").unlink(missing_ok=True)
    for name in ("SKILL.md", "LICENSES.md", "install.py", "backup.py", "count.py", "redeem.py", "release.json", "release.sig"):
        if not (SRC.parent / name).exists():
            (keep / name).unlink(missing_ok=True)  # a tool of an older version that this one no longer has
            continue
        if (SRC.parent / name).resolve() != (keep / name).resolve():
            shutil.copyfile(SRC.parent / name, keep / name)
    (space / "shared" / "room.uncounted").unlink(missing_ok=True)  # up to 0.16.1; rooms are no longer counted
    (keep / "visit.py").unlink(missing_ok=True)  # up to 0.5.1; visits became a photo of the room
    print(f"Copied {n} files.", *notes, "Now build once.", sep="\n")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "find":
        find(sys.argv[2:])
    elif len(sys.argv) in (3, 4) and sys.argv[1] in ("new", "update"):
        main(sys.argv[1], pathlib.Path(sys.argv[2]).resolve(), *sys.argv[3:])
    elif len(sys.argv) == 4 and sys.argv[1] == "redeeming" and sys.argv[3] in ("on", "off"):
        redeeming(pathlib.Path(sys.argv[2]).resolve(), sys.argv[3] == "on")
    else:
        sys.exit(__doc__ + "\nNothing was changed.")
