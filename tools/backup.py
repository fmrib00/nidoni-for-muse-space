#!/usr/bin/env python3
# © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
"""Keeps the user's room safe: names, affection, layout, ornaments, notes, to-dos, photos, favourites, added packs.

    python3 backup.py save  <space> <out.zip>    copies everything the user has put in the room into one file
    python3 backup.py check <space> <file.zip>   says whether the room still holds everything in the file
    python3 backup.py load  <space> <file.zip>   puts the file back in place of what is in the room now

If the database is not inside the space's folder, give its file as one more argument. Python's standard library only, no network.
"""
import json, pathlib, sqlite3, sys, time, zipfile

TABLES = {"room_items": "id", "room_photos": "id", "room_facts": "key", "room_log": "id"}
# Kept out of a backup, and left alone when one is put back: readings (they can be fetched again) and the list of
# the storage cabinet, whose files are not in the database and NOT in a backup. What was read from the user's calendar is
# not copied either.
WITHOUT = {"room_facts": " where key not in ('pass','calendar','work','weather','face') and key not like 'voice:%' and key not like 'file:%' and key not like 'thumb:%'"}
SKIP = {"node_modules", ".git", "dist", "build"}


def found(where):
    """The databases below a folder, or the one file, that hold the room's tables."""
    where = pathlib.Path(where).resolve()
    out = []
    for f in [where] if where.is_file() else (p for p in where.rglob("*") if p.is_file() and not SKIP & set(p.relative_to(where).parts)):
        try:
            with f.open("rb") as h:
                if h.read(16) != b"SQLite format 3\x00":
                    continue
            con = sqlite3.connect(f.as_uri() + "?mode=ro", uri=True)
            if con.execute("select 1 from sqlite_master where name = 'room_items'").fetchone():
                out.append(f)
            con.close()
        except (OSError, sqlite3.Error):
            continue
    return out


def database(where, db=None):
    all_ = found(db or where)
    if len(all_) != 1:
        sys.exit(f"Expected one database with the room's tables under {db or where}, found {len(all_)}: {', '.join(map(str, all_)) or 'none'}. Give the database file as one more argument.")
    return all_[0]


def read(db):
    con = sqlite3.connect(db.as_uri() + "?mode=ro", uri=True)
    con.row_factory = sqlite3.Row
    con.execute("begin")
    room = {t: [dict(r) for r in con.execute(f"select * from {t}{WITHOUT.get(t, '')} order by {k}")] for t, k in TABLES.items()}
    con.close()
    return room


def packs(where):
    folder = pathlib.Path(where).resolve() / "shared" / "kits"
    return sorted(p for p in folder.rglob("*") if p.is_file()) if folder.is_dir() else []


def tell(room, extra=0):
    facts = {r["key"]: json.loads(r["value"]) for r in room["room_facts"]}
    live = [i for i in room["room_items"] if not i["gone"]]
    n = lambda k: sum(i["place"] == k for i in live)
    return {"房间": facts.get("room", {}).get("roomName", ""), "宠物": facts.get("room", {}).get("petName", ""), "亲密度": facts.get("pet", {}).get("love", 0), "照片": n("wall"), "便签": n("board"), "待办": n("box"), "小摆设": len(facts.get("layout", {}).get("decor", [])), "收藏": len(facts.get("favs", [])), "加进来的包": extra}


def save(where, out, db=None):
    room, files = read(database(where, db)), packs(where)
    out = pathlib.Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    part = out.with_name(out.name + ".part")
    with zipfile.ZipFile(part, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("room.json", json.dumps({"little_room_backup": 1, "at": time.strftime("%Y-%m-%d %H:%M"), "tables": room}, ensure_ascii=False))
        for f in files:
            z.write(f, "kits/" + f.relative_to(pathlib.Path(where).resolve() / "shared" / "kits").as_posix())
        number = pathlib.Path(where).resolve() / "shared" / "room.id"
        if number.is_file():  # added packs belong to this number, so it has to come along
            z.write(number, "room.id")
    part.replace(out)
    print(json.dumps({**tell(room, len(files)), "文件": str(out)}, ensure_ascii=False))


def unpack(file):
    with zipfile.ZipFile(file) as z:
        book = json.loads(z.read("room.json"))
        kits = {n[5:]: z.read(n) for n in z.namelist() if n.startswith("kits/") and not n.endswith("/")}
        number = z.read("room.id") if "room.id" in z.namelist() else None
    if book.get("little_room_backup") != 1 or set(book["tables"]) != set(TABLES):
        sys.exit("This is not a backup of a little room.")
    if any(pathlib.PurePosixPath(n).is_absolute() or ".." in pathlib.PurePosixPath(n).parts or "\\" in n for n in kits):
        sys.exit("The file holds a path that leaves its folder. Nothing was changed.")
    return book["tables"], kits, number


def check(where, file, db=None):
    old, kits, _ = unpack(file)
    now = read(database(where, db))
    lost = []
    for t, k in TABLES.items():
        have = {r[k]: r for r in now[t]}
        for r in old[t]:
            got = have.get(r[k])
            if got is None or (t in ("room_items", "room_photos") and any(got.get(c) != v for c, v in r.items() if c in ("text", "src"))):
                lost.append(f"{t} {r[k]}")
    names = [{r["key"]: r["value"] for r in x["room_facts"]}.get("room") for x in (old, now)]
    if names[0] and json.loads(names[0]).get("roomName") != json.loads(names[1] or "{}").get("roomName"):
        lost.append("the room's name")
    here = {p.relative_to(pathlib.Path(where).resolve() / "shared" / "kits").as_posix() for p in packs(where)}
    lost += [f"kits/{n}" for n in kits if n not in here]
    print(json.dumps({"before": tell(old, len(kits)), "now": tell(now, len(packs(where)))}, ensure_ascii=False))
    if lost:
        sys.exit(f"MISSING OR CHANGED: {', '.join(lost[:20])}{' ...' if len(lost) > 20 else ''}. Stop, tell the user, and use: backup.py load <space> {file}")
    print("Everything is still there.")


def load(where, file, db=None):
    new, kits, number = unpack(file)
    db = database(where, db)
    before = pathlib.Path(file).resolve().with_name(time.strftime("before-load-%Y%m%d-%H%M%S.zip"))
    save(where, before, db)
    con = sqlite3.connect(db, timeout=20, isolation_level=None)
    con.execute("begin immediate")
    try:
        for t in TABLES:
            has = {r[1] for r in con.execute(f"pragma table_info({t})")}
            con.execute(f"delete from {t}{WITHOUT.get(t, '')}")
            for r in new[t]:
                r = {k: v for k, v in r.items() if k in has}
                con.execute(f"insert into {t} ({', '.join(chr(34) + k + chr(34) for k in r)}) values ({', '.join('?' * len(r))})", list(r.values()))
        # Open pages load the room again when this number moves.
        con.execute("insert into room_facts (key, value) values ('rev', ?) on conflict (key) do update set value = excluded.value", (str(int(time.time())),))
        con.execute("commit")
    except BaseException:
        con.execute("rollback")
        raise
    con.close()
    for n, b in kits.items():
        f = pathlib.Path(where).resolve() / "shared" / "kits" / n
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(b)
    if number:
        (pathlib.Path(where).resolve() / "shared" / "room.id").write_bytes(number)
    print("Put back. What was there before is in", before)


if __name__ == "__main__":
    if len(sys.argv) not in (4, 5) or sys.argv[1] not in ("save", "check", "load"):
        sys.exit(__doc__)
    {"save": save, "check": check, "load": load}[sys.argv[1]](*sys.argv[2:])
