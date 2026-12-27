// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// 网页小样用的假后台：数据只放在这个浏览器里。装进 Muse 后换成空间自己的服务器，接口一样。
function localApi() {
  const KEY = 'little-room-v1', box = new Map(), none = { on: 0, at: 0, busy: 0, events: [], source: '', trouble: '' }; let cal = { ...none }; let mem = null;
  const blank = () => ({ next: 1, items: [], photos: {}, room: { roomName: '', petName: '', kind: 'cat', style: 'jiangnan', light: 'auto', auto: '1', lang: '' }, pet: newPet(), books: {}, talks: {}, log: [], layout: {}, rev: 1 });
  const get = () => { if (!mem) { try { mem = JSON.parse(localStorage.getItem(KEY)); } catch {} mem = mem && mem.items ? mem : blank(); } return mem; };
  const put = s => { s.rev++; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} return s; };
  const find = id => get().items.find(i => i.id === id), later = (f, ms) => setTimeout(() => { f(); put(get()); }, ms);
  const pinned = () => Object.keys(get().layout?.photo || {}).map(Number), hung = () => wallNow(get().items.filter(i => i.to === 'wall' && !i.gone).map(i => i.id), pinned(), get().hung || null);
  return {
    demo: true,
    getRoom: async () => { const s = get(); if (!s.seed) { s.seed = String(Math.random()); put(s); } return JSON.parse(JSON.stringify({ items: s.items.filter(i => !i.gone).map(i => i.to === 'wall' ? { ...i, up: hung().includes(i.id) ? 1 : 0 } : i), room: s.room, pet: s.pet, books: s.books, talks: s.talks, log: s.log, layout: s.layout || {}, favs: s.favs || [], out: { ...newOut(), ...s.out }, seed: s.seed, rev: s.rev })); },
    getRev: async () => ({ rev: get().rev }),
    getPhoto: async ({ id }) => ({ src: get().photos[id] || null }),
    dropItem: async ({ text, photo, place, due, day, shelf }) => { const s = get(), g = photo ? { to: 'wall', due: '', url: '' } : sortText(text, day), it = { id: s.next++, text: text || '', title: '', note: '', to: place || g.to, due: due ?? g.due, url: g.url, done: 0, help: '', busy: '', at: day }; if (photo) s.photos[it.id] = photo; const was = hung(); s.items.push(it); if (photo) s.hung = shelf ? was : wallAdd(was, it.id, pinned()); put(s); return { item: { ...it, ...(photo ? { up: shelf ? 0 : 1 } : {}) }, off: photo ? was.filter(i => !s.hung.includes(i)) : [] }; },
    hangPhoto: async ({ id, on }) => { const s = get(), was = hung(); s.hung = on ? wallAdd(was, id, pinned()) : was.filter(i => i !== id); put(s); return { item: { ...find(id), up: on ? 1 : 0 }, off: was.filter(i => i !== id && !s.hung.includes(i)) }; },
    listShots: async ({ id }) => ({ items: get().items.filter(i => i.to === 'wall' && !i.gone && (id ? i.id === id : !hung().includes(i.id))).map(i => ({ ...i, up: hung().includes(i.id) ? 1 : 0 })).reverse(), more: false }),
    editItem: async ({ id, ...x }) => { const it = find(id); Object.assign(it, Object.fromEntries(Object.entries(x).filter(e => e[1] !== undefined))); put(get()); return { ok: true }; },
    removeItem: async ({ id, back }) => { if (!back) get().hung = hung(); find(id).gone = back ? 0 : 1; put(get()); return { ok: true }; },
    askButler: async ({ id }) => { const it = find(id); it.busy = 'help'; put(get()); later(() => { it.busy = ''; it.help = _('这是演示。装进 Muse 后，它会真的去查资料、列好要带的东西或拟好要发的话，写在这里等你点头。'); }, 2600); return { ok: true }; },
    explain: async ({ key }) => { const s = get(); s.talks[key] = { busy: 1, text: '' }; put(s); later(() => { s.talks[key] = { busy: 0, text: _('这是演示。装进 Muse 后，管家会在这里用几句话讲给你听。') }; }, 2200); return { ok: true }; },
    touchPet: async ({ kind, day }) => { const s = get(), r = petAct(s.pet, kind, day); s.pet = r.pet; put(s); return JSON.parse(JSON.stringify(r)); },
    claimGift: async ({ at }) => { const s = get(); s.pet = takeGift(s.pet, at); put(s); return { pet: JSON.parse(JSON.stringify(s.pet)) }; },
    readBook: async ({ book, day }) => { const s = get(); s.books[book] = bookRead(s.books[book], day); const r = petAct(s.pet, 'read', day); s.pet = r.pet; put(s); return { ...JSON.parse(JSON.stringify(r)), at: s.books[book] }; },
    outing: async ({ act, day, min }) => { const s = get(), was = JSON.stringify({ ...newOut(), ...s.out }); s.seed ||= String(Math.random()); s.out = outing(s.out, act, day, min, s.seed, mayGo(s.room.roam, s.pet, day), s.items.filter(i => isOld(i, day)).map(i => i.id)); if (JSON.stringify(s.out) !== was) put(s); return { out: JSON.parse(JSON.stringify(s.out)) }; },
    setRoom: async x => { const s = get(); Object.assign(s.room, x); put(s); return { ok: true }; },
    setFav: async ({ key, on }) => { const s = get(); s.favs = [...(s.favs || []).filter(k => k !== key), ...(on ? [key] : [])]; put(s); return { ok: true }; },
    saveLayout: async ({ layout }) => { const s = get(); s.layout = layout; put(s); return { ok: true }; },
    readPaper: async () => { await new Promise(r => setTimeout(r, 1200)); return { ok: false, title: '', due: '', amount: '', place: '' }; },
    keepPaper: async ({ title, due, note, photo, day }) => { const s = get(), it = { id: s.next++, text: title, title: '', note, to: 'box', due, url: '', done: 0, help: '', busy: '', at: day, pic: 1 }; s.photos[it.id] = photo; s.items.push(it); put(s); return { item: { ...it } }; },
    // 小样读不到任何日历，打开后给几件编出来的
    readCalendar: async () => ({ ...cal }), refreshCalendar: async () => ({ ...cal }),
    setCalendar: async ({ on, day }) => { cal = on ? { on: 1, at: Date.now(), busy: 0, source: '', trouble: '', events: [{ title: _('示例：牙医'), start: addDays(day, 1) + ' 10:30', end: addDays(day, 1) + ' 11:00', place: '' }, { title: _('示例：去海边'), start: addDays(day, 3), end: addDays(day, 4), place: '' }] } : { ...none }; return { ...cal }; },
    // 小样里的存储柜只在内存里，关掉页面就没了
    listFiles: async ({ q = '', sort = '', bin = false }) => { const l = [...box.values()].filter(f => f.ready).sort((a, b) => b.at - a.at), sum = l => l.reduce((n, f) => n + f.size, 0); return { files: l.filter(f => !!f.gone === bin && (!sort || f.sort === sort) && foundIn(f.name, q)).map(({ bits, thumb, ready, gone, ...f }) => ({ ...f, pic: thumb ? 1 : 0 })), more: false, used: sum(l), binned: sum(l.filter(f => f.gone)), free: 0, total: 0 }; },
    startFile: async ({ name, type, size, thumb }) => { const id = 'demo' + String(box.size + 1).padStart(4, '0'), sort = sortFile(name, type); box.set(id, { id, name, type, sort, size, at: Date.now(), thumb, bits: [], ready: 0, gone: 0 }); return { id, sort, parts: Math.max(1, Math.ceil(size / BOX.step)) }; },
    sendPiece: async ({ id, n, data }) => { box.get(id).bits[n] = Uint8Array.from(atob(data), c => c.charCodeAt(0)); return { ok: true }; },
    endFile: async ({ id }) => { box.get(id).ready = 1; return { ok: true, missing: [] }; },
    openFile: async ({ id }) => ({ urls: [], blob: new Blob(box.get(id).bits) }),
    getThumbs: async ({ ids }) => ({ thumbs: Object.fromEntries(ids.map(id => [id, box.get(id)?.thumb || ''])) }),
    editFile: async ({ id, ...x }) => { Object.assign(box.get(id), x); return { ok: true }; },
    removeFile: async ({ id, back }) => { box.get(id).gone = back ? 0 : Date.now(); return { ok: true }; },
    emptyBin: async () => { let count = 0; for (const [id, f] of box) if (f.gone) { box.delete(id); count++; } return { count }; },
    checkNews: async () => ({ at: 0, state: '', version: '', say: { hans: [], hant: [], en: [] } }), redeem: async () => ({ ok: false, why: 'net', name: '', id: '', type: '', had: false }), listKits: async () => ({ kits: [], room: '', shop: '' }), readKit: async () => ({ part: null, parts: 0 }),
    listSkills: async () => ({ skills: [] }),
    seed: items => { const s = get(); if (!s.items.length) { for (const i of items.map(i => ({ ...i, text: _(i.text) }))) s.items.push({ id: s.next++, title: '', note: '', due: '', url: '', done: 0, help: '', busy: '', at: '', ...i }); put(s); } }, wipe: () => { box.clear(); cal = { ...none }; mem = blank(); put(mem); }
  };
}
