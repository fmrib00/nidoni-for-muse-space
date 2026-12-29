// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0（猫、狗、门和矮墙的造型除外，见 LICENSE-ART.md）
/* 这台设备画立体画面快不快：让浏览器自己说有没有显卡加速，再在一张小画布上量一次 */
function drawsSlowly() {
  const c = document.createElement('canvas'), no = { failIfMajorPerformanceCaveat: true }; c.width = c.height = 512; const g = c.getContext('webgl2', no) || c.getContext('webgl', no); if (!g) return true; const who = g.getExtension('WEBGL_debug_renderer_info'); if (who && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(g.getParameter(who.UNMASKED_RENDERER_WEBGL))) return true;
  const s = (t, x) => { const o = g.createShader(t); g.shaderSource(o, x); g.compileShader(o); return o; }, p = g.createProgram(), px = new Uint8Array(4); let best = 1e9;
  g.attachShader(p, s(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); g.attachShader(p, s(g.FRAGMENT_SHADER, 'precision highp float;void main(){vec2 q=gl_FragCoord.xy*.01;for(int i=0;i<96;i++)q=sin(q.yx*1.7+q)+q*.3;gl_FragColor=vec4(q,0.,1.);}')); g.linkProgram(p); g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
  for (let i = 0; i < 4; i++) { const t = performance.now(); g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); if (i) best = Math.min(best, performance.now() - t); }
  g.getExtension('WEBGL_lose_context')?.loseContext(); return best > 22;
}
const WALLS = { jiangnan: ['#cfd3cc', '#1b2724'], butter: ['#f3e3cf', '#3a2833'], capsule: ['#c9cce0', '#14163a'], nest: ['#dde3c9', '#172019'] };
async function room(api, opts = {}) {
/* 真房间里的 api 是代理：问它有没有哪一样东西，它都说有。所以是不是试玩版只在这里问一次，而且只认 true */
const DEMO = api.demo === true; const VER = PRODUCT.version.split(' ')[0]; // 测试包写成“0.17.0 test9”：存起来、比新旧、寄出去的只用前面的数字，服务器也只收数字
const keep1 = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch { return ''; } }, words = [...document.body.querySelectorAll('#load,#load *,#stuck *,#menu,#menu *,#c,#open')];
if (innerHeight > innerWidth * 1.05 && innerWidth < 900) { let c; try { c = localStorage.getItem('shijian-wall'); } catch {} document.documentElement.style.setProperty('--wall', c || WALLS.jiangnan[0]); document.body.classList.add('tall'); }
const $ = i => document.getElementById(i);
/* page.html 里的字：记住简体原句，换语言时照着重写 */
const fixedWords = words.flatMap(o => [...[...o.childNodes].filter(t => t.nodeType === 3 && t.data.trim()).map(t => [t.data.trim(), v => { t.data = v; }]), ...['aria-label', 'placeholder'].filter(a => o.hasAttribute(a)).map(a => [o.getAttribute(a), v => o.setAttribute(a, v)])]);
const speak = l => { setLang(l); keep1('shijian-lang', LANG); for (const [t, put] of fixedWords) put(_(t)); $('langs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === LANG)); };
const breathe = () => new Promise(r => { const t = setTimeout(r, 120); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); r(); })); }); speak(keep1('shijian-lang')); await breathe();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), el = (h, t) => { const o = new T3.Mesh(h, t); o.castShadow = o.receiveShadow = true; return o; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, day = () => dayOf(new Date());
const STARTER = [{ id: 1, piece: 'free/moon', on: 'cabinet', x: 4.42, y: .96, z: -3.1, turn: .5 }, { id: 2, piece: 'free/stack', on: 'table', x: 4.1, y: .66, z: 2.05, turn: .6 }, { id: 3, piece: 'free/cushion', on: '', x: .1, y: 0, z: 4, turn: .5 }, { id: 4, piece: 'free/clock', on: '', wall: 'z', x: 4.7, y: 3.62, z: 0, turn: 0 }, { id: 5, piece: 'free/cactus', on: 'ledge', x: 5, y: 1.98, z: -3.26, turn: 0 }];
let S = await api.getRoom({}); if (S.room.roomName) try { const d = new Date(); S.out = (await api.outing({ act: 'look', day: dayOf(d), min: d.getHours() * 60 + d.getMinutes() })).out; } catch (e) { console.error(e); } if (opts.seed && DEMO) { api.seed(opts.seed); S = await api.getRoom({}); }
const kits = KITS.map(k => ({ id: k.id, name: k.name, type: 'room', file: k })), packs = PIECES.map(k => ({ id: k.id, name: k.name, type: 'pieces', file: k })); for (const id in BOOKS) if (BOOKS[id].added) delete BOOKS[id];
speak(S.room.lang); if (S.room.tongue !== LANG) { S.room.tongue = LANG; api.setRoom({ tongue: LANG }).catch(() => {}); }
let number = '';
/* 几间房：第一间就是原来那间，风格在 S.room.style，布置在 S.layout；第二间都在 S.homes[2]。here 是眼前这一间，只记在这台设备上 */
const second = () => S.homes?.[2] && !S.homes[2].gone ? S.homes[2] : null; let here = keep1('shijian-here') === '2' && second() ? 2 : 1;
const styleNow = () => here === 2 ? S.homes[2].style : S.room.style, homeName = id => S.homes?.[id]?.name || _(id === 2 ? '第二间' : '第一间');
const layoutOf = id => { const h = id === 2 ? S.homes[2] : S, l = h.layout; return l?.furn && l.photo && l.decor ? l : h.layout = { furn: {}, photo: {}, decor: id === 2 ? [] : STARTER.map(d => ({ ...d })), paint: '', view: 0, ...l }; };
// 新的一间先摆沙发、灯、盆栽、地毯和小桌；书架、书桌、存储柜在第一间，菜单里哪间都打得开
const FRESH = () => ({ furn: {}, photo: {}, decor: [{ id: 1, piece: 'free/tulip', on: 'table', x: 4.1, y: .66, z: 2.05, turn: Math.PI / 4 }], paint: '', view: 0, off: ['shelf', 'cabinet', 'ledge'] });
/* 会做管家的动物。猫和狗的写在后面，外加的从宠物包来；用到它们的地方一律问 me() */
const PETS = {}, zoo = [], me = () => PETS[kindOf()], kindOf = () => Object.hasOwn(PETS, S.room.kind) ? S.room.kind : 'cat', tx = v => v && typeof v === 'object' ? v[LANG] || v.hans : _(v || '');
async function openZoo(only) { for (const z of zoo) if (!z.done && (!only || z.id === only)) { z.done = 1; try { const p = openPet(await unpack(await fetchKit(z.id)), z.id); PETS[z.id] = p; if (p.pack.list.length) packs.push({ id: z.id, name: p.pack.name, type: 'pieces', open: p.pack, pet: 1 }); } catch (e) { console.error(e); } } }
const newKits = async () => { const got = []; try { const r = await api.listKits({}); number = r.room || ''; for (const k of r.kits) { const to = { pieces: packs, book: novels, skill: talents, room: kits, pet: zoo }[k.type] || odd; if (!to.some(x => x.id === k.id)) { to.push(k); got.push(k); } } } catch {} return got; }, novels = [], talents = [], odd = []; await newKits(); await openZoo(S.room.kind || 'cat');
/* 加进来的书在房间打开以后才慢慢读 */
async function readBooks() { for (const b of novels) if (!b.done) { b.done = 1; try { if (!BOOKS[b.id]) { BOOKS[b.id] = openBook(await unpack(await fetchKit(b.id)), b.id); settleBooks(); if (open === 'shelf') again(); } } catch (e) { console.error(e); } } }
const openPacks = async () => { for (const p of packs) if (!p.open) try { if (!p.file) p.file = await fetchKit(p.id); p.open = await openKit(p.file); } catch (e) { console.error(e); } };
const hourNight = () => { const h = new Date().getHours(); return h < 6 || h >= 18; }; let night = S.room.light === 'auto' ? hourNight() : S.room.light === 'night', n = night ? 1 : 0, K, styleId;
const heard = { music: S.room.music !== '0', fx: S.room.fx !== '0' }, snd = makeSound(opts.audio); snd.set(heard);
const nameOfPart = k => k === 'work' ? _('工作板') : K.words?.[LANG]?.[k] || _(k === 'files' ? '存储柜' : K.names[k]), styleName = id => id === 'nest' && kindOf() !== 'cat' ? _('树上小窝') : nameIn(kits.find(k => k.id === id)) || _('风格');
const petToy = () => { const k = kindOf(), own = me().ball; wool.visible = k !== 'dog' && !own; tennis.visible = k === 'dog'; own1.clear(); if (own) own1.add(own()); }, petName = () => S.room.petName || _('管家'), L = () => layoutOf(here), away = k => !!k && (L().off || []).includes(k), at = k => S.items.filter(i => i.to === k && i.up !== 0), openBox = () => at('box').filter(i => !i.done);

/* 手机上，页面四周的颜色从一开始就和墙一样，Muse 顶上那一条才接得上 */
const edge = c => { document.documentElement.style.setProperty('--wall', c); let m = document.querySelector('meta[name=theme-color]'); if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.append(m); } if (m.content !== c) { m.content = c; try { localStorage.setItem('shijian-wall', c); } catch {} } }, narrow = () => innerHeight > innerWidth * 1.05 && innerWidth < 900;
if (narrow()) { document.body.classList.add('tall'); edge((WALLS[styleNow()] || WALLS.jiangnan)[night ? 1 : 0]); }

/* ---------- 场景 ---------- */
// 省力模式：没有显卡加速，或者一直画得很慢，就少画一些、不算影子，没有动静时停笔
let lite = drawsSlowly(), stirT = 0, asleep = 0; const stir = (ms = 500) => { stirT = Math.max(stirT, performance.now() + ms); if (asleep) { clearTimeout(asleep); asleep = 0; requestAnimationFrame(loop); } }; texture.ready = () => stir();
const cv = $('c'), R = new T3.WebGLRenderer({ canvas: cv, antialias: !lite, alpha: true }); R.shadowMap.enabled = !lite; R.shadowMap.type = T3.PCFSoftShadowMap; R.localClippingEnabled = true; R.toneMapping = T3.ACESFilmicToneMapping; 
const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(20, 1, 1, 120), hemi = new T3.HemisphereLight(), sun = new T3.DirectionalLight(); sun.position.set(6, 12, 9.5); sun.target.position.set(.7, 0, 1); scene.add(sun.target); sun.castShadow = true; sun.shadow.mapSize.setScalar(Math.min(screen.width, screen.height) < 700 ? 2048 : 4096); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -8.5, right: 8.5, top: 8.5, bottom: -8.5, near: 1, far: 34 });
const fill = new T3.PointLight('#ffd9b0', 0, 9, 1.6); fill.position.set(3.6, 3.6, 4.2); fill.userData.power = 14; scene.add(hemi, sun, fill);
// 反光用的环境图只在显存里，画面被系统收走又还回来时要重画一次
function shineOn() { scene.environment?.dispose(); const e = new T3.Scene(), b = (c, k, w, h, x, y, z) => { const o = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(k), side: T3.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); e.add(o); }; e.background = new T3.Color('#b9b4ae'); b('#ffffff', 5, 6, 6, 4, 8, 5); b('#fff1da', 3, 5, 7, -8, 3, 2); b('#dfeaff', 2, 8, 4, 3, 2, 9); b('#6b625c', 1, 20, 20, 0, -7, 0); scene.environment = new T3.PMREMGenerator(R).fromScene(e, .03).texture; }
shineOn();
const mat = (color, o = {}) => new T3.MeshStandardMaterial({ color, roughness: .78, envMapIntensity: .15, ...o }), grp = (...a) => { const g = new T3.Group(); g.add(...a); return g; }, put = (o, x, y, z) => { o.position.set(x, y, z); return o; }, ball = (r, m, x, y, z, a = 1, b = 1, c = 1) => { const o = put(el(new T3.SphereGeometry(r, 32, 24), m), x, y, z); o.scale.set(a, b, c); return o; };
const contact = (w, d, x, z, k = .34) => { const o = new T3.Mesh(new T3.PlaneGeometry(w, d), new T3.MeshBasicMaterial({ map: haloTex, color: 0, transparent: true, opacity: k, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(x, .012, z); return o; };
let world, things, chest, lid, lamps = [], lights = [], halos = [], sky = [], haze = null, drops = null, pops = [], hits = [];

/* 宠物管家：坐、走、睡三种姿势之间平滑变化 */
const SHAPES = {
  cat(C) {
    const mask = C.look === 'mask', fur = mat(C.fur), pale = mat(C.pale), dark = mat(C.eyes, { roughness: .2 }), pink = mat('#e88a84'), stripe = mat(C.mark), tip = mask ? stripe : C.look === 'socks' ? mat('#fbf9f5') : pale, eyes = [], white = new T3.MeshBasicMaterial({ color: '#fff' });
    const body = ball(.44, fur, 0, .46, 0), belly = ball(.33, pale, 0, .44, .19, .85, 1, .8), head = new T3.Group(); head.add(ball(.46, fur, 0, 0, 0, 1.12, .92, .95), ball(.19, tip, -.11, -.13, .36, 1, .72, .6), ball(.19, tip, .11, -.13, .36, 1, .72, .6), ball(.045, pink, 0, -.055, .475, 1.3, .8, .7));
    for (const s of [-1, 1]) { const e = ball(.074, dark, s * .2, .05, .4, .9, 1.15, .6), w = ball(.024, white, .025, .03, .06); w.castShadow = false; e.add(w); eyes.push(e); const ear = put(el(new T3.ConeGeometry(.17, .3, 24), mask || C.look === 'patches' && s > 0 ? stripe : fur), s * .3, .42, 0), inn = put(el(new T3.ConeGeometry(.1, .2, 24), pink), s * .295, .4, .07); ear.rotation.z = inn.rotation.z = -s * .32; head.add(e, ear, inn, ball(.06, pink, s * .33, -.1, .33, 1, .6, .4)); }
    if (C.look === 'stripes') for (const x of [-.11, 0, .11]) { const m = put(el(boxGeo(.045, .16, .03, .015), stripe), x, .33, .29); m.rotation.x = -.75; head.add(m); }
    const tail = new T3.Group(); tail.position.set(0, .3, -.36); tail.add(el(new T3.TubeGeometry(new T3.CatmullRomCurve3([[0, 0, 0], [.32, .02, -.18], [.55, .28, -.12], [.5, .6, -.05]].map(V3)), 30, .075, 10), mask ? stripe : fur), ball(.085, C.look === 'patches' ? stripe : tip, .5, .62, -.05));
    spotty(C, stripe, body, head, .44);
    return { body, belly, head, eyes, legs: fourLegs(mask ? stripe : fur, tip, .105, .13), tail, ears: [], tongue: null };
  },
  // 拉布拉多幼犬：圆滚滚的奶油色，耳朵垂着，鼻子大，尾巴是直的，一高兴就吐舌头
  dog(C) {
    const mask = C.look === 'mask', fur = mat(C.fur), pale = mat(C.pale), gold = mat(C.mark), dark = mat('#2b1b15', { roughness: .18 }), iris = C.eyes === '#2b1b15' ? dark : mat(C.eyes, { roughness: .18 }), tip = mask ? gold : C.look === 'socks' ? mat('#fbf9f5') : pale, pink = mat('#ee8f8a'), eyes = [], ears = [], white = new T3.MeshBasicMaterial({ color: '#fff' });
    const body = ball(.47, fur, 0, .46, 0), belly = ball(.35, pale, 0, .43, .2, .86, 1, .8), head = new T3.Group(); head.add(ball(.46, fur, 0, .02, 0, 1.08, .95, .95), ball(.245, tip, 0, -.13, .37, 1.12, .74, .82), ball(.085, dark, 0, -.035, .56, 1.3, .86, .72), ball(.02, white, .035, .005, .612));
    for (const s of [-1, 1]) {
      const e = ball(.082, iris, s * .19, .075, .395, .92, 1.15, .6), w = ball(.027, white, .026, .034, .064); w.castShadow = false; e.add(w); eyes.push(e); const brow = ball(.04, gold, s * .185, .235, .375, 1.3, .5, .5); brow.rotation.z = -s * .25;
      const ear = new T3.Group(), flap = ball(.2, gold, s * .055, -.19, .01, .66, 1.3, .4), top = ball(.15, gold, -s * .07, -.005, 0, 1.05, .52, .72); flap.rotation.z = s * .1; top.rotation.z = -s * .5; ear.add(top, flap); ear.position.set(s * .415, .275, .07); ear.rotation.set(.05, s * .4, s * .1); ear.userData.s = s; ears.push(ear); head.add(e, brow, ear, ball(.06, pink, s * .33, -.09, .325, 1, .6, .4));
    }
    const line = el(new T3.TubeGeometry(new T3.CatmullRomCurve3([[-.115, -.185, .525], [-.06, -.225, .553], [0, -.19, .568], [.06, -.225, .553], [.115, -.185, .525]].map(V3)), 24, .011, 8), dark), tongue = grp(ball(.07, pink, 0, -.06, 0, .85, 1.15, .32)); tongue.position.set(0, -.21, .535); tongue.rotation.x = -.18; head.add(line, tongue);
    const tail = new T3.Group(); tail.position.set(0, .34, -.38); tail.add(el(new T3.TubeGeometry(new T3.CatmullRomCurve3([[0, 0, 0], [0, .1, -.2], [0, .3, -.36], [0, .52, -.42]].map(V3)), 24, .075, 12), fur), ball(.078, pale, 0, .53, -.42));
    spotty(C, gold, body, head, .47);
    return { body, belly, head, eyes, legs: fourLegs(mask ? gold : fur, tip, .118, .145), tail, ears, tongue };
  }
};
// 花斑和身上的条纹跟着身体走。长在身体的球面上，只露出薄薄一层
const spotty = (C, m, body, head, r) => {
  if (C.look === 'patches') { for (const [x, y, z, s] of [[.55, .62, -.5, .5], [-.72, .3, -.3, .44], [.1, .5, -.86, .4]]) { const v = V3([x, y, z]).setLength(r * .62), o = ball(r * s, m, v.x, v.y, v.z); body.add(o); } head.add(ball(.24, m, .19, .17, .19, 1, .95, .95)); }
  if (C.look === 'stripes' && C.fur !== '#e8954a') for (const y of [.12, .45, .75]) { const w = Math.sqrt(1 - y * y), t = put(el(new T3.TorusGeometry(r * w, .022, 8, 40, Math.PI * 1.15), m), 0, r * y, 0); t.rotation.set(Math.PI / 2, 0, Math.PI * .925); body.add(t); }
};
const fourLegs = (fur, pale, r, paw) => [[-.19, .3], [.19, .3], [-.2, -.3], [.2, -.3]].map(([x, z]) => { const g = grp(put(el(new T3.CylinderGeometry(r, r - .005, .3, 20), fur), 0, -.15, 0), ball(paw, pale, 0, -.32, .03, 1, .72, 1.2)); g.position.set(x, .42, z); return g; });
Object.assign(PETS, {
  cat: { name: '小猫', eg: '橘子', toy: '玩毛线球', got: '抓到了！', pat: ['呼噜呼噜……', '再往左边一点。', '嗯，就是这里。', '你手好暖。', '今天也辛苦了。'], sound: CAT_SOUND, react: { ball: 'pounce', bowl: 'eat', stroke: 'joy' }, trick: { secs: 4, say: '踩一踩，踩一踩……呼噜呼噜。', calm: 1 }, gifts: {} },
  dog: { name: '小狗', eg: '麦芽', toy: '玩网球', got: '接到了！', pat: ['汪汪！', '尾巴停不下来了。', '耳朵后面也要。', '你手好暖。', '今天也辛苦了。'], sound: DOG_SOUND, react: { ball: 'fetch', bowl: 'eat', stroke: 'joy' }, trick: { secs: 2.8, say: '汪汪！谁在后面？是我的尾巴！', turn: 1 }, gifts: { 10: { name: '垂耳小花盆', piece: 'love/dogpot' }, 60: { name: '垂耳扶手椅', piece: 'love/dogchair' }, 300: { name: '限定皮肤“树上小窝”' } } }
});
/* 礼物：每只动物可以有自己的样子，没写的用猫的；皮肤的名字只有猫的叫猫窝 */
const giftOf = g => me().gifts[g.at] || (g.style && kindOf() !== 'cat' ? PETS.dog.gifts[g.at] : g), giftName = g => g.soon && !PRODUCT.selling ? _('一本新书') : tx(giftOf(g).name), giftPiece = g => g.piece && (giftOf(g).piece || g.piece);
/* 代码里都叫它 cat，不管现在是猫还是狗：换宠物只换身体，位置、动作和戴着的东西都接着用 */
const cat = { g: new T3.Group(), wear: new T3.Group(), deco: new T3.Group(), kind: '', w: 0, z: 0, wT: 0, zT: 0, joy: 0, eat: 0, trick: -1, look: null }; cat.g.scale.setScalar(1.18); cat.g.userData.hit = 'cat';
let coatTry = null; const COAT0 = { cat: { fur: '#e8954a', pale: '#fff1dc', mark: '#b9622a', eyes: '#2a1a16', look: 'stripes' }, dog: { fur: '#efc681', pale: '#fff0d6', mark: '#d79b50', eyes: '#2b1b15', look: 'plain' } };
function bePet(kind) {
  if (cat.kind === kind) return; cat.g.clear(); const own = PETS[kind].build?.(), fit = (o, q, c) => { o.scale.setScalar(q ? q.k : 1); o.position.set(...(q ? q.p.map((v, i) => v - c[i] * q.k) : [0, 0, 0])); }; Object.assign(cat, { kind, rig: own || null, trick: -1 }); fit(cat.deco, own?.crown, [0, 0, 0]); fit(cat.wear, own?.neck, [0, .82, .1]);
  if (own) { own.neck.at.add(cat.wear); own.crown.at.add(cat.deco); cat.g.add(own.root); return; } Object.assign(cat, SHAPES[kind](coatTry || S.coats?.[kind] || COAT0[kind])); cat.head.add(cat.deco); cat.g.add(cat.body, cat.belly, cat.head, ...cat.legs, cat.tail, cat.wear);
}
bePet(kindOf()); cat.g.position.set(1.35, .06, 1.15); cat.g.rotation.y = .7; const shade = contact(1.7, 1.5, 0, 0, .4); scene.add(cat.g, shade);
const L3 = (a, b, k) => a + (b - a) * k, DOWN = { sit: [0, 1.12, .12], walk: [0, 1.02, .46], nap: [.05, .4, .5] }, LIE = { ...DOWN, nap: [.2, .37, .5] };
function pose(T, dt) {
  const c = cat, e = 1 - Math.exp(-dt * 7); if (c.trick >= 0) { const was = c.trick, k = PETS[c.kind].trick; c.trick += dt; for (const q of k.puff || []) if (was <= q.t && c.trick > q.t) puff(q); if (c.trick >= k.secs) c.trick = -1; } c.w += (c.wT - c.w) * e; c.z += (c.zT - c.z) * e * .5; c.joy = Math.max(0, c.joy - dt); c.eat = Math.max(0, c.eat - dt); const w = c.w, z = c.z, sit = Math.max(0, 1 - w - z), D = c.kind === 'dog' ? LIE : DOWN, mix = i => D.sit[i] * sit + D.walk[i] * w + D.nap[i] * z, br = Math.sin(T * (z > .5 ? 1.4 : 2)) * .012;
  if (c.rig) { c.rig.pose(T, { sit, w, z, joy: c.joy ? Math.min(1, c.joy * 3) : 0, eat: c.eat ? Math.min(1, c.eat * 3) : 0, trick: c.trick, shut: z > .5 || c.joy > 0 || !lite && T && T % 4.2 < .13 }); shade.position.set(c.g.position.x, .1, c.g.position.z); return; }
  const knead = c.kind === 'cat' && c.trick >= 0 ? Math.min(1, c.trick * 3, (PETS.cat.trick.secs - c.trick) * 3) : 0;
  c.body.position.set(0, .46 * sit + .52 * w + .27 * z + br * z, 0); c.body.scale.set(.92 * sit + .84 * w + 1.12 * z, 1 * sit + .78 * w + .62 * z + br, 1 * sit + 1.28 * w + 1.25 * z); c.belly.scale.setScalar(Math.max(.001, sit)); c.belly.position.y = .44;
  c.head.position.set(mix(0), mix(1) + br - (c.eat ? .42 + Math.abs(Math.sin(T * 9)) * .1 : 0), mix(2) + (c.eat ? .22 : 0)); c.head.rotation.set((c.eat ? .5 : 0) + z * .12, 0, Math.sin(T * .7) * .05 + (c.joy ? Math.sin(T * 7) * .09 : 0) + z * .16);
  c.legs.forEach((l, i) => { const back = i > 1, s = Math.sin(T * 13 + (i === 0 || i === 3 ? 0 : Math.PI)) * w; l.rotation.x = s * .55; l.scale.setScalar(Math.max(.001, back ? w : 1 - z * .99)); l.position.y = .42 + Math.max(0, s) * .04; });
  c.wear.position.set(0, -.1 * w - .5 * z, .3 * w + .3 * z); const dog = c.kind === 'dog'; if (dog && z > .01) c.legs.forEach((l, i) => { if (i < 2) { l.scale.setScalar(1); l.rotation.x = -1.45 * z; l.position.y = L3(.42, .16, z); } }); c.tail.rotation.y = Math.sin(T * (dog ? c.joy ? 15 : z > .5 ? .8 : 5 : c.joy ? 6 : 1.6)) * (dog ? c.joy ? .75 : z > .5 ? .12 : .5 : .3); c.tail.position.y = .3 + .14 * w - .1 * z; c.tail.rotation.x = dog ? -z : 0;
  c.ears.forEach(o => { o.rotation.z = o.userData.s * (.1 + Math.abs(Math.sin(T * 13)) * .22 * w + (c.joy ? Math.abs(Math.sin(T * 7)) * .2 : 0) + z * .1); }); if (c.tongue) { const out = z > .5 || c.eat ? 0 : c.joy || w > .5 ? 1 : T % 11 < 5 ? .9 : 0; c.tongue.visible = out > 0; c.tongue.scale.y = out * (1 + Math.sin(T * 14) * .12); }
  if (knead) { c.legs.forEach((l, i) => { if (i < 2) { const u = Math.max(0, Math.sin(T * 5.5 + i * Math.PI)); l.position.y += u * .13 * knead; l.rotation.x = -(.3 + u * .3) * knead; } }); c.head.position.y -= .1 * knead; c.head.position.z += .1 * knead; c.head.rotation.x = .16 * knead; c.head.rotation.z += Math.sin(T * 5.5) * .05 * knead; c.body.rotation.x = .1 * knead; } else c.body.rotation.x = 0;
  const shut = c.z > .5 || c.joy > 0 || knead > .5, bl = !lite && T && T % 4.2 < .13 ? .1 : 1; c.eyes.forEach(x => { x.scale.y = 1.15 * (shut ? dog ? .07 : .16 : bl); x.children[0].visible = !shut; }); shade.position.set(c.g.position.x, .1, c.g.position.z);
}
/* 亲密度到了，会多几样小东西 */
const gifts = new T3.Group(), wool = grp(ball(.2, mat('#e0566f'), 0, 0, 0), ...[[.5, .7], [1.4, .2], [2.2, 1.1]].map(([a, b]) => { const t = el(new T3.TorusGeometry(.2, .013, 6, 40), mat('#f28ca0')); t.rotation.set(a, b, 0); return t; })), seam = new T3.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2, b = .44 * Math.sin(2 * a), v = V3([Math.cos(a) + .3 * Math.cos(3 * a), Math.sin(a) - .3 * Math.sin(3 * a), 2 * b]); return v.setLength(.197); }), true), tennis = grp(ball(.2, mat('#cfdc4a', { roughness: 1 }), 0, 0, 0), el(new T3.TubeGeometry(seam, 120, .011, 6, true), mat('#fbfbef'))), own1 = new T3.Group(), yarn = grp(wool, tennis, own1), toys = grp(gifts, yarn); yarn.position.set(2.55, .21, .35); yarn.userData.hit = 'yarn'; toys.userData = { hit: '', fix: 'toys' };
/* 能领的礼物先放在猫旁边的一个盒子里 */
const present = grp(put(el(boxGeo(.5, .36, .5, .05), mat('#e0566f')), 0, .18, 0), put(el(boxGeo(.54, .1, .54, .03), mat('#f0788c')), 0, .39, 0), put(el(boxGeo(.1, .45, .55, .02), mat('#fff1dc')), 0, .222, 0), put(el(boxGeo(.55, .45, .1, .02), mat('#fff1dc')), 0, .222, 0), ...[-1, 1].map(s => { const t = put(el(new T3.TorusGeometry(.085, .03, 10, 28), mat('#fff1dc')), s * .085, .5, 0); t.rotation.z = s * .5; return t; })); present.position.set(.35, .02, 2.75); present.rotation.y = .5; present.userData.hit = 'cat';
const scarf = (() => { const a = mat('#c8433a'), b = mat('#fff1dc'), r = put(el(new T3.TorusGeometry(.345, .1, 14, 44), a), 0, .76, .04), t = put(el(boxGeo(.17, .34, .07, .03), a), .17, .56, .42), e = put(el(boxGeo(.175, .06, .075, .02), b), .175, .43, .445); r.rotation.x = Math.PI / 2 - .12; t.rotation.set(-.22, 0, .1); e.rotation.set(-.22, 0, .1); return grp(r, t, e); })();
function dress() { cat.wear.clear(); if (K) cat.wear.add((S.pet.got || []).includes(30) ? scarf : K.wear()); if (ready(S.pet).length) scene.add(present); else present.removeFromParent(); }
let giftLv = -1;
function setGifts() {
  dress(); const lv = levelOf(S.pet.love); if (lv === giftLv) return; giftLv = lv; gifts.clear(); cat.deco.clear();
  if (lv >= 4) { const r = put(el(new T3.TorusGeometry(.52, .17, 14, 48), mat('#b98a5a')), 2.95, .17, 2.75), p = ball(.5, mat('#fff1dc'), 2.95, .12, 2.75, 1, .28, 1); r.rotation.x = Math.PI / 2; gifts.add(r, p); }
  if (lv >= 4) { const f = grp(...[0, 1, 2, 3, 4].map(i => ball(.055, mat('#ff9bb0'), Math.cos(i * 1.257) * .07, Math.sin(i * 1.257) * .07, 0, 1, 1, .5)), ball(.045, mat('#ffd34d'), 0, 0, .03)); put(f, .34, .36, .16); f.rotation.x = -.3; cat.deco.add(f); }
  if (lv >= 5) { const c = grp(put(el(new T3.CylinderGeometry(.17, .15, .08, 24, 1, true), mat('#f2c14b', { roughness: .3, metalness: .4, side: T3.DoubleSide })), 0, 0, 0), ...[0, 1, 2, 3, 4].map(i => { const k = put(el(new T3.ConeGeometry(.045, .12, 12), mat('#f2c14b', { roughness: .3, metalness: .4 })), Math.cos(i * 1.257) * .155, .09, Math.sin(i * 1.257) * .155); return k; })); put(c, 0, .47, 0); cat.deco.add(c); }
}
const bowlFood = ball(.2, mat('#a8643a'), 2.7, .15, 1.75, 1, .35, 1), bowl = grp(put(el(new T3.CylinderGeometry(.3, .24, .16, 36, 1, true), mat('#f7f3ea', { side: T3.DoubleSide, roughness: .3 })), 2.7, .1, 1.75), put(el(new T3.CylinderGeometry(.25, .25, .02, 36), mat('#e9e2d2')), 2.7, .06, 1.75), bowlFood); bowlFood.visible = false; bowl.userData.hit = 'bowl'; scene.add(bowl, contact(.95, .9, 2.7, 1.75, .3));

/* 东西的位置：只跟东西和用户的布置有关，换风格不变。家具各有一个中心点，用户挪动的是中心点 */
const wallAt = (w, u, y) => w === 'x' && Math.abs(u - DOORZ) < 1.15 && y < 3.5 ? wallAt(w, u, 3.8) : w === 'x' ? { p: [-3.93, y, u], r: [0, Math.PI / 2, 0] } : { p: [u, y, -3.43], r: [0, 0, 0] };
const PHOTO = [[3.5, -2.35], [3.5, -1.3], [3.5, -.27], [2.33, -1.3], [2.33, -.27], [2.33, -2.35]], NOTE = [3.55, 2.95, 2.35].flatMap(y => [.65, 1.25, 1.85, 2.45, 3.05].map(z => [y, z])), CHEST = [-3.32, 0, .95];
const PIV = { shelf: [2.35, -3.12], sofa: [-1.55, -2.72], desk: [-3.3, 1.35], lamp: [-3.5, -2.95], plant: [3.32, -1.52], rug: [1.35, 1.15], cabinet: [4.7, -3.12], table: [4.1, 2.1] }, HIT = { shelf: 'shelf', sofa: 'sofa', desk: 'box', lamp: 'light', cabinet: 'files' };
const furnAt = k => L().furn[k] || [...PIV[k], 0], host = k => /^d\d+$/.test(k) ? L().decor.find(d => 'd' + d.id === k) : null, stand = k => { if (PIV[k]) return [...PIV[k], ...furnAt(k)]; const h = host(k); return h ? [0, 0, h.x, h.z, h.turn] : null; };
function xf(k, [x, y, z]) { const f = stand(k); if (!f) return [x, y, z]; const [px, pz, X, Z, t] = f, dx = x - px, dz = z - pz, c = Math.cos(t), s = Math.sin(t); return [X + c * dx + s * dz, y, Z - s * dx + c * dz]; }
function unxf(k, [x, y, z]) { const f = stand(k); if (!f) return [x, y, z]; const [px, pz, X, Z, t] = f, dx = x - X, dz = z - Z, c = Math.cos(t), s = Math.sin(t); return [px + c * dx - s * dz, y, pz + s * dx + c * dz]; }
const rand = s => () => (s = (s * 16807) % 2147483647) / 2147483647, paper = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; return t; };
const pics = new Map(), texts = new Map(), blankPic = paper(8, 6, g => { g.fillStyle = '#cfd4d2'; g.fillRect(0, 0, 8, 6); });
/* 照片是整张存的，相框跟着照片的长宽变：竖的照片挂成竖框，不切到人 */
const shapeOf = src => new Promise(r => { const m = new Image(); m.onload = () => r(m.naturalWidth / m.naturalHeight || 4 / 3); m.onerror = () => r(4 / 3); m.src = src; });
async function setPic(id, src) { const e = pics.get(id) || {}; pics.set(id, Object.assign(e, { src, r: await shapeOf(src) })); e.t = texture(src); return e; }
async function picOf(id) { if (!pics.has(id)) { const e = { src: '', t: blankPic }; pics.set(id, e); let src = ''; try { src = (await api.getPhoto({ id })).src || ''; } catch { pics.delete(id); return e; } if (src) { await setPic(id, src); layThings(); } } return pics.get(id); }
const cover = (t, r, want) => { if (r > want) { t.repeat.set(want / r, 1); t.offset.set((1 - want / r) / 2, 0); } else { t.repeat.set(1, r / want); t.offset.set(0, (1 - r / want) * .6); } };
function framed(o, id) { const r = pics.get(id)?.r, t = pics.get(id)?.t; if (!r || shooting && !shooting.has(id)) return; const w = Math.min(1.8, Math.max(.66, r)), k = Math.sqrt(w * 3 / 4); o.scale.set(.9 * k, .9 / k, .9); cover(t, r, w); }
const noteTex = it => { const raw = (it.title || it.text).replace(/https?:\/\/(www\.)?/, ''), latin = !/[\u3040-\u9fff]/.test(raw), s = latin ? raw.slice(0, 60) : (it.title || it.text).replace(/https?:\/\/(www\.)?/, '').replace(/\s+/g, '').slice(0, 12), k = it.id + s; if (!texts.has(k)) texts.set(k, paper(384, 384, g => { g.scale(2, 2); g.fillStyle = ['#f8eccf', '#f6d9cc', '#dfeadb', '#dbe6ee'][it.id % 4]; g.fillRect(0, 0, 192, 192); g.fillStyle = '#2a2320'; g.font = '600 42px "Kaiti SC","KaiTi","PingFang SC","Microsoft YaHei",sans-serif'; if (latin) { g.font = '600 27px Georgia,serif'; const L = ['']; for (const w of s.split(/\s+/)) { const t = (L.at(-1) + ' ' + w).trim(); if (g.measureText(t).width > 170 && L.at(-1)) L.push(w); else L[L.length - 1] = t; } L.slice(0, 5).forEach((t, i) => g.fillText(t, 12, 42 + i * 33, 170)); } else for (let i = 0; i < s.length; i += 4) g.fillText(s.slice(i, i + 4), 10, 54 + i / 4 * 54); })); return texts.get(k); };
function spots() {
  const m = new Map(), jig = id => ((id * 7919 % 13) - 6) * .008;
  let i0 = 0; if (!away('wall')) at('wall').slice().reverse().forEach(it => { const q = L().photo[it.id]; if (hungIn(it.id) !== here) return; if (q) m.set(it.id, wallAt(...q)); else if (i0 < PHOTO.length) { const [y, z] = PHOTO[i0++]; m.set(it.id, wallAt('x', z, y)); } }); const nb = at('board').slice(-NOTE.length).reverse(), few = nb.length <= 6; if (!away('board') && here === 1) nb.forEach((it, i) => m.set(it.id, { p: [-3.86, ...(few ? [i < 3 ? 3.43 : 2.5, .95 + i % 3 * .92] : NOTE[i])], r: [0, Math.PI / 2, jig(it.id)], s: few ? 1.5 : 1, i }));
  if (!away('desk')) openBox().slice(-5).forEach((it, i) => m.set(it.id, { p: xf('desk', [CHEST[0] - .13 + i * .065, K.deskY + .2, CHEST[2] - .12 + (i * 7 % 5) * .06]), r: [0, Math.PI / 2 + furnAt('desk')[2], jig(it.id)], i })); return m;
}
/* 拍照时：没勾选的相框是空的，便签上只有几道线 */
const plainPic = paper(160, 120, g => { g.fillStyle = '#f3ead9'; g.fillRect(0, 0, 160, 120); g.strokeStyle = '#d9c9ac'; g.lineWidth = 2; g.strokeRect(18, 14, 124, 92); }), linesTex = paper(192, 192, g => { g.fillStyle = '#f4e8cf'; g.fillRect(0, 0, 192, 192); g.fillStyle = '#b9aa90'; for (const [y, w] of [[42, 140], [78, 120], [114, 146], [150, 84]]) g.fillRect(22, y, w, 9); });
function make(it, s) { const o = it.to === 'wall' ? K.frame(it.id, shooting && !shooting.has(it.id) ? plainPic : (pics.get(it.id) || (picOf(it.id), { t: blankPic })).t) : it.to === 'board' ? K.note(it.id, shooting ? linesTex : noteTex(it)) : K.todo(it.id), g = grp(o); o.scale.setScalar(it.to === 'box' ? .85 : it.to === 'wall' ? .9 : s.s); if (it.to === 'wall') framed(o, it.id); g.position.set(...s.p); g.rotation.set(...s.r); g.userData = { hit: it.to, id: it.id }; return g; }
function shelfBooks() { // 架上的书是固定的书目，厚薄高矮只是样子
  const g = new T3.Group(), r = rand(77); K.rows.forEach((row, k) => { let x = row.x0, i = 0; const room = row.x1 - row.x0; while (x < row.x0 + room * .82) { const w = .15 + r() * .08, h = .5 + r() * .1, o = grp(K.book(i++ + k, w, h)); o.position.set(x + w / 2, row.y + h / 2 + .005, row.z); if (r() < .12) { o.rotation.z = -.12; x += .05; } g.add(o); x += w + .014; } }); g.userData.hit = 'shelf'; return g;
}
let flying = null;
function layThings(drop) {
  if (sel && !arr) pickUp(null); things?.removeFromParent(); things = new T3.Group(); const m = spots(); let k = 0; for (const it of S.items) { const s = m.get(it.id); if (!s || flying?.it.id === it.id) continue; const o = make(it, s); things.add(o); if (drop) pops.push({ o, t: -.35 - k++ * .025, d: .4 }); }
  stir(); scene.add(things); layDecor(); collect(); mood(); hits = [world, things, decorG, cat.g, bowl]; if (!away('toys')) hits.push(toys); if (present.parent) hits.push(present); mail(); tags(); setGifts();
}
/* 用户摆的小饰品 */
const decorG = new T3.Group(); scene.add(decorG); const pieceOf = p => { const [k, id] = p.split('/'), P = packs.find(x => x.id === k)?.open; return P && P.list.some(q => q.id === id) ? P : null; };
function setDecor(o, d) { if (d.wall) { const w = wallAt(d.wall, d.wall === 'x' ? d.z : d.x, d.y); o.position.set(...w.p); o.rotation.set(...w.r); } else { o.position.set(...xf(d.on, [d.x, d.y, d.z])); o.rotation.set(0, d.turn + (stand(d.on)?.[4] || 0), 0); } }
// 0.15.3 以前落地的家具一摆出来就是斜的，转也转不正。摆出来时转到最近的正角度，位置不动
const straighten = (o, d) => { const q = Math.PI / 2, t = Math.round(d.turn / q) * q; if (d.wall || d.on || !isFloor(d) || Math.abs(d.turn - t) < .001) return; d.turn = (t + q * 4) % (q * 4); setDecor(o, d); tuck(o, d); };
function layDecor() {
  const old = new Map(decorG.children.map(o => [o.userData.decor + o.userData.piece, o])); decorG.clear(); let lit = 0;
  for (const d of L().decor) { if (away(d.on)) continue; let o = old.get(d.id + d.piece); if (!o) { const P = pieceOf(d.piece); if (!P) continue; o = grp(P.make(d.piece.split('/')[1])); o.userData = { hit: '', decor: d.id, piece: d.piece }; o.traverse(c => { if (c.isPointLight) c.userData.keep = 1; }); } o.traverse(c => { if (c.isPointLight) c.visible = lit++ < 4; }); setDecor(o, d); decorG.add(o); straighten(o, d); } if (arr) tally();
}
const walls = () => { const m = K.parts.room.children.slice(0, 2).map(o => o.material); for (const x of m) { x.userData.first ??= x.color.getHex(); x.color.set(L().paint || x.userData.first); } };
let viewId = -1; async function windowView() { const id = L().view || 0; if (!sky.length) return; const p = id && S.items.some(i => i.id === id) ? await picOf(id) : null; sky.forEach((o, i) => { let t = K.view[i]; if (p?.src) { t = p.wide ??= texture(p.src); cover(t, p.r || 4 / 3, 1.12); } o.material.map = t; o.material.color.set(p?.src && i ? '#66709e' : '#ffffff'); }); stir(); }
function collect() { lamps = []; lights = []; halos = []; scene.traverse(o => { if (o.isPointLight) lights.push(o); if (o.userData.halo) halos.push(o); if (o.material?.userData.lamp) lamps.push(o.material); }); }
/* 房间围起来：左边和里面是高墙，靠近看的人这两边是矮墙，左墙前面有一扇门，宠物从这里出门。
   外加的皮肤可以自带门和矮墙（parts.door、parts.fence），没带就照它的颜色做一套。门的原点在门洞正下方，朝 +z；名叫 leaf 的那一块会打开 */
const DOORZ = 4.4, HOUSE = { jiangnan: { wall: '#e6e2d8', cap: '#4a1d13', frame: '#4a1d13', leaf: '#6d2f1f', pane: '#f3ead2', knob: '#c9a24a', mat: '#7d8f86', look: 'lattice' }, butter: { wall: '#ecdcc0', cap: '#c08f5c', frame: '#c08f5c', leaf: '#fff3de', pane: '#bfe0ee', knob: '#d9a441', mat: '#e8604c', look: 'panel' }, capsule: { wall: '#dfe1ea', cap: '#8f96b8', frame: '#a9b0cf', leaf: '#f3f4fa', pane: '#38d6e8', knob: '#ff7a3c', mat: '#3c4270', look: 'hatch' }, nest: { wall: '#cfae82', cap: '#7a5030', frame: '#6e4526', leaf: '#a8743f', pane: '#ffe2a0', knob: '#3f2a1a', mat: '#7f9a5b', look: 'round' } };
let door = null, doorTo = 0, outside = null; const trim = () => HOUSE[K.id] || { wall: '#' + new T3.Color(K.chips[0]).lerp(new T3.Color('#fff'), .3).getHexString(), cap: K.chips[1], frame: K.chips[1], leaf: K.chips[0], pane: '#cfe6ee', knob: K.chips[2], mat: K.chips[2], look: 'panel' };
const arch = (w, h, d, up) => { const q = new T3.Shape(), r = w / 2; q.moveTo(-r, 0); q.lineTo(r, 0); q.lineTo(r, h - up); q.absellipse(0, h - up, r, up, 0, Math.PI, false); q.lineTo(-r, 0); return new T3.ExtrudeGeometry(q, { depth: d, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 28 }); };
function makeDoor(C) {
  const f = mat(C.frame, { roughness: .6 }), l = mat(C.leaf, { roughness: .6 }), v = mat(C.pane, { roughness: .35 }), k = mat(C.knob, { roughness: .3, metalness: .35 }), g = new T3.Group(), leaf = new T3.Group(), b = (w, h, d, m, x, y, z, r = .02) => put(el(boxGeo(w, h, d, r), m), x, y, z), out = new T3.MeshBasicMaterial({ color: '#fff' }); outside = out; leaf.name = 'leaf';
  const round = C.look === 'round', hatch = C.look === 'hatch'; g.add(put(new T3.Mesh(round ? new T3.ShapeGeometry(arch(1.3, 2.72, .01, .65).parameters.shapes, 28) : new T3.PlaneGeometry(1.36, 2.8), out), 0, round ? .02 : 1.42, .025));
  if (round) { const o = arch(1.62, 2.92, .1, .81).parameters.shapes, q = arch(1.3, 2.74, .1, .65).parameters.shapes; o.holes.push(new T3.Path(q.getPoints(28))); g.add(put(el(new T3.ExtrudeGeometry(o, { depth: .14, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, curveSegments: 28 }), f), 0, 0, 0)); }
  else g.add(b(.15, 2.98, .18, f, -.74, 1.49, .07, hatch ? .06 : .02), b(.15, 2.98, .18, f, .74, 1.49, .07, hatch ? .06 : .02), b(1.63, .17, .19, f, 0, 2.93, .07, hatch ? .06 : .02));
  const add = (...a) => leaf.add(...a);
  if (round) { add(put(el(arch(1.28, 2.71, .06, .64), l), 0, .01, .04)); for (const x of [-.4, 0, .4]) add(b(.02, x ? 2.3 : 2.62, .02, f, x, x ? 1.17 : 1.33, .125, .008)); const w = put(el(new T3.CylinderGeometry(.27, .27, .04, 36), v), 0, 1.95, .125), t = put(el(new T3.TorusGeometry(.28, .04, 12, 40), f), 0, 1.95, .14); w.rotation.x = Math.PI / 2; add(w, t, b(.03, .54, .03, f, 0, 1.95, .15, .008), b(.54, .03, .03, f, 0, 1.95, .15, .008), b(.62, .07, .03, k, -.3, .55, .13, .01), b(.62, .07, .03, k, -.3, 1.4, .13, .01)); }
  else if (hatch) { add(b(1.36, 2.82, .08, l, 0, 1.42, .08, .05), b(1.02, .05, .03, mat(C.frame), 0, 1.15, .13, .015), b(1.02, .05, .03, mat(C.frame), 0, .5, .13, .015), b(.62, .9, .04, mat(C.frame), 0, 2, .12, .16), b(.5, .78, .05, new T3.MeshStandardMaterial({ color: C.pane, emissive: C.pane, emissiveIntensity: .35, roughness: .2 }), 0, 2, .13, .14)); }
  else if (C.look === 'lattice') { for (const s of [-1, 1]) { add(b(.66, 2.82, .06, l, s * .34, 1.42, .08), b(.5, 1.45, .03, v, s * .34, 1.95, .105, .008), b(.48, .72, .03, mat(C.frame, { roughness: .6 }), s * .34, .55, .11, .02), b(.34, .56, .03, l, s * .34, .55, .125, .02)); for (const x of [-.125, 0, .125]) add(b(.018, 1.45, .03, f, s * .34 + x, 1.95, .125, .006)); for (const y of [1.42, 1.68, 1.95, 2.22, 2.48]) add(b(.5, .018, .03, f, s * .34, y, .125, .006)); const t = put(el(new T3.TorusGeometry(.055, .012, 8, 28), k), s * .09, 1.08, .135); add(t, ball(.028, k, s * .09, 1.135, .135)); } }
  else { add(b(1.36, 2.82, .08, l, 0, 1.42, .08)); for (const x of [-.31, .31]) add(b(.48, 1.05, .03, v, x, 2.06, .115, .03), b(.48, .95, .03, mat(C.leaf, { roughness: .75 }), x, .78, .125, .05), b(.4, .86, .03, mat(C.wall, { roughness: .75 }), x, .78, .132, .05)); add(b(1.1, .03, .04, l, 0, 2.06, .13, .01)); }
  if (C.look !== 'lattice') add(ball(.07, k, .5, 1.36, .2), b(.03, .03, .1, k, .5, 1.36, .15, .01)); const hinge = new T3.Group(); hinge.name = 'hinge'; hinge.position.x = hatch ? 0 : -.68; leaf.position.x = hatch ? 0 : .68; hinge.userData.slide = hatch; hinge.add(leaf); g.add(hinge);
  const plate = put(el(boxGeo(.52, .2, .04, .04), k), 0, round ? 3.1 : 3.16, .05); g.add(plate, b(1.35, .03, .72, mat(C.mat, { roughness: 1 }), 0, .02, .62, .05)); return g;
}
function fence(C) { const w = mat(C.wall), c = mat(C.cap, { roughness: .6 }), b = (a, h, d, m, x, y, z) => put(el(boxGeo(a, h, d, .03), m), x, y, z), g = grp(b(.18, .92, 9.25, w, 5.59, .44, 1.01), b(9.75, .92, .18, w, .8, .44, 5.59), b(.28, .1, 9.35, c, 5.59, .93, 1.01), b(9.85, .1, .28, c, .8, .93, 5.59), b(.16, 4.82, 9.2, w, -4.09, 2.1, 1.01), b(9.85, 4.82, .16, w, .72, 2.1, -3.9), b(.2, .08, 9.62, c, -4.09, 4.53, .82), b(9.75, .08, .5, c, .72, 4.53, -3.74)); g.children.slice(4).forEach(o => { o.castShadow = false; }); return g; }
function house() { const C = trim(), P = K.parts, g = grp(P.fence || fence(C)); door = P.door || makeDoor(C); door.position.set(-3.99, 0, DOORZ); door.rotation.y = Math.PI / 2; g.add(door); g.userData.hit = ''; door.userData.hit = 'door'; const two = here === 1 && !!second(); opening(g.children[0], two); if (two) g.add(gate(C)); return g; }
/* 有了第二间，右边的矮墙就开一个口，通到隔壁左墙上的门。口子是画的时候剪掉的，皮肤自带的矮墙也能开，回到别的房间再还原 */
const CUT = [[-1, 0, 0, 5.3], [0, -1, 0, .02], [0, 0, -1, DOORZ - .74], [0, 0, 1, -DOORZ - .74]].map(([x, y, z, c]) => new T3.Plane(new T3.Vector3(x, y, z), c));
function opening(wall, on) { wall.traverse(o => { if (!o.isMesh) return; const u = o.userData; u.whole ??= o.material; o.material = on ? u.cut ??= [u.whole].flat().map(m => Object.assign(m.clone(), { userData: m.userData, clippingPlanes: CUT, clipIntersection: true, clipShadows: true })) : u.whole; if (on && !Array.isArray(u.whole)) o.material = u.cut[0]; }); }
function gate(C) {
  const w = mat(C.wall), c = mat(C.cap, { roughness: .6 }), k = mat(C.knob, { roughness: .3, metalness: .35 }), b = (x, h, d, m, X, y, z, r = .03) => put(el(boxGeo(x, h, d, r), m), X, y, z), g = grp(b(1.15, .28, 1.4, mat(C.mat, { roughness: 1 }), 6.05, -.16, DOORZ), b(.34, .035, 1.46, c, 5.59, .012, DOORZ, .012), ...[-1, 1].flatMap(s => [b(.3, 1.12, .2, w, 5.59, .54, DOORZ + s * .8), b(.38, .1, .28, c, 5.59, 1.13, DOORZ + s * .8), ball(.12, k, 5.59, 1.28, DOORZ + s * .8)]));
  // 手指比门口大，前面放一块看不见的板接住
  const pad = put(new T3.Mesh(new T3.BoxGeometry(.9, 1.5, 2), new T3.MeshStandardMaterial({ visible: false })), 6.05, .5, DOORZ); g.add(pad); g.userData.hit = 'gate'; return g;
}
function swing(dt) { const c = cat.g.position; doorTo = trans && cat.g.visible && Math.abs(c.z - DOORZ) < .7 && c.x < (trans === 'go' ? -2.3 : -3.1) ? 1 : 0; if (trans === 'back' && c.x > -2.6) trans = ''; const h = door?.getObjectByName('hinge'); if (!h) return; const u = h.userData; u.k = (u.k || 0) + (doorTo - (u.k || 0)) * (calm ? 1 : 1 - Math.exp(-dt * 6)); if (u.slide) h.position.z = -.06 * u.k, h.position.x = -1.2 * u.k; else h.rotation.y = -1.75 * u.k; }
/* 房间外面是一片干净的颜色，手机上铺满整个屏幕 */
const air = () => WALLS[K.id]?.[night ? 1 : 0] || '#' + new T3.Color(K.css[night ? 'night' : 'day'][0]).lerp(new T3.Color(K.css[night ? 'night' : 'day'][2]), night ? 0 : .5).getHexString();
let furn = {}, fixed = {}; const setFurn = () => { for (const k in furn) { const [x, z, t] = furnAt(k); furn[k].position.set(x, 0, z); furn[k].rotation.y = t; } for (const [k, o] of Object.entries({ ...furn, ...fixed })) { if (away(k)) o.removeFromParent(); else if (o.parent !== world) world.add(o); } if (away('toys')) toys.removeFromParent(); else scene.add(toys); };
// 墙角、墙根压一点暗，房间才有深度
const edgeTex = paper(8, 64, g => { const l = g.createLinearGradient(0, 0, 0, 64); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = l; g.fillRect(0, 0, 8, 64); });
const shadeWalls = () => [[9.5, .75, 1.35, -3.495, 0, 0, 0], [9, -3.995, 1.35, 1, 0, Math.PI / 2, 0], [9.5, .75, .013, -2.85, -Math.PI / 2, 0, Math.PI], [9, -3.35, .013, 1, -Math.PI / 2, 0, -Math.PI / 2]].map(([w, x, y, z, a, b, c], i) => { const h = i < 2 ? 2.7 : 1.3, o = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ map: edgeTex, color: 0, transparent: true, opacity: i < 2 ? .13 : .22, depthWrite: false })); o.rotation.set(a, b, c); o.position.set(x, y, z); return o; });
const opened = new Map();
async function fetchKit(id) { let s = '', i = 0, r; do { r = await api.readKit({ id, part: i++ }); s += r.part || ''; } while (i < r.parts); return genuine(JSON.parse(s), number); }
async function kit(id) { const kind = kindOf(); if (opened.get(id)?.pet && opened.get(id).pet !== kind) opened.delete(id); if (!opened.has(id)) { const k = kits.find(x => x.id === id) || kits[0]; if (opened.has(k.id)) return opened.get(k.id); if (!k.file && !k.work) k.file = await fetchKit(k.id); const raw = k.work ? null : await unpack(k.file), w = k.work || raw.work, o = w ? await styleKit(w) : furnish(raw, kind); o.id = k.id; opened.set(k.id, o); k.names = o.titles; return o; } return opened.get(id); }
/* 用户做的风格：从自带的一套出发，换颜色、地板和几件家具。没写到的照原来那套 */
const floorOf = ({ pattern, color, second }) => { const b = second || '#' + new T3.Color(color).multiplyScalar(.82).getHexString(); return paper(1024, 1024, g => {
  g.fillStyle = color; g.fillRect(0, 0, 1024, 1024); let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; g.fillStyle = g.strokeStyle = b; g.lineWidth = 3;
  if (pattern === 'wood') for (let y = 0, i = 0; y < 1024; y += 64, i++) { g.globalAlpha = 1; g.fillRect(0, y, 1024, 3); for (let x = (i % 3) * 110 - 200; x < 1024; x += 330) { g.globalAlpha = 1; g.fillRect(x, y, 3, 64); g.globalAlpha = .1 + rnd() * .22; g.fillRect(x, y, 330, 64); } }
  if (pattern === 'tiles') for (let i = 0; i <= 8; i++) { g.fillRect(i * 128 - 2, 0, 4, 1024); g.fillRect(0, i * 128 - 2, 1024, 4); } if (pattern === 'check') for (let i = 0; i < 64; i++) if ((i + (i >> 3)) % 2) g.fillRect(i % 8 * 128, (i >> 3) * 128, 128, 128);
  if (pattern === 'carpet') { g.globalAlpha = .22; for (let i = 0; i < 26000; i++) g.fillRect(rnd() * 1024, rnd() * 1024, 2, 5); } }); };
async function styleKit(w, id) {
  const o = { ...await openKit(KITS.find(k => k.id === w.base), kindOf()) }, C = w.colors, css = t => [C[t].back, C[t].text, C[t].panel, C[t].button], lab = l => Object.fromEntries(Object.entries(w.labels).map(([k, v]) => [k, allTongues(v)[l]])), R1 = o.parts.room.children, [wa, wb] = R1; o.parts = { ...o.parts };
  o.chips = [w.wall || C.day.back, w.trim || C.day.panel, C.day.button]; o.trim = w.trim || ''; o.css = { ...o.css, day: css('day'), night: css('night') }; o.names = { ...o.names, ...lab('hans') }; o.words = Object.fromEntries(['hant', 'en'].map(l => [l, { ...Object.fromEntries(Object.entries(o.names).map(([k, v]) => [k, o.words?.[l]?.[k] || _(v)])), ...lab(l) }])); o.titles = namesOf(w); o.pet = '';
  if (w.wall) for (const x of [wa, wb]) { x.material = x.material.clone(); x.material.map = null; x.material.color.set(w.wall); } if (w.floor) o.floor = floorOf(w.floor); if (w.trim) dyeMain(R1.slice(2), w.trim);
  for (const [k, hex] of Object.entries(w.paint)) if (o.parts[k] && !w.pieces[k]) dyeMain([o.parts[k]], hex); for (const [k, v] of Object.entries(w.pieces)) o.parts[k] = put(buildMade({ on: 'floor', parts: v.parts }), PIV[k][0], 0, PIV[k][1]); return o;
}
async function furnishRoom(id, first) {
  let next; try { next = await kit(id); } catch (e) { stuck1 = id; say(_(e.message || '这套风格打不开。')); if (K) return; id = kits[0].id; next = await kit(id); }
  if (!next?.parts) { id = kits[0].id; next = await kit(id); } if (next.id !== id) { id = next.id; if (first) setTimeout(() => say(_('原来那套风格的文件不见了，先换成自带的。'), 8000), 9000); }
  K = next; styleId = id; document.body.dataset.style = OWN.includes(id) ? id : 'other'; if (world) scene.remove(world); world = new T3.Group(); const P = K.parts, fl = el(new T3.PlaneGeometry(9.5, 9), new T3.MeshStandardMaterial({ map: K.floor, roughness: .7 })); fl.rotation.x = -Math.PI / 2; fl.position.set(.75, .004, 1); fl.castShadow = false; fl.userData.hit = ''; floorM = fl;
  const slab = put(el(boxGeo(9.7, .3, 9.2, .03), mat(trim().cap)), .75, -.17, 1); sky = K.view.map((t, k) => put(new T3.Mesh(new T3.PlaneGeometry(3.3, 2.95), new T3.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })), -1.55, 2.62, -3.74 + k * .01));
  const board = here === 2 ? put(workBoard(), -3.95, 2.8, 1.62) : put(K.board(), -3.92, 2.95, 1.85); board.rotation.y = Math.PI / 2; board.userData.hit = here === 2 ? 'work' : 'board'; chest = put(K.chest(), CHEST[0], K.deskY, CHEST[2]); chest.rotation.y = Math.PI / 2; lid = null; chest.traverse(o => { if (o.name === 'lid') lid = o; }); if (lid) lid.rotation.x = -1.15;
  const F = { shelf: [P.shelf, shelfBooks(), contact(3.4, 1.4, 2.35, -3)], sofa: [P.sofa, contact(3.8, 1.9, -1.55, -2.7)], desk: [P.desk, chest, contact(1.9, 3.4, -3.3, 1.35), contact(1.1, 1.1, -2.32, 1.35, .28)], lamp: [P.lamp, contact(1, 1, -3.5, -2.95)], plant: [P.plant, contact(1.2, 1.2, PIV.plant[0], PIV.plant[1])], rug: [P.rug], cabinet: [P.cabinet, contact(1.9, 1.1, 4.7, -3.05)], table: [P.table, contact(1.5, 1.5, 4.1, 2.1, .28)] };
  furn = {}; Object.entries(F).forEach(([k, g], i) => { const n = grp(...g), w = grp(n); n.position.set(-PIV[k][0], 0, -PIV[k][1]); w.userData = { hit: HIT[k] || '', furn: k }; furn[k] = w; if (!first) pops.push({ o: w, t: -i * .045, d: .5, y: 1 }); }); P.room.userData.hit = P.ledge.userData.hit = ''; P.ledge.userData.on = P.ledge.userData.fix = 'ledge'; board.userData.fix = 'board'; fixed = { board, ledge: P.ledge }; P.ring.userData.hit = 'light';
  haze = put(new T3.Mesh(new T3.PlaneGeometry(3.3, 2.95), new T3.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false })), -1.55, 2.62, -3.72); drops = put(new T3.Mesh(new T3.PlaneGeometry(3.3, 2.95), new T3.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false })), -1.55, 2.62, -3.71); const pane = put(new T3.Mesh(new T3.PlaneGeometry(2.3, 2.1), new T3.MeshStandardMaterial({ transparent: true, opacity: 0, depthWrite: false })), -1.55, 2.62, -3.4); pane.userData.hit = 'sky'; skyLook();
  setFurn(); world.add(P.room, P.ring, fl, slab, house(), ...sky, haze, drops, pane, ...shadeWalls()); walls(); windowView(); scene.add(world); layThings(!first); tints(); if (Object.keys(L().tint || {}).length) setTimeout(tints, 1500); ui();
}
const mixC = (a, b, t) => new T3.Color(a).lerp(new T3.Color(b), t);
function mood() {
  if (!K) return; const L = K.light; hemi.color = mixC(L.sky, L.nsky, n); hemi.groundColor = mixC(L.ground, L.nground, n); hemi.intensity = 1.8 - n * 1.0; sun.color = mixC(L.sun, L.moon, n); sun.intensity = 2.5 - n * 1.95; R.toneMappingExposure = 1.12 + n * .08;
  lamps.forEach(m => m.emissiveIntensity = m.userData.lamp * (.12 + n * .95)); lights.forEach(l => l.intensity = l.userData.power * n); halos.forEach(h => h.material.opacity = h.userData.halo * n); sky[1].material.opacity = n; hazeTint(); outside?.color.lerpColors(new T3.Color('#eef6fa'), new T3.Color('#1c2644'), n);
}

/* ---------- 界面 ---------- */
function ui() {
  const c = K.css[night ? 'night' : 'day'], d = document.documentElement.style, F = { jiangnan: ['"LR-kai"', '"Kaiti SC","STKaiti","KaiTi",serif'], butter: ['"LR-round"', '"Yuanti SC","PingFang SC","Microsoft YaHei",sans-serif'], capsule: ['"LR-tech"', '"PingFang SC","Microsoft YaHei",sans-serif'] }, f = k => F[k] || ['', 'system-ui,sans-serif'];
  edge(air()); ['--bg', '--ink', '--card', '--hot'].forEach((k, i) => d.setProperty(k, c[i])); const fam = f(styleId); d.setProperty('--head', [fam[0], fam[1]].filter(Boolean).join()); d.setProperty('--user', fam[1]); d.setProperty('--poem', styleId === 'jiangnan' ? '"Kaiti SC","STKaiti","KaiTi","Songti SC",serif' : '"Songti SC","Noto Serif SC","SimSun",serif');
  $('light').innerHTML = icon(night ? SUN : MOON, 18) + (night ? _('到白天') : _('到夜晚')); $('music').setAttribute('aria-checked', heard.music); $('fx').setAttribute('aria-checked', heard.fx); $('title').textContent = S.room.roomName || _('小房间'); $('sub').innerHTML = (opts.sub ? esc(_(opts.sub)) + ' · ' : '') + `<button class="plain" data-k="about">${esc(brand())} · ${esc(PRODUCT.by)}</button><button class="plain sky" data-k="sky">${esc(skyLine())}</button> <button class="plain sky" data-k="wish">${_('许愿池')}</button>`;
  $('skin').innerHTML = `<i>${chipsOf(styleId)}</i>${esc(styleName(styleId))}`; $('skin').setAttribute('aria-label', _('换风格，现在是{0}', styleName(styleId))); const go = (k, name, n, ic = k) => `<button data-k="${k}"${inRoom(k) && away(HOME[k]) ? ' class="kept"' : ''}><span>${icon(ICONS[ic] || (me().icon ? `<path d="${me().icon}"/>` : ICONS.cat), 24)}</span><em>${esc(name)}</em>${n ? `<b aria-label="${k === 'make' ? _('新做好的') : _('{0} 件没办', n)}">${n}</b>` : ''}</button>`; $('places').innerHTML = Object.keys(SPOT).filter(k => k !== 'work' || second()).map(k => { return go(k, nameOfPart(k), k === 'box' ? openBox().length : k === 'work' ? jobsIn('wait').length : 0); }).join('') + go('cat', petName(), 0, kindOf()) + go('make', _('自己做'), made.things.filter(t => t.fresh).length) + go('store', _('免费商店'), 0); snd.scene(OWN.includes(styleId) ? styleId : 'butter', night);
  $('styles').innerHTML = kits.filter(k => earned(S.pet, k.id)).map(k => `<button id="st-${esc(k.id)}" data-k="${esc(k.id)}" aria-pressed="${k.id === styleId}" style="--f:${esc(f(k.id).filter(Boolean).join())}"><i>${chipsOf(k.id)}</i>${esc(nameIn(k))}</button>`).join(''); tags(); roomBar();
}
const icon = (d, w) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" aria-hidden="true">${d}</svg>`, MOON = '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>', SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>';
const ICONS = { 'store': '<path d="M4 9.500 5.500 4h13L20 9.500M4 9.500c0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0M5.500 12v8h13v-8M10 20v-5h4v5"/>', 'make': '<path d="M4 20l1-4L16 5l3 3L8 19ZM14 7l3 3M19 14v5M16.500 16.500h5"/>', 'work': '<path d="M4 5h16v12H4ZM9.300 5v12M14.700 5v12M8 20h8M6 8h1.500M11.200 8h1.600M11.200 11h1.600M16.500 8H18"/>', 'files': '<path d="M4 4h16v16H4ZM4 12h16M10 8h4M10 16h4"/>', 'shelf': '<path d="M4 4h16v16H4ZM4 12h16M8 4v8M12 4v8M11 12v8M15.5 12l1.5 8"/>', 'wall': '<path d="M4 6h16v13H4Z"/><path d="m4 16 5-5 4 4 2.5-2.5L20 17M9 3l3 3 3-3"/>', 'board': '<path d="M5 4h14v10l-5 6H5Z"/><path d="M14 20v-6h5M8.5 8.5h7M8.5 12h4"/>', 'box': '<path d="M4 10h16v9H4ZM4 10l2.5-5h11L20 10"/><path d="m9 14.5 2 2 4-4"/>', 'cat': '<path d="M5 19V5l4 3.2h6L19 5v14q-7 3.5-14 0Z"/><path d="M9 13v.6M15 13v.6M11 16.4l1 .8 1-.8"/>', 'dog': '<path d="M7.5 5.500q4.500-2 9 0 1.500 1 1.500 5v2.500q0 6.500-6 6.500t-6-6.500v-2.500q0-4 1.500-5Z"/><path d="M7.500 5.500q-4 .5-4.500 7 .5 2.500 3 1.500M16.500 5.500q4 .5 4.500 7-.5 2.500-3 1.500M9.500 10.500v.6M14.500 10.500v.6M10.800 14h2.400L12 15.300Z"/>' };
const chipsOf = id => (opened.get(id)?.chips || CHIPS[id] || []).map(x => `<b style="background:${esc(x)}"></b>`).join('');
const CHIPS = { jiangnan: ['#f1eee4', '#5a2f22', '#7fa79b'], butter: ['#ffd9a0', '#e8604c', '#2f6fb5'], capsule: ['#dfe3f5', '#ff7a3c', '#38d6e8'] };
const HOME = { shelf: 'shelf', wall: 'wall', board: 'board', work: 'board', box: 'desk', files: 'cabinet' };
// 便签墙在第一间，第二间的同一个位置是工作板
const inRoom = k => k === 'work' ? here === 2 : k !== 'board' || here === 1;
const SPOT = { shelf: () => xf('shelf', [2.35, 3.95, -2.8]), wall: () => [-4.1, 4.75, -1.3], board: () => [-4.1, 4.75, 1.9], work: () => [-4.1, 4.35, 1.62], box: () => xf('desk', [-2.95, .95, .95]), files: () => xf('cabinet', [4.7, .62, -2.8]) };
function tags() { if (!K) return; const c = { box: openBox().length, work: jobsIn('wait').length }; $('tags').innerHTML = Object.keys(SPOT).filter(k => inRoom(k) && !away(HOME[k])).map(k => `<button class="tag" id="tag-${k}" data-k="${k}">${esc(nameOfPart(k))}${c[k] ? `<b aria-label="${k === 'work' ? _('{0} 件在等你', c[k]) : _('{0} 件没办', c[k])}">${c[k]}</b>` : ''}</button>`).join('') + `<button class="tag" id="tag-cat" data-k="cat">${esc(petName())}</button>`; place(); }
const brand = () => LANG === 'en' ? PRODUCT.en : `${_(PRODUCT.zh)} · ${PRODUCT.en}`;
let sayT = 0; const say = (t, ms = 5200) => { $('say').textContent = t; $('say').hidden = false; sayT = performance.now() + ms; stir(); };
/* 声音检查平时不显示，帮用户查问题时，在“关于”里连点版本号五下才出现 */
let taps = 0, heardAs = ''; let origin = null; const askOrigin = async () => { if (origin || !api.origin) return; try { origin = await api.origin({}); if (open === 'about') again(); } catch (e) { console.error(e); } };
let list = false, saved = false, more = false, act1 = '', peek = false;
/* 书架按界面语言摆：英文界面先放两本英文书，中文界面照旧。别的语言里读过一半的书不会不见 */
const ZH = ['tang', 'song', 'lunyu', 'words'], EN = ['aesop', 'sonnets'], SHORT = { tang: '唐诗', song: '宋词', lunyu: '论语', words: '英语单词', aesop: '伊索寓言', sonnets: '十四行诗' }, full = id => Object.keys(BOOKS).find(k => BOOKS[k].replaces === id), hidden = id => !!full(id), begun = id => !!S.books[id] || favs().some(f => f.startsWith(id + '-'));
const shelf = () => [...(LANG === 'en' ? [...EN, 'tang', 'song', 'lunyu', ...(begun('words') ? ['words'] : [])] : [...ZH, ...EN.filter(begun)]), ...Object.keys(BOOKS).filter(k => BOOKS[k].added)].filter(id => !hidden(id));
const titleOf = id => SHORT[id] ? _(SHORT[id]) : nameIn(BOOKS[id]).replace(/（.*）/, ''), bookIn = id => inHant(id, BOOKS[id]);
/* 买了全本：选本读到哪里、收藏了哪几则，照标题带过去 */
const placeOf = (id, D) => ({ n: pageOn(S.seed || '', id, BOOKS[id].e.length, D), read: S.books[id]?.last === D });
function settleBooks() { for (const id in BOOKS) { const old = BOOKS[id].replaces; if (!old || !BOOKS[old]) continue; for (const f of favs().filter(f => f.startsWith(old + '-'))) { const j = BOOKS[id].e.findIndex(x => x[0] === BOOKS[old].e[+f.slice(old.length + 1)]?.[0]), to = id + '-' + j; if (j < 0) continue; S.favs = [...favs().filter(x => x !== f && x !== to), to]; api.setFav({ key: to, on: true }).then(() => api.setFav({ key: f, on: false })).catch(() => {}); } } }
const WHY = { used: '这个码已经在别的房间用过了。', unknown: '没有这个码，再对一遍。', refunded: '这个码已经退款，不能用了。', wait: '试得太多次了，一小时后再来。', void: '这个码已经作废，不能用了。', over: '这份礼物已经领完，或过了领取的日子。', later: '东西还没有放好，码没有用掉，晚点再试。', bad: '取回来的东西打不开，没有放进房间。' };
const favs = () => S.favs || (S.favs = []);
let picked = new Set(), shot = '', file = null, shape = 'tall', shooting = null, open = '', book = '', page = null, undo = null;
const btn = (a, t, x = '', c = '') => `<button class="act ${c}" data-a="${a}" ${x}>${t}</button>`;
/* 要跟 Muse 说的一句话，旁边就是复制 */
const canSend = () => !!file && !!navigator.canShare?.({ files: [file] });
const told = (a, b) => `<p>${_(a)}</p><p class="say"><q>${esc(_(b))}</q>${btn('copy', _('复制'))}</p>`;
function panel(k, keep) {
  if (sel) pickUp(null); if (k === 'files' ? keep && fileOn?.url : fileOn) { if (k === 'files') return; closeFile(); } if (k === 'files' && !keep && open !== 'files') { fsort = fq = ''; readFiles(); }
  const P = $('panel'), top = P.scrollTop, D = day(); if (!keep) { page = null; more = false; taps = 0; if (k !== open) undo = null; }  if (k === 'cat' && isOut()) k = 'out'; open = k; let h = ''; const rows = at(k).slice().reverse(), un = undo ? `<p class="sheet">${_('拿掉了一件。')}${btn('undo', _('放回来'))}</p>` : '';
  if (k === 'shelf') {
    if (!shelf().includes(book)) book = shelf()[0]; const B = bookIn(book), now = placeOf(book, D), n = B.e.length, i = ((page ?? now.n) % n + n) % n, e = B.e[i], key = book + '-' + i, talk = S.talks[key], cn = book !== 'words', long = (B.added || B.lang === 'en') && e[2].some(x => x.length > (B.lang === 'en' ? 70 : 34)), today = i === now.n % n, mine = favs().includes(key),  kept = [...new Set([...shelf(), ...Object.keys(BOOKS)])].filter(b => !hidden(b)).flatMap(b => favs().filter(f => f.startsWith(b + '-')).map(f => [b, +f.slice(b.length + 1)])).filter(([b, j]) => BOOKS[b].e[j]);
    h = `<h2 class="hide">${_('书架')}</h2><div class="tabs">${shelf().map(id => `<button data-a="book" data-k="${id}" aria-pressed="${!list && id === book}">${esc(titleOf(id))}</button>`).join('')}<button data-a="kept" aria-pressed="${list}">${_('收藏')}${kept.length ? ' ' + kept.length : ''}</button></div>`;
    if (list) h += kept.length ? `<ul>${kept.map(([b, j]) => `<li><button class="line" data-a="see" data-k="${b}" data-n="${j}"><strong>${esc(bookIn(b).e[j][0])}</strong><small>${esc(titleOf(b))}${b === 'tang' || b === 'song' ? ' · ' + esc(bookIn(b).e[j][1]) : ''}</small></button></li>`).join('')}</ul>` : `<p>${_('还没有收藏。读到喜欢的，点卡片上的心。')}</p>`;
    else {
      const poem = x => `<p class="verse" lang="${TAG[zhSide()]}">${esc(x).replace(/[^，。？！；、：,.;?!]+[，。？！；、：,.;?!]*[”’』」]*/g, '<span>$&</span>')}</p>`;
      const body = book === 'words' ? `<h3 class="word" lang="en">${esc(e[0])}</h3><p class="who">${esc(e[1])}</p><p>${esc(e[3])}</p><hr><p lang="en" class="eg">${esc(e[2][0])}</p><p>${esc(e[2][1])}</p>` : B.lang === 'en' ? `<h3 lang="en">${esc(e[0])}</h3><p class="who" lang="en">${esc(e[1])}</p><div class="eng${long ? '' : ' line'}" lang="en">${e[2].map(x => `<p>${esc(x)}</p>`).join('')}</div>` : book === 'lunyu' || long ? `<h3>${esc(e[0])}</h3>${B.added ? `<p class="who">${esc(e[1])}</p>` : ''}<div class="prose" lang="${TAG[zhSide()]}">${e[2].map(x => `<p>${esc(x)}</p>`).join('')}</div>` : `<h3>${esc(e[0])}</h3><p class="who">${esc(e[1])}</p>${e[2].map(poem).join('')}`;
      h += `<div class="book"><button class="flip" data-a="prev" aria-label="${_('上一则')}">‹</button><article class="leaf" id="leaf" data-n="${i}"><p class="mark">${today ? _('今天这一则') : _('第 {0} 则', i + 1)}</p>${body}${cn && e[3] ? `<p class="gloss">${esc(e[3])}</p>` : ''}${talk?.text ? `<p class="gloss"><b>${esc(_('{0}说', petName()))}</b>${esc(talk.text)}</p>` : ''}</article><button class="flip" data-a="next" aria-label="${_('下一则')}">›</button></div>`;
      h += `<div class="under">${btn('fav', mine ? _('♥ 已收藏') : _('♡ 收藏'), `data-k="${key}" aria-pressed="${mine}"`)}${talk?.text ? '' : btn('talk', talk?.busy ? _('在想…') : _('讲一讲'), `data-k="${key}" ${talk?.busy ? 'disabled' : ''}`)}${today ? btn('read', now.read ? _('今天读过了') : _('读完了'), now.read ? 'disabled' : '', 'big') : btn('today', _('回到今天'), '', 'big')}${''}</div><p class="foot"><small>${_('{0} / {1}，左右滑动翻页', i + 1, n)}</small></p>${''}`; 
    } 
  }
  if (k === 'box') {
    const T = openBox().slice().sort((a, b) => (a.due || '9').localeCompare(b.due || '9')), G = [[_('已经过了'), i => i.due && i.due.slice(0, 10) < D], [_('今天'), i => i.due.startsWith(D)], [_('接下来'), i => i.due.slice(0, 10) > D], [_('没写日子'), i => !i.due]], done = rows.filter(i => i.done).slice(0, 5);
    h = `<h2>${esc(nameOfPart('box'))}</h2><form id="add"><input id="what" aria-label="${_('要办的事')}" placeholder="${_('要办的事，比如 跟小林吃饭')}" maxlength="200"><div class="two"><input id="when" type="date" aria-label="${_('日期')}" value="${D}"><input id="time" type="time" aria-label="${_('时间')}"></div><button class="act big">${_('放进盒子')}</button>${btn('paper', _('拍账单或请帖'), 'type="button"')}</form>${un}`;
    if (!cal.on && S.room.calask !== '1') h += `<section class="room1 calhint"><p>${_('要不要把手机日历接进来，和待办排在一起？只读，不会改你的日历，每次读会用一点 Muse 额度。')}</p>${btn('cal-on', _('好'), '', 'big')}${btn('cal-hint', _('先不用'))}</section>`;
    T.push(...calItems(D)); T.sort((a, b) => (a.due || '9').localeCompare(b.due || '9')); h += G.map(([t, f], g) => { const r = T.filter(f); return r.length ? `<h3 class="${g ? '' : 'late'}">${t}</h3><ul>${r.map(i => i.cal ? calRow(i, D) : `<li><strong>${esc(i.title || i.text)}</strong><small>${esc(dueText(i.due, D, LANG))}</small>${i.note ? `<small>${esc(i.note)}</small>` : ''}${i.help ? `<p class="sheet">${esc(i.help)}</p>` : ''}${papers.has(i.id) ? `<img class="paper" alt="${esc(i.title || i.text)}" src="${papers.get(i.id)}">` : ''}${i.pic ? btn('seepaper', papers.has(i.id) ? _('收起照片') : _('看照片'), `data-i="${i.id}"`) : ''}${btn('done', _('办完了'), `data-i="${i.id}"`)}${i.busy ? btn('', esc(_('{0}在办…', petName())), 'disabled') : i.help ? '' : btn('help', esc(_('交给{0}', petName())), `data-i="${i.id}"`)}${btn('del', _('拿掉'), `data-i="${i.id}"`)}</li>`).join('')}</ul>` : ''; }).join('') || `<p>${_('盒子是空的。')}</p>`;
    if (done.length) h += `<h3>${_('办完的')}</h3><ul>${done.map(i => `<li>${esc(i.title || i.text)} ${btn('undone', _('还没办完'), `data-i="${i.id}"`)}</li>`).join('')}</ul>`;
  }
  if (k === 'box') { h += letterPart() + remindPart() + calPart(); freshCal(); }
  if (k === 'work') { h = workPage(D); freshWork(); } if (k === 'sky') { h = skyPage(); freshSky(); } if (k === 'wish') { h = wishPage(); if (!wishes) readWishes(); } if (k === 'make') { if (!keep) { share = shareBad = ''; dip = edit = ''; undo2 = null; } h = makePage(); }
  if (k === 'board') h = `<h2>${esc(nameOfPart('board'))}</h2><form id="stick"><input id="line" aria-label="${_('写一张便签')}" placeholder="${_('今天的一句话')}" maxlength="500"><button class="act big">${_('贴上去')}</button></form>${un}<ul>${rows.map(i => `<li>${i.title ? `<strong>${esc(i.title)}</strong><br>` : ''}${i.url ? `<a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.url.slice(0, 60))}</a>` : esc(i.text)}${i.note ? `<p class="sheet">${esc(i.note)}</p>` : ''}<small>${esc(i.at)}</small>${btn('box', _('改放待办'), `data-i="${i.id}"`)}${btn('del', _('拿掉'), `data-i="${i.id}"`)}</li>`).join('') || `<li>${_('还没有便签。')}</li>`}</ul>`;
  if (k === 'wall') h = `<h2>${esc(nameOfPart('wall'))}</h2>${btn('photo', _('挂照片'), '', 'big')}${btn('oldpics', _('存储柜里的照片'))}${un}<p class="sheet">${_('墙上最多 6 张，新的会把老的换进存储柜，一张都不会丢。一次可以选好几张。')}</p><ul>${rows.map(i => `<li><button class="pic" data-a="pic" data-i="${i.id}"><img alt="${esc(i.title || i.text || _('照片'))}" src="${esc(pics.get(i.id)?.src || '')}"></button>${esc(i.title || i.text)} ${btn('shelve', _('收进存储柜'), `data-i="${i.id}"`)}${btn('view', L().view === i.id ? _('窗外换回来') : _('放到窗外'), `data-i="${i.id}"`)}${second() && hungIn(i.id) !== here ? btn('hanghere', _('挂到这间'), `data-i="${i.id}"`) : ''}${btn('del', _('拿掉'), `data-i="${i.id}"`)}</li>`).join('') || `<li>${_('墙还空着。')}</li>`}</ul>`;
  if (k === 'shot') h = `<h2>${_('给房间拍照')}</h2>${shot ? `<img id="shot" alt="${_('房间的照片')}" src="${shot}">` : `<p class="sheet">${_('正在拍…')}</p>`}<div class="tabs shape">${[['tall', _('竖版')], ['square', _('方形')]].map(([v, t]) => btn('shape', t, `data-k="${v}" aria-pressed="${shape === v}"`)).join('')}</div>${shot && canSend() ? btn('share', _('保存或分享'), '', 'big') : ''}${shot && (!canSend() || matchMedia('(hover:hover)').matches) ? `<a class="act big" download="room.jpg" href="${shot}">${_('下载')}</a>` : ''}<p class="sheet">${_('相框默认是空的，勾选的照片才会出现。便签上的字不会拍进去。')}</p>${at('wall').length ? `<h3>${_('要出现的照片')}</h3>` : ''}<ul class="picks">${at('wall').slice().reverse().map(i => `<li><label class="check"><input type="checkbox" data-v="${i.id}" ${picked.has(i.id) ? 'checked' : ''}><img alt="${esc(i.title || i.text || _('照片'))}" src="${esc(pics.get(i.id)?.src || '')}"></label></li>`).join('')}</ul>`;
  if (k === 'cat') {
    const p = S.pet, t = p.day === D ? p : {}, st = streakNow(p, D), next = GIFTS.find(g => p.love < g.at), from = GIFTS.filter(g => p.love >= g.at).at(-1)?.at || 0, got = g => (p.got || []).includes(g.at), can = ready(p);
    const once = (a, name, done) => `<button class="act ${t[a] ? 'did' : 'big'}" data-a="${a}" ${a === 'feed' && t.feed ? 'disabled' : ''}>${t[a] ? done : name}<small>${t[a] ? _('今天已加 1') : '+1'}</small></button>`;
    h = `<h2>${_('亲密度')} ${p.love}<small>${_(LEVELS[levelOf(p.love)][1])}</small></h2><div class="bar"><i style="width:${next ? Math.max(2, Math.round((p.love - from) / (next.at - from) * 100)) : 100}%"></i></div><p>${next ? _('再加 {0} 分，送你{1}{2}。', next.at - p.love, giftName(next), next.soon ? _('（还在准备）') : '') : _('礼物都到齐了。')}${st ? ' ' + _('连续打卡 {0} 天。', st) : ''}</p>`;
    h += (letterNew() ? btn('go', _('拆开今天的信'), 'data-k="letter"', 'big gift') : '') + (newsLies() ? btn('go', _('看看我叼来的信'), 'data-k="news"', 'big gift') : '') + can.map(g => btn('claim', _('打开礼物：{0}', giftName(g)), `data-k="${g.at}"`, 'big gift')).join('') + `<div class="three">${once('pat', _('摸摸头'), _('再摸摸'))}${once('feed', _('喂食'), _('吃饱了'))}${once('play', tx(me().toy), _('再玩一次'))}</div>${skillRow()}${S.out?.day === D ? S.out.kind ? btn('go', _('再看一次它带回来的'), 'data-k="find"') : '' : minNow() < 1260 ? btn('sendout', _('让它出去走走')) : ''}<div class="two">${btn('names', _('改名字'), 'data-k="name"')}${btn('names', _('换一只宠物'), 'data-k="pet"')}</div>${btn('tour', _('带我看一圈'))}${btn('more', more ? _('收起') : _('礼物、办好的事和设置'), `aria-expanded="${more}"`)}`;
    if (more) h += `<h3>${_('礼物')}</h3><ul class="gifts">${GIFTS.map(g => `<li><b>${g.at}</b><span>${giftName(g)}</span><small>${got(g) ? _('已领') : g.soon ? _('还在准备') : p.love >= g.at ? _('可以领了') : _('还差 {0}', g.at - p.love)}</small></li>`).join('')}</ul>` + Object.keys(HOME).filter(w => away(HOME[w])).map(w => btn('go', esc(_('储物间里的{0}', nameOfPart(w))), `data-k="${w}"`)).join('') + `<h3>${esc(_('{0}办好的事', petName()))}</h3><ul>${S.log.slice(0, 8).map(l => `<li>${esc(l.text)}<small>${esc(l.at)}</small></li>`).join('') || `<li>${_('还没有。把一件待办交给它试试。')}</li>`}</ul><h3>${_('设置')}</h3><label class="check"><input type="checkbox" id="auto" ${S.room.auto === '1' ? 'checked' : ''}>${_('新东西让 Muse 再看一眼，会用一点额度')}</label><label class="check"><input type="checkbox" id="roam" ${S.room.roam === '0' ? '' : 'checked'}>${_('每天自己出去走走，一天一次')}</label>${btn('shoot', _('给房间拍照'))}${DEMO ? '' : btn('backup', _('备份和还原'), `aria-expanded="${saved}"`)}${saved ? `<div class="sheet">${told('跟你的 Muse 说这一句。它会把名字、亲密度、布置、便签、待办和照片存成一个文件交给你：', '备份我的房间')}${told('想换回来的时候，把文件给它，说：', '用这个文件还原我的房间')}</div>` : ''}${DEMO ? btn('wipe', _('清空小样，重新开始')) : ''}${btn('go', _('关于拾间和版权'), 'data-k="about"')}`;
  }
  if (k === 'out') h = `<h2>${esc(_('{0}出门了', petName()))}</h2><p>${noteSays()}</p><p><small>${_('叫一声，它马上就回来。')}</small></p>${btn('callhome', _('叫它回来'), '', 'big')}`;
  if (k === 'find') { h = findPage(); if (S.out && !S.out.seen) { S.out.seen = 1; stepOut('seen'); } }
  if (k === 'letter') { h = letterPage(); sawLetter(); } if (k === 'news') h = newsPage(); if (k === 'paper') h = paperPage(); if (k === 'files') h = filesPage(); if (k === 'skills') h = skillsPage(); if (k === 'skill') h = skillPage();
  if (k === 'prize') h = prizePage(); if (k === 'pic') h = picPage();
  if (k === 'nocode') h = noCodePage(); if (k === 'store') h = storePage();
  if (k === 'called') h = `<h2>${_('空间的名字')}</h2>` + told('房间里已经改好了。Muse 空间列表里的名字，房间自己改不了。想一起改，就把这句话发给你的 Muse：', _('把我的“{0}”小房间所在的空间，显示名称改成“{1}”，只改名称，别的都不动。', LANG === 'en' ? PRODUCT.en : _(PRODUCT.zh), S.room.roomName)) + btn('keep-name', _('先不用'));
  if (k === 'about') h = `<h2>${_('关于')}</h2><p>${esc(brand())} <span id="ver">${esc(PRODUCT.version)}</span>${origin ? `<br><small>${origin.state === 'original' ? _('官方原版，和发布时一模一样。') : origin.state === 'changed' ? _('这间房的程序改过 {0} 个文件，照常能用。', origin.files.length) : origin.state === 'unsigned' ? _('这份程序没有官方签名。') : ''}</small>` : ''}</p><p>© ${PRODUCT.year} ${esc(PRODUCT.owner)}<br><a href="${esc(PRODUCT.link)}/" target="_blank" rel="noopener">${esc(PRODUCT.link)}/</a></p><p class="say"><span>Created by ${esc(PRODUCT.maker)} · <q><a href="${esc(PRODUCT.makerLink)}" target="_blank" rel="noopener">${esc(PRODUCT.makerLink)}</a></q></span> ${btn('copy', _('复制'))}</p><p class="sheet">${_('免费安装，核心开源。房间的基本程序用 Apache 2.0 授权，名称和标志不在授权里；读取扩展包和验证签名的部分，还有全部美术不开源，可以免费用，不能修改后转发，也不能拿去卖。请保留这一页的版权信息。')}</p><p><small>${_('画面不对劲的时候点一下，东西不会少。')}</small></p>${btn('reload', _('重新打开房间'))}${number ? `<p>${_('房间编号')}</p><p class="say"><q>${esc(number)}</q> ${btn('copy', _('复制'))}</p><p><small>${PRODUCT.selling ? _('编号是随机的，不含你的资料。买过的东西跟着它走，找客服时会用到。') : _('编号是随机的，不含你的资料。')}</small></p>` : ''}${DEMO || !PRODUCT.shop && origin?.state !== 'changed' ? '' : `<p>${_('兑换码')}</p><p><small>${_('房间免费。手上有兑换码的，可以在这里输入，也可以直接丢进菜单上方的框里。只有点了“兑换”，房间才会连到 {0}，送出兑换码和房间编号，取回你的东西。', PRODUCT.shop.replace('https://', ''))}</small><br>${btn('tocode', _('输入兑换码'))}</p>`}${newsPart()}${taps < 5 ? '' : `${DEMO ? '' : `<p>${btn('news-try', _('试看新版本的信'))}</p>`}<p>${_('声音')}<br><small id="heard">${esc(heardAs)}</small></p><p><small>${_('听不到声音时，依次点这三个，看哪一个响。把结果和这一页的截图告诉帮你装的人。')}</small><br>${[1, 2, 3].map(i => btn('ding', _('试声 {0}', i), `data-k="${i}"`)).join(' ')}</p>`}<p><small>${_('猫的声音：Kerzoven，CC0；狗的声音：Brandon Morris，CC0。立体画面：three.js，MIT。诗文整理自 chinese-poetry，MIT。标题用字：霞鹜文楷等，OFL。由 Muse 驱动，非官方，与 Meta 无关。')}</small></p>`;
  const keepV = keep ? [...P.querySelectorAll('textarea,input[type=text],input:not([type]),input[type=date],input[type=time]')].map(i => [i.id, i.value]) : [], foc = document.activeElement?.id; if (k === 'about') { askOrigin(); if (!heardAs) snd.state().then(x => { heardAs = x; const o = $('heard'); if (o) o.textContent = x; }); } P.innerHTML = `<button id="x" aria-label="${_('关上')}">×</button>${h}`; P.hidden = false; P.dataset.k = k; document.body.classList.add('sheet-up'); menu(false); if (!keep && tall) lookAt(k); P.scrollTop = keep ? top : 0; { const t = P.querySelector('.tabs'), on = t?.querySelector('[aria-pressed=true]'); if (on) t.scrollLeft = on.offsetLeft - t.offsetLeft - (t.clientWidth - on.offsetWidth) / 2; } for (const [i, v] of keepV) if ($(i)) $(i).value = v; if (keep && foc && P.contains($(foc))) $(foc).focus();
}
/* ---------- 日历：用户打开后，由 Muse 在后台读，这里只拿最近一次的结果来看，不会让人等 ---------- */
let cal = { on: 0, at: 0, busy: 0, events: [], source: '', trouble: '' };
const readCal = async () => { try { cal = await api.readCalendar({}); if (cal.busy) wake(); } catch (e) { console.error(e); } };
const freshCal = async () => { if (cal.on && !cal.busy && Date.now() - cal.at > CAL.every && !cal.trouble) try { cal = await api.refreshCalendar({ day: day() }); if (cal.busy) { wake(); again(); } } catch (e) { console.error(e); } };
// 跨好几天的，已经开始了就排在今天；过去的不出现
const calItems = D => cal.events.filter(e => (e.end || e.start).slice(0, 10) >= D).map(e => ({ cal: 1, title: e.title, place: e.place, start: e.start, end: e.end, due: e.start.slice(0, 10) < D ? D : e.start }));
const calRow = (e, D) => { const last = e.end.slice(0, 10), days = last > e.start.slice(0, 10); return `<li class="cal"><strong>${esc(e.title || _('没有标题'))}</strong><small>${esc(dueText(e.start, D, LANG))}${days ? ' – ' + esc(dueText(last, D, LANG)) : e.end.length > 10 ? '–' + esc(e.end.slice(11)) : ''}${e.place ? ' · ' + esc(e.place) : ''}</small><em>${_('来自日历')}</em></li>`; };
const calPart = () => `<section class="room1 calset"><header><b>${_('手机日历')}</b>${cal.on ? '' : btn('cal-on', _('接上日历'))}</header>${cal.on ? `<p>${cal.busy ? _('正在请 Muse 读日历，十几秒到一两分钟，不用等。') : cal.trouble ? _('这次没有读到，先看手机日历有没有连到 Muse。') : _('{0} 读过，接下来 {1} 天有 {2} 件。', new Date(cal.at).toLocaleString(TAG[LANG], { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }), CAL.days, calItems(day()).length)}</p>${!cal.busy && cal.trouble ? `<small>${esc(cal.trouble)}</small>` : ''}${cal.busy ? '' : btn('cal-now', _('再读一次'))}${btn('cal-off', _('不接了，清掉'))}` : `<p>${_('接上后，你的 Muse 会读接下来 {0} 天的日历，和待办排在一起。只读，不会改你的日历。内容只存在这间房里，拍照和备份都不带。每读一次会用一点 Muse 额度，一天最多自动读三次。', CAL.days)}</p>`}</section>`;
const calAsked = () => { if (S.room.calask === '1') return; S.room.calask = '1'; api.setRoom({ calask: '1' }).catch(() => {}); };
async function calClick(a, b) {
  if (a === 'hint') { calAsked(); again(); return say(_('好。以后想接，在待办盒最下面。'), 4000); }
  b.disabled = true; const r = await tell(a === 'now' ? api.refreshCalendar({ day: day(), now: true }) : api.setCalendar({ on: a === 'on' ? 1 : 0, day: day() })); b.disabled = false; if (!r) return;
  if (a === 'on') calAsked(); cal = r; if (cal.busy) wake(); again(); if (a === 'off') say(_('日历收起来了，读过的内容也清掉了。'), 4000);
}
/* ---------- 真天气：用户选了城市才有。资料来自挪威气象局，由服务器那边去拿，三小时最多一次；窗外跟着变，下雨前提醒带伞 ---------- */
let weather = { city: '', at: 0, hours: [], busy: 0, trouble: '' }, wetLook = '';
const skyAt = (t = Date.now()) => { const h = weather.hours, i = h.findLastIndex(x => x.at <= t); return h.length && t - (h[Math.max(0, i)].at) < 7 * 36e5 && (i >= 0 || h[0].at - t < 36e5) ? h[Math.max(0, i)] : null; };
const skyWord = c => /thunder/.test(c) ? _('雷雨') : /sleet/.test(c) ? _('雨夹雪') : /snow/.test(c) ? _('雪') : /heavyrain/.test(c) ? _('大雨') : /lightrain/.test(c) ? _('小雨') : /rain/.test(c) ? _('雨') : /fog/.test(c) ? _('雾') : /partlycloudy/.test(c) ? _('多云') : /cloudy/.test(c) ? _('阴') : c ? _('晴') : '';
const skyClock = t => new Date(t).toLocaleTimeString(TAG[LANG], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
/* 往后 12 小时里第一个会淋湿的钟头 */
const wetAt = () => { const t = Date.now(); return weather.hours.find(h => h.at > t - 36e5 && h.at < t + 12 * 36e5 && h.rain >= .2); };
const umbrella = () => { const w = wetAt(); if (!w) return _('12 小时内没有雨雪。'); const snow = /snow/.test(w.sky); return w.at <= Date.now() ? snow ? _('外面在下雪，多穿一点。') : _('外面在下雨，出门带伞。') : snow ? _('{0} 左右会下雪，多穿一点。', skyClock(w.at)) : _('{0} 左右会下雨，出门带伞。', skyClock(w.at)); };
const skyLine = () => { const h = skyAt(); return !weather.city ? _('把窗外换成真天气') : h ? `${weather.city} ${Math.round(h.temp)}° ${skyWord(h.sky)}` : _('{0}的天气', weather.city); };
function skyLook() {
  if (!haze) return; const c = skyAt()?.sky || '', snow = /snow|sleet/.test(c), wet = /rain|sleet|snow/.test(c), hard = /heavy|thunder/.test(c), fog = /fog/.test(c); wetLook = c;
  haze.userData = { c: fog ? '#e6e9ea' : snow ? '#c3ccd6' : '#8794a3', o: fog ? .78 : hard ? .78 : wet ? .62 : /^cloudy/.test(c) ? .5 : 0 }; haze.visible = haze.userData.o > 0; hazeTint();
  drops.visible = wet; if (!wet) return stir(); drops.material.map?.dispose(); drops.userData.v = snow ? .09 : hard ? 1.5 : 1.05;
  const t = paper(330, 295, (g, W, H) => { g.clearRect(0, 0, W, H); let r = 7; const R = () => (r = r * 16807 % 2147483647) / 2147483647; g.lineCap = 'round';
    for (let i = 0; i < (snow ? 46 : hard ? 80 : /light/.test(c) ? 30 : 54); i++) { const x = R() * W, y = R() * H, l = 26 + R() * 24, s = 3.6 + R() * 3; for (const d of [-H, 0, H]) { if (snow) { g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(x, y + d, s, 0, 7); g.fill(); } else { g.strokeStyle = `rgba(236,244,252,${.72 + R() * .28})`; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, y + d); g.lineTo(x - l * .22, y + d + l); g.stroke(); } } } });
  t.wrapT = T3.RepeatWrapping; drops.material.map = t; drops.material.opacity = 1; drops.material.needsUpdate = true; stir();
}
function hazeTint() { if (!haze) return; haze.material.color.lerpColors(new T3.Color(haze.userData.c || '#8794a3'), new T3.Color('#1b2233'), n * .85); haze.material.opacity = haze.userData.o || 0; if (drops) drops.material.color.set(n > .5 ? '#9fb0cc' : '#ffffff'); }
const setSky = w => { weather = w; skyLook(); if (K) ui(); };
const readSky = async () => { try { weather = await api.readWeather({}); if (weather.busy) wake(); } catch (e) { console.error(e); } };
const freshSky = async () => { if (!weather.city || weather.busy || weather.trouble === 'place' || Date.now() - weather.at < 3 * 36e5) return; const at = weather.at; try { setSky(await api.refreshWeather({})); if (open === 'sky' && at !== weather.at) again(); } catch (e) { console.error(e); } };
setInterval(() => { if (document.hidden || !K) return; freshSky(); if ((skyAt()?.sky || '') !== wetLook) { skyLook(); ui(); } }, 6e5);
/* 要下雨的日子，进门后说一次 */
const tellRain = () => { const D = day(); if (!wetAt() || isOut() || keep1('shijian-rain') === D) return; keep1('shijian-rain', D); say(umbrella(), 7000); };
function skyPage() {
  const T = `<h2>${_('窗外的天气')}</h2>`, h = skyAt(), form = `<form id="city"><input id="where" list="cities" aria-label="${_('城市')}" placeholder="${_('城市，比如 台北')}" maxlength="40" autocomplete="off"><datalist id="cities">${CITIES.map(c => `<option value="${esc(cityName(c))}">`).join('')}</datalist><button class="act big">${weather.city ? _('换成这里') : _('就看这里')}</button></form>`;
  if (!weather.city) return T + `<p>${_('选一个城市，窗外就跟着那里的天气变。要下雨的日子，{0}会提醒你带伞。', esc(petName()))}</p>${form}<p class="sheet">${_('只把城市的大概位置发给挪威气象局，最多三小时一次，不用 Muse 额度。城市和天气只存在这间房里，不进备份。')}</p>`;
  const t = Date.now(), rows = weather.hours.filter((x, i) => x.at > t && x.at < t + 25 * 36e5).filter((x, i) => i % 3 === 2).slice(0, 7), bad = weather.busy ? _('正在请 Muse 查这个城市在哪里，不用等。') : weather.trouble === 'place' ? _('没找到“{0}”，换个写法试试。', esc(weather.city)) : !h ? weather.trouble ? _('这次没有读到，过十分钟会再试。') : _('正在读…') : '';
  return T + (bad ? `<p>${bad}</p>` : `<p class="now"><b>${Math.round(h.temp)}°</b><span>${esc(weather.city)}<br>${skyWord(h.sky)}</span></p><p>${esc(umbrella())}</p><ul class="hours">${rows.map(x => `<li><small>${skyClock(x.at)}</small><b>${Math.round(x.temp)}°</b><small>${skyWord(x.sky)}</small></li>`).join('')}</ul><p><small>${_('{0} 看过。', skyClock(weather.at))}</small></p>`) + form + btn('sky-off', _('不看天气了，清掉')) + `<p class="sheet"><a href="https://www.met.no/en" target="_blank" rel="noopener">MET Norway</a> · CC BY 4.0 · ${_('文字和画面是我们改的')}</p>`;
}
const cityName = c => c[LANG === 'hant' ? 1 : LANG === 'en' ? 2 : 0], cityOf = s => { const k = s.trim().toLowerCase().replace(/^臺/, '台').replace(/[市]$/, ''); return CITIES.find(c => c.slice(0, 3).some(x => x.toLowerCase().replace(/市$/, '') === k)); };
async function skySet(s) {
  s = s.trim(); const c = s && cityOf(s), r = await tell(api.setWeather(c ? { city: cityName(c), lat: c[3], lon: c[4] } : { city: s })); if (!r) return; setSky(r); if (r.busy) wake(); again(); if (!s) say(_('天气收起来了，城市也清掉了。'), 4000); else if (skyAt()) say(_('窗外换成{0}的天气了。', r.city), 4000);
}
/* ---------- 许愿池：想要的功能写下来，用户按了送出才寄给做房间的人 ---------- */
let wishes = null; const readWishes = async () => { try { wishes = (await api.readWishes({})).wishes; if (open === 'wish' && wishes.length) again(); } catch (e) { wishes = []; console.error(e); } };
const wishPage = () => `<h2>${_('许愿池')}</h2><p>${_('希望这间房会做什么？写在这里，每一条都会寄到做房间的人手里。')}</p><form id="wishes"><textarea id="wish" rows="4" maxlength="500" aria-label="${_('你的愿望')}" placeholder="${_('比如 提醒我给植物浇水')}"></textarea><input id="reply" type="email" maxlength="120" autocomplete="email" aria-label="${_('邮箱，可以不填')}" placeholder="${_('想收到回信就留个邮箱，不留也行')}">${wishes?.length ? '' : `<p class="sheet" id="first">${_('第一次点“送出”会像没有反应，因为 Muse 先拦下来，等你批准。回到 Muse 主聊天批准放行，就寄出了，不用重寄。')}</p>`}<button class="act big">${_('送出')}</button></form><p class="sheet">${_('寄出的只有这段话、你留的邮箱、界面语言、房间版本和房间编号的前 8 位{0}。房间里的东西一样都不带。', number ? ` (${esc(number.slice(0, 8))})` : '')}</p>${wishes?.length ? `<h3>${_('许过的愿')}</h3>${wishes.some(w => !w.sent) ? `<p class="sheet">${_('先去 Muse 主聊天看看，有没有在等你批准的。没有的话，在这里点“再寄一次”。')}</p>` : ''}<ul>${wishes.map((w, i) => `<li>${esc(w.text)}<small>${new Date(w.at).toLocaleDateString(TAG[LANG], { month: 'numeric', day: 'numeric' })} · ${w.sent ? _('寄到了') : _('还没寄到')}</small>${w.sent ? '' : btn('wish-again', _('再寄一次'), `data-i="${i}"`)}</li>`).join('')}</ul>` : ''}`;
async function sendWish(text, reply, old, b) {
  if (b.disabled) return; const was = b.textContent, first = !wishes?.some(w => w.sent); b.disabled = true; b.textContent = _('正在寄…'); /* 第一次会被 Muse 拦下，等用户批准：过两秒还没回音，就在按钮上说清楚 */ const slow = first && setTimeout(() => { b.textContent = _('等你去 Muse 批准…'); }, 2000);
  let r = null; try { r = await api.sendWish({ text, reply, version: VER, again: old }); } catch (e) { console.error(e); say(_('还没寄到。去 Muse 主聊天看看，是不是在等你批准。'), 6000); } clearTimeout(slow); b.disabled = false; b.textContent = was; if (!r) return;
  wishes = r.wishes; if (r.why === 'many') return say(_('今天寄了五个，明天再许。'), 5000); if ($('wish')) $('wish').value = ''; again();
  if (r.why) return say(_('还没寄到。去 Muse 主聊天看看，是不是在等你批准。'), 6000); say(_('收到啦，我这就送过去。'), 5000); hearts(3);
}
/* ---------- 工作板：第二间房的墙上，写着用户的 Muse 在忙什么。和日历一样，用户打开后才读，在后台读 ---------- */
let work = { on: 0, at: 0, busy: 0, jobs: [], blind: [], used: -1, resets: '', trouble: '' };
const jobsIn = s => work.jobs.filter(j => j.state === s).sort((a, b) => s === 'plan' ? (a.when || '~').localeCompare(b.when || '~') : s === 'done' ? b.when.localeCompare(a.when) : 0);
/* 真机上 Muse 查不到哪件在等用户回答，所以平常第一栏是接下来的定时任务；哪天查得到，在等的那几件就排到最前 */
const COLS = () => [jobsIn('wait').length ? ['wait', '在等你'] : ['plan', '接下来'], ['doing', '正在做'], ['done', '做完了']];
const readWork = async () => { try { setWork(await api.readWork({})); if (work.busy) wake(); } catch (e) { console.error(e); } };
const setWork = w => { work = w; drawWork(); if (K) ui(); };
const freshWork = async () => { if (work.on && !work.busy && Date.now() - work.at > CAL.every && !work.trouble) try { setWork(await api.refreshWork({})); if (work.busy) { wake(); again(); } } catch (e) { console.error(e); } };
let workFace = null, workTex = null;
function workBoard() { const g = new T3.Group(), t = trim(); g.add(el(boxGeo(3.1, 1.9, .1, .04), mat(t.frame))); workFace = put(new T3.Mesh(new T3.PlaneGeometry(2.92, 1.72), new T3.MeshStandardMaterial({ roughness: .9 })), 0, 0, .056); g.add(workFace); drawWork(); return g; }
/* 画在板子上的字：每栏最多三张纸条，拍照时只画空纸条 */
function drawWork() {
  if (!workFace) return; workTex?.dispose(); const F = getComputedStyle(document.documentElement).getPropertyValue('--user') || 'sans-serif';
  workTex = paper(1168, 688, (g, W, H) => {
    g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, W, H); const w = (W - 40) / 3;
    COLS().forEach(([s, name], i) => {
      const x = 20 + i * w, l = jobsIn(s); g.fillStyle = [s === 'wait' ? '#d9573a' : '#4f7fae', '#e0a526', '#5c9a5a'][i]; g.fillRect(x + 6, 14, w - 12, 112); g.fillStyle = '#fff'; g.font = `700 58px ${F}`; g.fillText(_(name), x + 24, 90, w - (l.length ? 130 : 48)); if (l.length && !shooting) { g.textAlign = 'right'; g.font = `700 78px ${F}`; g.fillText(l.length, x + w - 26, 98); g.textAlign = 'left'; }
      if (i) { g.fillStyle = '#e2d6c0'; g.fillRect(x - 1, 24, 3, H - 48); }
      (shooting ? l.slice(0, 3).map(() => '') : l.slice(0, 3).map(j => (s === 'doing' || j.when.length < 16 ? '' : j.when.slice(11, 16) + ' ') + j.title)).forEach((t, k) => {
        const y = 142 + k * 178; g.fillStyle = [s === 'wait' ? '#f7bfaa' : '#b9d3ea', '#f7d980', '#b5d8ae'][i]; g.fillRect(x + 14, y, w - 28, 164); g.fillStyle = '#2a2320'; g.font = `500 42px ${F}`;
        const L = ['']; for (const c of /[\u3040-\u9fff]/.test(t) ? t : t.split(/(?<= )/)) { if (g.measureText(L.at(-1) + c).width > w - 64 && L.at(-1)) L.push(''); L[L.length - 1] += c; }
        L.slice(0, 3).forEach((r, n) => g.fillText(n === 2 && L.length > 3 ? r.slice(0, -1) + '…' : r, x + 32, y + 50 + n * 48, w - 60));
      });
    });
    if (!work.jobs.length) { g.fillStyle = '#8a7a6a'; g.font = `500 44px ${F}`; g.textAlign = 'center'; g.fillText(work.on ? work.busy ? _('正在看…') : _('现在没有事。') : _('点我，看 Muse 在忙什么'), W / 2, H / 2 + 20, W - 80); }
  });
  workFace.material.map = workTex; workFace.material.needsUpdate = true; stir();
}
function workPage(D) {
  const H = `<h2>${_('工作板')}</h2>`, off = `<p><small>${_('只读，不会改动或回答任何一件。内容只存在这间房里，每次读会用一点 Muse 额度。')}</small></p>`;
  if (!work.on) return H + `<p>${_('接上以后，这里写着你的 Muse 正在做什么、做完了什么、接下来一天会做什么。')}</p>${off}${btn('work-on', _('接上'), '', 'big')}`;
  const when = j => j.when ? `<small>${esc(j.when.length > 10 ? dueText(j.when, D, LANG) : j.when)}</small>` : '', list = [...(jobsIn('wait').length ? [['wait', '在等你']] : []), ['doing', '正在做'], ['plan', '接下来一天会做'], ['done', '做完了']].map(([s, name]) => { const l = jobsIn(s); return `<h3 class="${s === 'wait' && l.length ? 'late' : ''}">${_(name)}</h3><ul>${l.map(j => `<li><strong>${esc(j.title)}</strong>${when(j)}</li>`).join('') || `<li>${work.blind.includes(s) ? _('Muse 看不到这一项。') : _('没有。')}</li>`}</ul>`; }).join('');
  const read = work.busy ? _('正在请 Muse 看，十几秒到一两分钟，不用等。') : work.trouble ? _('这次没有读到。') : _('{0} 看过。', new Date(work.at).toLocaleString(TAG[LANG], { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }));
  return H + (work.at ? list : '') + (jobsIn('wait').length ? `<p>${_('要回答的，请回到 Muse 的对话里回。')}</p>` : '') + (work.used >= 0 ? `<p>${_('额度用了 {0}%。', Math.round(work.used))}${work.resets ? ' ' + esc(_('{0} 重新计算。', work.resets)) : ''}</p>` : '') + `<section class="room1 calset"><p>${read}</p>${!work.busy && work.trouble ? `<small>${esc(work.trouble)}</small>` : ''}${work.busy ? '' : btn('work-now', _('再看一次'))}${btn('work-off', _('不接了，清掉'))}</section>${off}`;
}
async function workClick(a, b) {
  b.disabled = true; const r = await tell(a === 'now' ? api.refreshWork({ now: true }) : api.setWork({ on: a === 'on' ? 1 : 0 })); b.disabled = false; if (!r) return;
  setWork(r); if (work.busy) wake(); again(); if (a === 'off') say(_('工作板清空了。'), 4000);
}
/* ---------- 拍下来就记住：先读给人看，改好了、点了才放进盒子 ---------- */
const papers = new Map(); let sheet = null;
async function shrink(f, side, most) { const b = await createImageBitmap(f), k = Math.min(1, side / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); b.close(); let q = .85, s; do { s = c.toDataURL('image/jpeg', q); q -= .12; } while (s.length > most && q > .2); return s.length > most ? shrink(f, side * .75, most) : s; }
async function snapIn(f) {
  if (!f) return; const p = sheet = { busy: true }; panel('paper'); let big; try { big = await shrink(f, 1800, 2.6e6); p.photo = await shrink(f, 1100, 14e4); } catch { sheet = null; panel('box'); return say(_('这张照片打不开，换一张试试。')); }
  if (sheet !== p) return; panel('paper', true); let r = { ok: false }; try { r = await api.readPaper({ photo: big, day: day() }); } catch (e) { console.error(e); } if (sheet !== p) return; Object.assign(p, { busy: false, ...r }); if (open === 'paper') panel('paper');
}
function paperPage() {
  const p = sheet || {}; return `<h2>${_('记下来')}</h2>${p.photo ? `<img class="paper" alt="${_('照片')}" src="${p.photo}">` : ''}${p.busy ? `<p class="sheet">${_('正在请 Muse 看照片，几秒钟就好。')}</p>` : `<p class="sheet">${p.ok ? _('我读到的是这些，请对照照片看一眼，不对就改。') : _('没有读出来，请自己填一下。')}</p><form id="keep"><label for="kt">${_('是什么')}</label><input id="kt" maxlength="200" value="${esc(p.title)}"><div class="two"><span><label for="kd">${_('日期')}</label><input id="kd" type="date" value="${esc((p.due || '').slice(0, 10))}"></span><span><label for="kc">${_('时间')}</label><input id="kc" type="time" value="${esc((p.due || '').slice(11))}"></span></div><label for="ka">${_('金额')}</label><input id="ka" maxlength="40" value="${esc(p.amount)}"><label for="kp">${_('地点')}</label><input id="kp" maxlength="80" value="${esc(p.place)}"><button class="act big">${_('放进盒子')}</button>${btn('nopaper', _('不要了'), 'type="button"')}<p><small>${_('照片会和这件事一起留在房间里，备份也会带上。不想留下的号码，请先遮住再拍。')}</small></p></form>`}`;
}
async function keepPaper() {
  const t = $('kt').value.trim(), p = sheet; if (!t) return $('kt').focus(); const d = $('kd').value, b = $('keep').querySelector('.big'); b.disabled = true;
  const r = await tell(api.keepPaper({ title: t, due: d ? d + ($('kc').value ? ' ' + $('kc').value : '') : '', note: [$('ka').value.trim(), $('kp').value.trim()].filter(Boolean).join(' · '), photo: p.photo, day: day() })); if (!r) { b.disabled = false; return; }
  sheet = null; shut(); S.items.push(r.item); carry(r.item, null, wordsFor(r.item));
}
/* ---------- 手机提醒：由用户在 Muse 里定一个每天的时间，到点来问 phoneNote。房间自己不建定时 ---------- */
const remindAsk = () => _('请每天 {0} 调用“{1}”这个空间的 phoneNote，不带参数。如果 send 是 true，就把 text 原样发成手机通知；如果是 false，就什么都不发。', S.room.remindAt || '08:00', S.room.roomName);
const remindPart = () => { const on = S.room.remind === '1'; return `<section class="room1 calset"><header><b>${_('手机提醒')}</b>${on ? '' : btn('remind-on', _('打开'))}</header>${on ? `<p>${S.room.reminded ? _('上次来看：{0}。', dueText(S.room.reminded, day(), LANG)) : _('还差一步：把下面这句话发给你的 Muse，只要一次。')}</p><label class="field">${_('每天几点')}<input id="remindat" type="time" value="${esc(S.room.remindAt || '08:00')}"></label><p class="say"><q>${esc(remindAsk())}</q> ${btn('copy', _('复制'))}</p>${S.room.reminded ? `<p><small>${_('改了时间，要再发一次给 Muse。')}</small></p>` : ''}${btn('remind-off', _('关掉'))}` : `<p>${_('每天看一眼盒子，今天、明天和三天后要办的事，还有昨天没办的，发到手机上。没有事就不打扰。锁屏上会看到事情的名字。')}</p>`}</section>`; };
/* ---------- 早上一封信：默认关着。房间自己拼出来，不用 Muse 额度；每天五点后第一次来，信在门口 ---------- */
const letterOn = () => PRODUCT.letter && S.room.letter === '1', letterNew = () => letterOn() && !!S.room.roomName && S.room.letterSeen !== day() && new Date().getHours() >= 5;
const envelope = grp(put(el(boxGeo(.66, .03, .44, .012), mat('#f6ecd6')), 0, .015, 0), ...[-1, 1].map(s => { const t = put(el(boxGeo(.39, .008, .02, .004), mat('#cdb98f')), s * .16, .034, -.1); t.rotation.y = s * .56; return t; }), put(el(new T3.CylinderGeometry(.06, .06, .02, 24), mat('#b23a2e')), 0, .04, .0)); envelope.scale.setScalar(1.25); envelope.position.set(-2.95, .02, DOORZ - .1); envelope.rotation.y = 1.15; envelope.userData.hit = 'letter';
/* 新版本的信：每周最多看一次有没有新版本，只读不送。读回来的字只拿来显示；请 Muse 更新的那句话写死在这里。
   有新版本时，宠物叼着信坐在门口等；点它，它走过来把信放下，信展开。没人理就把信留在门口自己玩去，一周后再叼一次。
   newsSeen 记着“版本|下次什么时候再叼来|信收走了没有” */
let news = { at: 0, state: '', version: '', say: {} }, looking = 0, bring = '', copied = 0; const newsHere = () => newer(news.version, VER), newsNew = () => newsHere() && (news.sample || S.room.news !== '0' && !!S.room.roomName);
const newsMark = () => { const [v, next, gone] = String(news.sample ? news.mark || '' : S.room.newsSeen || '').split('|'); return v === news.version ? { next: +next || 0, gone: gone === '1' } : { next: 0, gone: false }; }, newsDue = () => newsNew() && Date.now() >= newsMark().next, newsLies = () => newsNew() && !newsMark().gone;
const markNews = gone => { const m = `${news.version}|${Date.now() + 7 * 864e5}|${gone ? 1 : 0}`; if (news.sample) news.mark = m; else { S.room.newsSeen = m; api.setRoom({ newsSeen: m }).catch(() => {}); } };
const bulletin = envelope.clone(); bulletin.traverse(o => { if (o.geometry?.type === 'CylinderGeometry') o.material = mat('#2f7d6b'); }); bulletin.userData.hit = 'news';
/* 信在嘴里、在它面前，还是在门口 */
function letterAt() {
  if (bring) { const m = cat.rig ? cat.g : cat.head; if (bulletin.parent === m) return; m.add(bulletin); bulletin.userData.hit = 'cat'; bulletin.scale.setScalar(.95); bulletin.position.set(...(cat.rig ? [0, .75, .8] : cat.kind === 'dog' ? [0, -.27, .66] : [0, -.2, .56])); bulletin.rotation.set(Math.PI / 2 - .25, 0, 0); return; }
  bulletin.userData.hit = 'news'; if (bulletin.parent !== scene) scene.add(bulletin); bulletin.scale.setScalar(1.25); if (bulletin.userData.by) { bulletin.position.set(...bulletin.userData.by); bulletin.rotation.set(0, .75, 0); } else { bulletin.position.set(-2.2, .02, DOORZ - .25); bulletin.rotation.set(0, .55, 0); }
}
const atDoor = () => [letterNew() ? -1.75 : -2.45, DOORZ - (letterNew() ? .5 : .25)];
/* here：房间刚打开，它已经坐在门口了 */
function bringNews(here) {
  if (isOut() || trans || flying || open || arr) { mail(); return false; } markNews(false); const [x, z] = atDoor(), hold1 = () => { bring = 'wait'; mail(); }, hi = () => { snd.meow(); say(_('有你的一封信！点我，我拿给你。'), 9000); }; bulletin.userData.by = null;
  if (here) { cat.g.position.set(x, .02, z); cat.g.rotation.y = cat.look = FACE(); acts = []; act = null; hold1(); hi(); } acts = []; act = null; cat.zT = 0; if (!here) acts.push(...walk(x, z, 1.9)); acts.push({ ...wait(45, () => { hold1(); cat.look = FACE(); if (!here) hi(); }), news: 1 }); stir(3000); return true;
}
/* 点了它：走到面前，放下，信展开 */
function giveNews() { bring = 'give'; const q = freeAt(1.9, 3.3) ? [1.9, 3.3] : [1.3, 2.6]; say(_('来了来了！'), 2500); acts = []; act = null; cat.joy = 0; acts.push(...walk(...q, 2.4).map(a => ({ ...a, news: 1 })), { ...wait(.6, () => { cat.look = FACE(); }), news: 1, then: () => { const p = cat.g.position, a = cat.g.rotation.y; bulletin.userData.by = [p.x + Math.sin(a) * .95, .05, p.z + Math.cos(a) * .95]; bring = ''; mail(); cat.joy = 1.6; hearts(4); snd.drop(); rest = 6; acts.push({ ...wait(.7), then: () => { if (!open && !arr) panel('news'); } }); } }); stir(1500); }
/* 它去做别的事了（没人理，或者用户叫它玩），信就留在门口 */
function newsStep() { if (bring && !act?.news && !acts.some(a => a.news)) { bring = ''; bulletin.userData.by = null; mail(); if ($('say').textContent === _('有你的一封信！点我，我拿给你。')) sayT = 0; } else if (bring) letterAt(); }
const freshNews = async here => { if (DEMO || !PRODUCT.home || !S.room.roomName) return false; try { let n; const p = api.checkNews({}); if (here) { p.then(n => { news = n; }, () => {}); await Promise.race([p, new Promise(r => setTimeout(r, 900))]); return false; } n = await p; if (news.sample || bring) return false; news = n; mail(); if (open === 'about') again(); if (newsDue()) bringNews(); } catch (e) { console.error(e); } };
const newsWords = () => LANG === 'en' ? PRODUCT.en : _(PRODUCT.zh), newsPage = () => { const say1 = news.say?.[LANG]?.length ? news.say[LANG] : news.say?.hans || []; return `<h2>${esc(_('{0}叼来的信', petName()))}</h2>` + (copied ? (copied === 1 ? told('这句话复制好了。贴给你的 Muse，它就会在这间房里换上：', newsLine()) : told('把这句话发给你的 Muse，它就会在这间房里换上：', newsLine())) + `<p>${_('换好以后，我在家等你。')}</p>` + btn('keep-name', _('知道了'), '', 'big') : `<p>${_('我今天出门，听说家里可以添新东西了。')}</p>${say1.length ? `<ul class="news">${say1.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}<p>${_('要不要一起换上？你的照片、便签和我，都还在。')}</p><p>${btn('news-yes', _('好，换上'), '', 'big')}${btn('news-later', _('过几天再说'))}</p><p><small>${_('{0}新版本 {1}，这间房现在是 {2}。不换也照常能用。', esc(newsWords()), esc(news.version), esc(PRODUCT.version))}</small></p>`); };
const newsLine = () => _('从这个链接更新我的“{0}”小房间：{1} 。在原来的空间里更新，房间里的东西都不要动。', newsWords(), PRODUCT.home);
/* 更新完第一次打开：高兴一下，道谢，带你看一样新东西。新东西写在 name.js 的 fresh */
const LOOKS = { door: () => atDoor(), shelf: () => near2('shelf'), desk: () => near2('box'), wall: () => near2('wall') }, near2 = k => { const p = LOOK[k](); return [clampX(p[0] + .9), clampZ(p[2] + .9)]; };
function thanks(sample) { if (!sample) { S.room.ver = VER; api.setRoom({ ver: VER }).catch(() => {}); } snd.meow(); cat.joy = 2.6; hearts(9); say(_('换好了，谢谢你！'), 3400); queue({ ...wait(2.8, () => { cat.look = FACE(); }), then: () => { say(_(PRODUCT.fresh.say), 9000); acts.push(...walk(...LOOKS[PRODUCT.fresh.at](), 1.8), wait(5, () => { cat.look = FACE(); cat.joy = 1.2; })); } }); stir(3000); }
const justUpdated = () => !DEMO && !!S.room.roomName && S.room.ver !== VER && (!S.room.ver || newer(VER, S.room.ver)) && !isOut();
const sampleNews = { at: 0, state: '', version: '999.0', sample: 1, say: { hans: ['小猫小狗学会了一个新动作。', '书架上多了一本书。', '（这是一封试看的信，现在还没有新版本。）'], hant: ['小貓小狗學會了一個新動作。', '書架上多了一本書。', '（這是一封試看的信，現在還沒有新版本。）'], en: ['The kitten and the puppy have learned a new trick.', 'There is one more book on the shelf.', '(This is a sample letter. There is no new version yet.)'] } };
const newsPart = () => DEMO || !PRODUCT.home ? '' : `<p>${_('新版本提醒')}</p><p><small>${S.room.news === '0' ? _('已经关掉，房间不会自己去看有没有新版本。') : _('每周最多去 GitHub 看一次有没有新版本，只读版本号和几句说明，不送出你的资料，也不会自己更新。')}${looking ? '<br>' + _('正在看…') : news.sample ? '' : newsHere() ? '<br>' + _('有新版本 {0}。', esc(news.version)) : news.state === 'ok' ? '<br>' + _('现在用的已经是最新版。') : news.state === 'none' ? '<br>' + _('连上了 GitHub，还没有公开的版本。') : news.state === 'net' ? '<br>' + _('上次没有连上，不影响房间。') : ''}</small><br>${newsHere() && !news.sample ? btn('go', _('看看有什么新东西'), 'data-k="news"', 'big') : ''}${btn('news-now', _('现在看一次'), looking ? 'disabled' : '')}${S.room.news === '0' ? btn('news-on', _('打开')) : btn('news-off', _('关掉'))}</p>`;
async function newsSet(k) {
  if (k === 'try') { news = { ...sampleNews }; copied = 0; shut(); return void bringNews(true); }
  if (k === 'later') { markNews(true); mail(); shut(); snd.meow(); cat.joy = 1; return say(_('好呀，过几天我再叼来给你看。'), 5000); }
  if (k === 'yes') { markNews(true); mail(); copied = await navigator.clipboard.writeText(newsLine()).then(() => 1, () => 2); return panel('news', true); }
  if (k === 'now') { looking = 1; again(); const r = await api.checkNews({ now: true }).catch(e => { console.error(e); return { ...news, state: 'net' }; }); looking = 0; news = r; mail(); return again(); }
  S.room.news = k === 'on' ? '1' : '0'; mail(); again(); await tell(api.setRoom({ news: S.room.news }));
}
function mail() { for (const [o, on] of [[envelope, letterNew() && here === 1], [bulletin, !!bring || newsLies()]]) { if (o === bulletin && on) letterAt(); if (on !== !!o.parent) { if (on) scene.add(o); else o.removeFromParent(); stir(); } const i = hits.indexOf(o); if (o === bulletin && bring) { if (i >= 0) hits.splice(i, 1); continue; } if (on && i < 0) hits.push(o); if (!on && i >= 0) hits.splice(i, 1); } }
const LINES = ['昨晚很安静，窗台我巡过两遍。', '我先醒的，屋里的东西都在原处。', '新的一天，我先替你看了一眼。', '垫子我踩平了，等你来坐。', '我在地毯上打了个滚，然后来写信。', '门口没有动静，屋里暖和。', '昨天的事昨天放好，今天的写在下面。', '我把今天的事排了一下，不多不少。', '窗外亮了，我坐在这里等你。', '先坐一会儿，再看下面也不迟。'];
const cutTo = (t, n) => t.length > n ? t.slice(0, n) + '…' : t;
function letterPage() {
  const D = day(), N = Date.parse(D) / 864e5, next = addDays(D, 1), h = new Date().getHours(), T = [...openBox().filter(i => i.due), ...calItems(D)].sort((a, b) => a.due.localeCompare(b.due)), of = f => T.filter(f).slice(0, 6);
  const list = (t, r) => r.length ? `<h4>${t}</h4><ul>${r.map(i => `<li>${i.due.length > 10 ? `<b>${esc(i.due.slice(11))}</b> ` : ''}${esc(i.title || i.text || _('没有标题'))}${i.note && !i.cal ? ` <small>${esc(i.note)}</small>` : ''}</li>`).join('')}</ul>` : '';
  const late = T.filter(i => !i.cal && i.due.slice(0, 10) < D).slice(-6), now = of(i => i.due.startsWith(D)), then = of(i => i.due.startsWith(next)), ids = shelf(), id = ids[N % ids.length], e = id && bookIn(id).e[placeOf(id, D).n], old = S.items.filter(i => i.to === 'board' && i.text && isOld(i, D)), note = old[N * 7 % old.length];
  return `<h2 class="hide">${_('早上一封信')}</h2><article class="leaf letter"><p class="mark">${new Date(D + 'T12:00').toLocaleDateString(TAG[LANG], { month: 'long', day: 'numeric', weekday: 'long' })}</p><p>${h < 12 ? _('早上好。') : h < 18 ? _('下午好。') : _('晚上好。')}${LANG === 'en' ? ' ' : ''}${_(LINES[N % LINES.length])}</p>${wetAt() ? `<p>${esc(umbrella())}</p>` : ''}${now.length ? '' : `<p>${_('今天盒子里没有事，慢慢来。')}</p>`}${list(_('今天'), now)}${list(_('还没办的'), late)}${list(_('明天'), then)}${e ? `<h4>${esc(_('今天翻到的一页'))}</h4><p><q>${esc(id === 'words' ? e[0] + '  ' + e[3] : cutTo(e[2].slice(0, 2).join(LANG === 'en' ? ' ' : ''), 140))}</q><br><small>${esc(titleOf(id))}${id === 'words' ? '' : ' · ' + esc(e[0])}</small></p>` : ''}${note ? `<h4>${esc(_('你从前贴的一张'))}</h4><p><q>${esc(cutTo(note.text, 160))}</q><br><small>${esc(dueText(note.at, D, LANG))}</small></p>` : ''}<p class="sign">— ${esc(petName())}</p></article>${T.length ? btn('go', _('去看待办'), 'data-k="box"', 'big') : ''}${e ? btn('leaf', _('去读这一页'), `data-k="${id}"`) : ''}`;
}
const letterPart = () => !PRODUCT.letter ? '' : `<section class="room1 calset"><header><b>${_('早上一封信')}</b>${letterOn() ? '' : btn('letter-on', _('打开'))}</header>${letterOn() ? `<p>${_('每天早上五点后第一次来，门口会有一封信。')}${S.room.remind === '1' ? _('手机提醒也换成了信的短版，每天一条。') : ''}</p>${btn('go', _('看今天的信'), 'data-k="letter"')}${btn('letter-off', _('关掉'))}` : `<p>${_('每天早上五点后第一次来，门口会有一封信：今天和明天的事、还没办的事、今天翻到的一页书，有时还有你从前贴的一张便签。信在房间里写好，不用 Muse 额度。')}</p><p><small>${_('开着手机提醒的话，提醒会换成信的短版，每天一条。日历只写有几件，不写内容。')}</small></p>`}</section>`;
async function letterSet(on) { S.room.letter = on ? '1' : '0'; if (on) S.room.letterSeen = ''; mail(); again(); await tell(api.setRoom({ letter: S.room.letter })); if (on) say(_('写好了，今天的信在门口。'), 5000); }
function sawLetter() { if (S.room.letterSeen === day() || !letterOn()) return; S.room.letterSeen = day(); mail(); api.setRoom({ letterSeen: S.room.letterSeen }).catch(() => {}); }
async function remind(on) { S.room.remind = on ? '1' : '0'; if (!on) S.room.reminded = ''; again(); await tell(api.setRoom({ remind: S.room.remind })); if (!on) say(_('关掉了。Muse 里那个每天的定时也可以请它删掉。'), 6000); }
/* ---------- 存储柜：什么文件都能放。先切成小块再送到空间自己的服务器，取回来时再拼上 ---------- */
let cab = null, bin = null, fsort = '', fq = '', fmore = false, sure = false, fileOn = null, sending = [], pumping = false, small1 = new Map();
const KINDS = { all: '我的上传', pic: '图片', doc: '文档', video: '视频', audio: '音频', other: '其他' }, KICON = { all: '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.500a4.300 4.300 0 0 1-.5 8.500M12 20v-8M9 14.500l3-3 3 3"/>', pic: ICONS.wall, doc: '<path d="M6 3.500h8l4 4v13H6ZM14 3.500v4h4M9 12h6M9 15.500h6"/>', video: '<path d="M4 5.500h16v13H4ZM10 9v6l5-3Z"/>', audio: '<path d="M9 17.500V6l10-2v11.500"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="16.500" cy="15.500" r="2.500"/>', other: '<path d="M4 7.500 12 3.500l8 4v9l-8 4-8-4ZM4 7.500l8 4 8-4M12 11.500v9"/>' };
const sizeOf = n => n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n / 1024) + ' KB' : n < 1073741824 ? (n / 1048576).toFixed(1) + ' MB' : (n / 1073741824).toFixed(1) + ' GB', extOf = n => (/\.[^.\s]{1,8}$/.exec(n) || [''])[0].toLowerCase(), sumOf = l => l.reduce((n, f) => n + f.size, 0), fileDay = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
async function readFiles() {
  try { const all = async bin => { const a = await api.listFiles({ bin }); for (let r = a; r.more;) { r = await api.listFiles({ bin, from: a.files.length }); a.files.push(...r.files); } return a; }; cab = await all(false); bin = cab.binned ? (await all(true)).files : []; cab.shots = await readShots(); } catch (e) { console.error(e); if (!cab) cab = { bad: 1, files: [], shots: [], used: 0, binned: 0, free: 0, total: 0 }; }
  if (open === 'files' && !fileOn) again();
}
/* 从墙上换下来的照片，也列在图片里 */
let fmost = 200, seeShots = null; const shotName = s => s.title || s.text || _('照片'), readShots = async () => { const l = []; for (let r = { more: true }; r.more;) { r = await api.listShots({ from: l.length }); l.push(...r.items); } return l; };
const shotRow = s => `<li><button class="frow" data-a="pic" data-i="${s.id}"><i><img alt="" data-p="${s.id}" src="${esc(small1.get('p' + s.id) || '')}"></i><span><b>${esc(shotName(s))}</b><small>${_('可以挂上墙')} · ${esc(s.at)}</small></span></button></li>`;
function watchShots() { seeShots?.disconnect(); seeShots = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { seeShots.unobserve(e.target); shotThumb(e.target); } }, { root: $('panel'), rootMargin: '200px' }); document.querySelectorAll('#fbody img[data-p]').forEach(o => { if (!small1.get('p' + o.dataset.p)) seeShots.observe(o); }); }
async function shotThumb(o) { const id = o.dataset.p, k = 'p' + id; try { if (!small1.get(k)) { const { src } = await api.getPhoto({ id: +id }); if (!src) return; const m = new Image(); m.src = src; await m.decode(); const c = document.createElement('canvas'), z = Math.max(96 / m.naturalWidth, 96 / m.naturalHeight); c.width = c.height = 96; c.getContext('2d').drawImage(m, 48 - m.naturalWidth * z / 2, 48 - m.naturalHeight * z / 2, m.naturalWidth * z, m.naturalHeight * z); small1.set(k, c.toDataURL('image/jpeg', .75)); } o.src = small1.get(k); } catch (e) { console.error(e); } }
const fileRow = f => `<li>${fsort === 'bin' ? `<div class="frow">` : `<button class="frow" data-a="f-see" data-k="${f.id}">`}<i>${f.pic ? `<img alt="" data-t="${f.id}" src="${esc(small1.get(f.id) || '')}">` : icon(KICON[f.sort], 24)}</i><span><b>${esc(f.name)}</b><small>${sizeOf(f.size)} · ${fileDay(f.at)}</small></span>${fsort === 'bin' ? btn('f-back', _('放回来'), `data-k="${f.id}"`) + '</div>' : '</button>'}</li>`;
function filesBody() {
  if (!cab) return `<p class="sheet">${_('正在打开…')}</p>`; if (cab.bad) return `<p>${_('存储柜没打开，关上再试一次。')}</p>`;
  if (fsort || fq.trim()) { const l = (fsort === 'bin' ? bin : cab.files).filter(f => (!fsort || fsort === 'all' || fsort === 'bin' || f.sort === fsort) && foundIn(f.name, fq)); if (fsort !== 'bin' && fsort !== 'all' && (!fsort || fsort === 'pic')) { l.push(...cab.shots.filter(s => foundIn(shotName(s) + ' ' + s.text, fq)).map(s => ({ shot: s, at: Date.parse(s.at + 'T12:00:00') || 0 }))); l.sort((a, b) => b.at - a.at); } return (l.length ? `<ul class="files">${l.slice(0, fmost).map(f => f.shot ? shotRow(f.shot) : fileRow(f)).join('')}</ul>${l.length > fmost ? btn('f-most', _('再看 200 个')) : ''}` : `<p>${fq.trim() ? _('没有找到，换个词试试。') : _('这里还是空的。')}</p>`) + (fsort === 'bin' ? `<p class="sheet">${_('拿掉的文件留 {0} 天，之后彻底删除。', BOX.days)}</p>${bin.length ? btn('f-empty', sure ? _('再点一次，彻底删除 {0} 个文件', bin.length) : _('现在就清空'), '', sure ? 'big' : '') : ''}` : ''); }
  const taken = Math.max(cab.total - cab.free, cab.used);
  return `<section class="room1"><header><b>${_('储存空间')}</b>${btn('f-more', _('明细'), `aria-expanded="${fmore}"`)}</header><p>${cab.total ? _('已用 {0} · 可用 {1} · 总共 {2}', sizeOf(taken), sizeOf(cab.free), sizeOf(cab.total)) : _('已用 {0}', sizeOf(cab.used))}</p>${cab.total ? `<div class="bar"><i style="width:${Math.min(100, Math.max(1.5, taken / cab.total * 100))}%"></i></div>` : ''}${fmore ? `<dl>${[[_('你的文件'), cab.used - cab.binned], [_('拿掉的文件'), cab.binned], ...(cab.total ? [[_('系统和别的程序'), Math.max(0, taken - cab.used)]] : [])].map(([t, n]) => `<div><dt>${t}</dt><dd>${sizeOf(n)}</dd></div>`).join('')}</dl>${cab.total ? `<small>${_('这是 Muse 的电脑报的数字，真正能用的可能少一些。')}</small>` : ''}` : ''}</section><div class="kinds">${Object.keys(KINDS).map(k => { const l = k === 'all' ? cab.files : cab.files.filter(f => f.sort === k); return `<button data-a="f-sort" data-k="${k}">${icon(KICON[k], 28)}<b>${_(KINDS[k])}</b><small>${_('{0} 个', l.length + (k === 'pic' ? cab.shots.length : 0))} · ${sizeOf(sumOf(l))}</small></button>`; }).join('')}</div>${bin.length ? btn('f-sort', _('拿掉的文件 {0}', bin.length), 'data-k="bin"') : ''}<p class="sheet">${_('点开任何文件都能预览、下载。文件只存在你自己的 Muse 里。房间的备份不含这些文件，重要的请另外留一份。')} ${_('从墙上换下来的照片也在“图片”里，备份里有它们。')}</p>`;
}
const sendRow = () => sending.map((s, i) => `<p class="send"><span>${esc(s.f.name)}</span><b>${s.bad ? _('没有放成') : i ? _('等着') : Math.floor(s.done * 100) + '%'}</b>${s.bad ? btn('f-again', _('再试'), `data-k="${s.n}"`) : ''}${btn('f-stop', _('不放了'), `data-k="${s.n}"`)}</p>`).join('');
function filesPage() {
  if (fileOn) return filePage(); const back = fsort ? `<button class="back" data-a="f-home" aria-label="${_('返回')}">‹</button>` : '';
  setTimeout(readThumbs); return `<h2>${back}${fsort === 'bin' ? _('拿掉的文件') : fsort ? _(KINDS[fsort]) : esc(nameOfPart('files'))}</h2><div class="find"><input id="fq" type="search" enterkeyhint="search" autocomplete="off" aria-label="${_('搜文件名')}" placeholder="${_('搜文件名')}" value="${esc(fq)}">${btn('f-pick', _('放文件'), '', 'big')}</div><div id="fsend">${sendRow()}</div><div id="fbody">${filesBody()}</div>`;
}
const fillFiles = () => { sure = false; if ($('fbody')) { $('fbody').innerHTML = filesBody(); readThumbs(); } }, fillSend = () => { if ($('fsend')) $('fsend').innerHTML = sendRow(); };
async function readThumbs() {
  watchShots();
  const want = [...document.querySelectorAll('#fbody img[data-t]')].map(o => o.dataset.t).filter(id => !small1.has(id)); want.forEach(id => small1.set(id, ''));
  for (let i = 0; i < want.length; i += 6) try { for (const [id, src] of Object.entries((await api.getThumbs({ ids: want.slice(i, i + 6) })).thumbs)) { small1.set(id, src); const o = document.querySelector(`#fbody img[data-t="${id}"]`); if (o) o.src = src; } } catch (e) { console.error(e); want.slice(i).forEach(id => small1.delete(id)); break; }
}
/* 放进来 */
const base64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => no(r.error); r.readAsDataURL(b); });
async function thumbOf(f) { if (!f.type.startsWith('image/') || f.size > 40e6) return; try { const b = await createImageBitmap(f, { resizeWidth: 240, resizeQuality: 'medium' }), c = document.createElement('canvas'), k = Math.max(96 / b.width, 96 / b.height); c.width = c.height = 96; c.getContext('2d').drawImage(b, 48 - b.width * k / 2, 48 - b.height * k / 2, b.width * k, b.height * k); b.close(); const s = c.toDataURL('image/jpeg', .75); return s.length < 2e4 ? s : undefined; } catch {} }
let sent = 0; function takeFiles(l) {
  const big = l.filter(f => f.size > BOX.most); if (big.length) say(_('{0} 太大了，一个文件最多 {1}。', big[0].name, sizeOf(BOX.most)), 6000);
  l = l.filter(f => f.size <= BOX.most); if (!l.length) return; sending.push(...l.map(f => ({ f, n: ++sent, done: 0 }))); if (open !== 'files') panel('files'); else { if (fileOn) { closeFile(); panel('files', true); } fillSend(); } pump();
}
async function pump() {
  if (pumping) return; pumping = true; const got = [];
  for (let s; (s = sending.find(x => !x.bad));) {
    sending.sort((a, b) => (b === s) - (a === s)); fillSend(); const f = s.f, name = f.name.length > 200 ? f.name.slice(0, 200 - extOf(f.name).length) + extOf(f.name) : f.name;
    try {
      const { id, parts, sort } = await api.startFile({ name, type: f.type.slice(0, 120), size: f.size, thumb: await thumbOf(f) }), part = async n => { const data = await base64(f.slice(n * BOX.step, (n + 1) * BOX.step)); for (let t = 0; ; t++) try { return await api.sendPiece({ id, n, data }); } catch (e) { if (t > 1 || s.stop) throw e; await new Promise(r => setTimeout(r, 1500 * (t + 1))); } };
      for (let n = 0; n < parts && !s.stop; n++) { await part(n); s.done = (n + 1) / parts; fillSend(); }
      if (!s.stop) { let r = await api.endFile({ id }); if (!r.ok) { for (const n of r.missing) await part(n); r = await api.endFile({ id }); } if (!r.ok) throw Error('missing pieces'); got.push(sort); }
      sending = sending.filter(x => x !== s);
    } catch (e) { console.error(e); if (s.stop) sending = sending.filter(x => x !== s); else s.bad = true; }
    fillSend(); if (got.length && !s.bad) await readFiles();
  }
  pumping = false; if (got.length) { cat.joy = 1.2; const k = [...new Set(got)]; say(_('收好了 {0} 个，放在{1}。', got.length, k.map(x => _(KINDS[x])).join(LANG === 'en' ? ', ' : '、')), 5000); }
}
/* 点开一个 */
const TYPES = { '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.wav': 'audio/wav', '.flac': 'audio/flac', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' }, WORDS = /\.(txt|md|csv|tsv|json|xml|html?|log|ics|vcf)$/i;
function closeFile() { if (!fileOn) return; enlarge(false); const m = $('panel').querySelector('video,audio'); if (m) { m.onerror = m.onpause = null; m.pause(); m.removeAttribute('src'); m.load(); } aside('file', false); if (fileOn.url) URL.revokeObjectURL(fileOn.url); fileOn.off = true; fileOn = null; snd.sleep(document.hidden); }
// 只取这个空间自己的地址，别处的一律不连
const ownPiece = u => { if (new URL(u, location.href).origin !== location.origin) throw Error('not from this space'); return fetch(u); };
async function fetchFile() {
  const s = fileOn, f = s.f; s.pct = 0; s.bad = ''; panel('files', true);
  try {
    const { urls, blob } = await api.openFile({ id: f.id }), bits = blob ? [blob] : Array(urls.length); let next = 0, done = 0;
    if (!blob) await Promise.all([0, 1, 2].map(async () => { while (next < urls.length && !s.off) { const n = next++; for (let t = 0; ; t++) try { const r = await ownPiece(urls[n]); if (!r.ok) throw Error('HTTP ' + r.status); bits[n] = await r.blob(); break; } catch (e) { if (t > 1 || s.off) throw e; await new Promise(r => setTimeout(r, 1000)); } s.pct = Math.floor(++done / urls.length * 100); if (fileOn === s && $('fpct')) $('fpct').textContent = s.pct + '%'; } }));
    if (s.off) return; const b = new Blob(bits, { type: TYPES[extOf(f.name)] || (/^(image|video|audio)\//.test(f.type) ? f.type : 'application/octet-stream') }); if (b.size !== f.size) throw Error('size');
    if (WORDS.test(f.name)) { const u = await b.slice(0, 60000).arrayBuffer(); try { s.text = new TextDecoder('utf-8', { fatal: b.size <= 60000 }).decode(u); } catch { s.text = new TextDecoder('gb18030').decode(u); } s.text = s.text.slice(0, 20000); }
    s.file = new File([b], f.name, { type: b.type }); bits.length = 0; const url = URL.createObjectURL(b); s.pct = null; panel('files', true); s.url = url; $('fview').innerHTML = fileView(s);
    const m = $('fview').querySelector('video,audio,img'); if (m?.tagName === 'VIDEO') wirePlayer(m); if (m) { m.onerror = () => { enlarge(false); $('fview').querySelector('.view').innerHTML = `<p class="sheet">${_('这台设备打不开这种格式，可以下载后再看。')}</p>`; }; m.onplay = () => snd.sleep(true); m.onpause = m.onended = () => snd.sleep(document.hidden); }
  } catch (e) { console.error(e); if (!s.off) { s.pct = null; s.bad = _('没有取回来，再试一次。'); panel('files', true); } }
}
// 放视频用自己的一排按钮，不用浏览器自带的：在 Muse 的手机应用里，自带的全屏键会让整个应用卡死。“放大”只在这一页里铺满，从不调用系统全屏
const VI = { play: '<path d="M8 5.500v13l10.500-6.500Z"/>', pause: '<path d="M8 5.500v13M16 5.500v13"/>', loud: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM16 9.500l5 5M21 9.500l-5 5"/>', big: '<path d="M4 9.500V4h5.500M20 14.500V20h-5.500M4 4l6 6M20 20l-6-6"/>', small: '<path d="M10 4.500V10H4.500M14 19.500V14h5.500M10 10 4 4M14 14l6 6"/>', turn: '<path d="M19.500 12a7.500 7.500 0 1 1-2.500-5.600M17.500 3v4h-4"/>' };
const playerOf = url => `<div class="player" id="player"><video src="${url}" playsinline webkit-playsinline disablepictureinpicture disableremoteplayback preload="metadata"></video><button class="hit" type="button" aria-label="${_('播放')}">${icon(VI.play, 34)}</button><div class="vbar"><button type="button" data-v="play" aria-label="${_('播放')}">${icon(VI.play, 24)}</button><input type="range" min="0" max="1000" value="0" aria-label="${_('进度')}"><span>0:00</span><button type="button" data-v="mute" aria-label="${_('静音')}" aria-pressed="false">${icon(VI.loud, 24)}</button><button type="button" data-v="turn" aria-label="${_('转过来')}">${icon(VI.turn, 24)}</button><button type="button" data-v="big" aria-label="${_('放大')}">${icon(VI.big, 24)}</button></div></div>`;
function enlarge(on) {
  document.body.classList.toggle('watching', on); const p = $('player'); if (!p) return; const v = p.querySelector('video'), b = p.querySelector('[data-v=big]');
  p.classList.toggle('big', on); p.classList.toggle('turn', on && v.videoWidth > v.videoHeight); b.innerHTML = icon(on ? VI.small : VI.big, 24); b.setAttribute('aria-label', on ? _('缩小') : _('放大'));
}
function wirePlayer(v) {
  const p = $('player'), bar = p.querySelector('input'), clock = p.querySelector('span'), hit = p.querySelector('.hit'), pb = p.querySelector('[data-v=play]'); let held = false, rest = 0;
  const mmss = s => { s = Math.floor(s || 0); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, len = () => Number.isFinite(v.duration) ? v.duration : 0;
  const awake = () => { p.classList.remove('quiet'); clearTimeout(rest); if (!v.paused) rest = setTimeout(() => { if (!v.paused && !held) p.classList.add('quiet'); }, 2800); };
  const show = () => { const on = !v.paused && !v.ended; p.classList.toggle('on', on); pb.innerHTML = icon(on ? VI.pause : VI.play, 24); for (const b of [pb, hit]) b.setAttribute('aria-label', on ? _('暂停') : _('播放')); awake(); };
  const tick = () => { bar.disabled = !len(); if (!held && len()) bar.value = v.currentTime / len() * 1000; clock.textContent = mmss(v.currentTime) + (len() ? ' / ' + mmss(len()) : ''); }, flip1 = () => v.paused || v.ended ? v.play().catch(() => {}) : v.pause();
  for (const e of ['play', 'pause', 'ended']) v.addEventListener(e, show); for (const e of ['timeupdate', 'durationchange', 'loadedmetadata', 'seeked']) v.addEventListener(e, tick);
  hit.onclick = () => { if (p.classList.contains('quiet')) return awake(); flip1(); };
  bar.oninput = () => { held = true; awake(); clock.textContent = mmss(bar.value / 1000 * len()) + ' / ' + mmss(len()); }; bar.onchange = () => { v.currentTime = bar.value / 1000 * len(); held = false; awake(); };
  p.querySelector('.vbar').onclick = e => { const b = e.target.closest('[data-v]'), k = b?.dataset.v; awake(); if (k === 'play') flip1(); if (k === 'mute') { v.muted = !v.muted; b.innerHTML = icon(v.muted ? VI.mute : VI.loud, 24); b.setAttribute('aria-pressed', v.muted); } if (k === 'big') enlarge(!p.classList.contains('big')); if (k === 'turn') p.classList.toggle('turn'); };
  p.oncontextmenu = e => e.preventDefault(); v.addEventListener('webkitbeginfullscreen', () => v.webkitExitFullscreen?.()); tick();
}
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('watching')) { e.stopImmediatePropagation(); enlarge(false); } }, true);
// 视频在放，时间却五秒没动：先在原来的地方重新接上；再卡就说清楚，让人下载
let at1 = -1, stuck = 0; function unstick() {
  const s = fileOn, m = s?.url && $('fview')?.querySelector('video'); if (!m || m.paused || m.ended || m.seeking || document.hidden) { stuck = 0; at1 = -1; return; }
  if (m.currentTime !== at1) { at1 = m.currentTime; stuck = 0; return; } if (++stuck < 5) return; stuck = 0; const t = at1; at1 = -1;
  if (s.again) { m.pause(); $('fnote').textContent = _('视频又卡住了。可以再点播放，或者下载后再看。'); return; }
  s.again = 1; m.addEventListener('loadedmetadata', () => { m.currentTime = t; m.play().catch(() => {}); }, { once: true }); m.load();
}
function fileView(s) {
  const f = s.f; if (s.pct != null) return `<p class="sheet">${_('正在取…')} <b id="fpct">${s.pct}%</b></p>`; if (!s.url) return `${s.bad ? `<p>${s.bad}</p>` : `<p class="sheet">${_('这个文件比较大，取回来要等一会儿，只能下载，不在这里打开。')}</p>`}${btn('f-get', s.bad ? _('再试') : _('取回来'), '', 'big')}`;
  const can = !!navigator.canShare?.({ files: [s.file] }), small = f.size <= BOX.play, pdf = extOf(f.name) === '.pdf';
  return `<div class="view">${!small ? '' : f.sort === 'pic' ? `<img alt="${esc(f.name)}" src="${s.url}">` : f.sort === 'video' ? `${playerOf(s.url)}<p id="fnote" role="status"></p>` : f.sort === 'audio' ? `<audio src="${s.url}" controls controlslist="nodownload"></audio>` : s.text != null ? `<pre>${esc(s.text)}</pre>` : pdf ? '' : `<p class="sheet">${_('这种文件在这里打不开，下载后再看。')}</p>`}</div>${pdf ? `<a class="act big" target="_blank" href="${s.url}">${_('打开')}</a>` : ''}${can ? btn('f-share', _('保存或分享'), '', pdf ? '' : 'big') : ''}${!can || pdf || matchMedia('(hover:hover)').matches ? `<a class="act ${can || pdf ? '' : 'big'}" download="${esc(f.name)}" href="${s.url}">${_('下载')}</a>` : ''}`;
}
const filePage = () => { const f = fileOn.f; return `<h2 class="fhead"><button class="back" data-a="f-home" aria-label="${_('返回')}">‹</button><span>${esc(f.name)}</span></h2><small>${sizeOf(f.size)} · ${fileDay(f.at)}</small><div id="fview">${fileView(fileOn)}</div><form id="fname"><input id="fn" aria-label="${_('文件名')}" value="${esc(f.name)}" maxlength="200"><button class="act">${_('改名')}</button></form><label class="field">${_('分类')}<select id="fsort">${Object.keys(KINDS).slice(1).map(k => `<option value="${k}" ${k === f.sort ? 'selected' : ''}>${_(KINDS[k])}</option>`).join('')}</select></label>${f.sort === 'pic' && fileOn.url ? btn('f-hang', _('挂上墙'), '', 'big') : ''}${btn('f-del', _('拿掉'))}`; };
async function renameFile(name) { const s = fileOn, e = extOf(s.f.name); if (!name || name === s.f.name) return; if (e && !extOf(name)) name = name.slice(0, 200 - e.length) + e; if (await tell(api.editFile({ id: s.f.id, name }))) { s.f.name = name; if (fileOn === s) { $('panel').querySelector('.fhead span').textContent = $('fn').value = name; const d = $('fview').querySelector('a[download]'); if (d) d.download = name; if (s.file) s.file = new File([s.file], name, { type: s.file.type }); } say(_('改好了。'), 2000); } }
async function moveFile(sort) { const s = fileOn; if (await tell(api.editFile({ id: s.f.id, sort }))) { s.f.sort = sort; say(_('放到{0}里了。', _(KINDS[sort])), 2500); } }
async function fileClick(a, k, b) {
  if (a === 'pick') return $('infile').click(); if (a === 'more') { fmore = !fmore; return fillFiles(); } if (a === 'most') { fmost += 200; return fillFiles(); } if (a === 'hang') { const { f, file } = fileOn; if (file) { closeFile(); hangAll([file]); } return; } if (a === 'share') return navigator.share({ files: [fileOn.file] }).catch(() => {});
  if (a === 'sort') { fsort = k; fmost = 200; fq = ''; sure = false; panel('files', true); $('panel').scrollTop = 0; } if (a === 'home') { if (fileOn) { closeFile(); readFiles(); } else fsort = fq = ''; panel('files', true); $('fq').value = fq; }
  if (a === 'see') { const f = cab.files.find(x => x.id === k); fileOn = { f, pct: null }; aside('file', true); panel('files', true); $('panel').scrollTop = 0; if (f.size <= BOX.play) fetchFile(); } if (a === 'get') fetchFile();
  if (a === 'del') { const { f } = fileOn; b.disabled = true; if (await tell(api.removeFile({ id: f.id }))) { closeFile(); cab.files = cab.files.filter(x => x !== f); await readFiles(); again(); say(_('拿掉了，{0} 天内还能在“拿掉的文件”里找回来。', BOX.days), 5000); } else b.disabled = false; }
  if (a === 'back') { b.disabled = true; if (await tell(api.removeFile({ id: k, back: true }))) await readFiles(); }
  if (a === 'empty') { if (!sure) { fillFiles(); sure = true; $('fbody').innerHTML = filesBody(); return; } sure = false; b.disabled = true; if (await tell(api.emptyBin({}))) { fsort = ''; await readFiles(); again(); } }
  if (a === 'stop') { const s = sending.find(x => x.n === +k); if (s) { s.stop = true; if (s.bad || s !== sending[0] || !pumping) sending = sending.filter(x => x !== s); fillSend(); } } if (a === 'again') { const s = sending.find(x => x.n === +k); if (s) { s.bad = false; s.done = 0; fillSend(); pump(); } }
}
/* ---------- 本领：外加的包教给猫的事。什么时候能做、做几次，由服务器决定；这里只负责问和显示 ---------- */
let abilities = []; const stateOf = id => (S.skills ||= {})[id] || { set: {}, out: [], seen: 1, busy: 0, gone: 0, run: '' }, ability = id => abilities.find(x => x.id === id), isOn = s => !s.old && !stateOf(s.id).gone && (stateOf(s.id).on ?? (s.from === 'bank' ? 1 : 0)) === 1;
const readSkills = async () => { if (talents.length && api.listSkills) try { abilities = (await api.listSkills({})).skills; } catch (e) { console.error(e); } };
const clock = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }, unseen = () => abilities.filter(s => isOn(s) && stateOf(s.id).out.length && !stateOf(s.id).seen), told1 = new Set();
const keepSkill = async (id, x) => { const r = await tell(api.setSkill({ id, ...x })); if (r) S.skills[id] = r.state; return r; }, sawSkill = id => { const st = stateOf(id); if (st.out.length && !st.seen && !st.busy) { st.seen = 1; api.setSkill({ id, seen: 1 }).catch(() => {}); } };
/* 有新的结果：一句话的直接说，别的先叫一声，点猫就能看到 */
function announce(s) { if (isOut()) return; const st = stateOf(s.id); if (told1.has(st.run)) return; told1.add(st.run); if (open === 'skill' && act1 === s.id) { peek = false; sawSkill(s.id); return again(); } cat.joy = 1.2; if (s.show === 'bubble') { sawSkill(s.id); say(st.out[0], 9000); } else say(_('{0}准备好了，点我看看。', nameIn(s)), 7000); }
async function runSkill(id, by, item) {
  const s = ability(id); if (!s) return; let r; try { r = await api.runSkill({ id, by, day: day(), time: clock(), ...(item ? { item } : {}) }); } catch (e) { console.error(e); r = { ok: false, why: 'muse' }; }
  if (!r.ok) { if (by === 'tap') say(r.why === 'busy' ? _('还在想，等一下就好。') : _('这次没做成，过一会儿再试。'), 4000); return; }
  S.skills[id] = r.state; if (r.state.busy) wake(); if (by !== 'tap') return r.state.busy ? 0 : announce(s);
  if (s.show === 'bubble') { if (!r.state.busy) return announce(s); again(); return say(_('让我想想。'), 3000); } peek = false; act1 = id; told1.add(r.state.busy ? '' : r.state.run); panel('skill', open === 'skill'); sawSkill(id);
}
let auto1 = false; async function autoSkills(by, item) {
  if (auto1 || !S.room.roomName || S.room.skills === '0' || document.hidden) return; auto1 = true; const D = day(), now = clock();
  for (const s of abilities) { const st = stateOf(s.id); if (!isOn(s) || !s.on.includes(by) || st.busy || (st.day === D && st.n >= s.max) || (by === 'daily' && (st.daily === D || now < (st.set.time || s.time)))) continue; await runSkill(s.id, by, item); } auto1 = false;
}
const skillRow = () => { const fresh = unseen(), can = abilities.filter(s => isOn(s) && s.on.includes('tap') && !fresh.includes(s)); return abilities.length || odd.length ? fresh.map(s => btn('skill', esc(_('看看：{0}', nameIn(s))), `data-k="${esc(s.id)}"`, 'big gift')).join('') + `<div class="skills">${can.map(s => btn('do', esc(nameIn(s)), `data-k="${esc(s.id)}" ${stateOf(s.id).busy ? 'disabled' : ''}`)).join('')}${btn('go', _('本领'), 'data-k="skills"')}</div>` : ''; };
const NEEDS = { todos: '待办', notes: '便签', item: '刚放进来的东西', add: '可以添待办', web: '可以上网查', calendar: '你的日历' }, WHEN = { tap: '点一下', enter: '进房间时', new: '放进新东西时', daily: '每天' };
const sayOf = s => s.say?.[LANG] || '';
function skillsPage() {
  const here = abilities.filter(s => !stateOf(s.id).gone), away1 = abilities.filter(s => stateOf(s.id).gone), old = [...odd.map(k => ({ name: nameIn(k) })), ...here.filter(s => s.old).map(s => ({ name: nameIn(s), id: s.id }))];
  const field = (s, f) => { const v = stateOf(s.id).set[f.id] ?? f.def, a = `data-s="${esc(s.id)}" data-f="${esc(f.id)}"`, t = esc(nameIn(f)); return f.type === 'switch' ? `<label class="check"><input type="checkbox" ${a} ${v === '1' ? 'checked' : ''}>${t}</label>` : `<label class="field"><span>${t}</span>${f.type === 'choice' ? `<select ${a}>${f.options.map(o => `<option value="${esc(o.id)}" ${o.id === v ? 'selected' : ''}>${esc(nameIn(o))}</option>`).join('')}</select>` : `<input id="f-${esc(s.id)}-${esc(f.id)}" ${a} maxlength="100" value="${esc(v)}">`}</label>`; };
  return `<h2>${_('本领')}</h2>${here.some(s => !s.old && s.on.some(x => x !== 'tap')) ? `<label class="check"><input type="checkbox" id="allskills" ${S.room.skills === '0' ? '' : 'checked'}>${_('可以自己来找我')}</label><p><small>${_('关掉以后，只有你点它才会做。')}</small></p>` : ''}<ul>${here.filter(s => !s.old).map(s => {
    const on = isOn(s), st = stateOf(s.id), auto = s.on.some(x => x !== 'tap');
    return `<li><strong>${esc(nameIn(s))}</strong>${sayOf(s) ? `<p>${esc(sayOf(s))}</p>` : ''}<p><small>${_('什么时候：{0}', s.on.map(x => _(WHEN[x])).join(_('、')))}<br>${s.needs.length ? _('用得到：{0}', s.needs.map(x => _(NEEDS[x])).join(_('、'))) + '<br>' : ''}${s.from === 'ask' ? _('每次会用一点 Muse 额度。') + (auto ? _('自己来的每天最多 {0} 次。', s.max) : '') : _('不用 Muse 额度。')}</small></p><label class="check"><input type="checkbox" data-on="${esc(s.id)}" ${on ? 'checked' : ''}>${_('打开')}</label>${on ? (s.on.includes('daily') ? `<label class="field"><span>${_('每天几点')}</span><input type="time" id="f-${esc(s.id)}-time" data-s="${esc(s.id)}" data-f="time" value="${esc(st.set.time || s.time)}"></label>` : '') + s.set.map(f => field(s, f)).join('') + (s.on.includes('tap') ? btn('do', st.busy ? _('在想…') : _('来一个'), `data-k="${esc(s.id)}" ${st.busy ? 'disabled' : ''}`, 'big') : '') : ''}${st.out.length && s.show !== 'bubble' ? btn('skill', _('上一次的'), `data-k="${esc(s.id)}"`) : ''}${btn('gone', _('拿掉'), `data-k="${esc(s.id)}"`)}</li>`;
  }).join('')}${old.map(s => `<li><strong>${esc(s.name)}</strong><p>${_('这个本领需要更新房间。')}</p>${s.id ? btn('gone', _('拿掉'), `data-k="${esc(s.id)}"`) : ''}</li>`).join('')}</ul>${away1.length ? `<h3>${_('拿掉的')}</h3><ul>${away1.map(s => `<li>${esc(nameIn(s))} ${btn('ungone', _('放回来'), `data-k="${esc(s.id)}"`)}</li>`).join('')}</ul>` : ''}`;
}
function skillPage() {
  const s = ability(act1); if (!s) return `<h2>${_('本领')}</h2>`; const st = stateOf(s.id), o = st.out, P = (x, c = '') => `<p class="${c}">${esc(x).replace(/\n/g, '<br>')}</p>`;
  const body = st.busy ? `<p class="sheet" role="status">${_('在想…')}</p>` : !o.length ? `<p>${_('还没有。')}</p>` : s.show === 'quiz' ? `${P(o[0], 'ask')}${o[1] ? peek ? `<div class="sheet answer" role="status">${o.slice(1).map(x => P(x)).join('')}</div>` : btn('peek', _('看答案'), '', 'big') : ''}` : s.show === 'list' && o.length > 1 ? `<h3>${esc(o[0])}</h3><ul>${o.slice(1).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : o.length > 1 ? `<h3>${esc(o[0])}</h3>${o.slice(1).map(x => P(x)).join('')}` : P(o[0], 'ask');
  return `<h2>${esc(nameIn(s))}</h2>${body}${isOn(s) && s.on.includes('tap') && !st.busy ? btn('do', _('再来一个'), `data-k="${esc(s.id)}"`, s.show === 'quiz' && !peek && o[1] ? '' : 'big') : ''}${btn('go', _('本领'), 'data-k="skills"')}`;
}
const shut = () => {  closeFile(); $('panel').hidden = true; document.body.classList.remove('sheet-up'); if (open && back0) { glide(back0); back0 = null; } open = ''; }, again = () => { if (open && !$('panel').hidden) panel(open, true); };
function use(k) { if (k === 'light') return flip(); if (k === 'gate') return goRoom(2); if (k === 'door' && here === 2) return goRoom(1); if (isOut() && k === 'cat') return open === 'out' ? 0 : panel('out'); if (k === 'yarn') return pet('play'); if (k === 'bowl') return pet('feed'); if (k === 'cat') { if (bring && !open) return bring === 'wait' ? giveNews() : 0; const s = unseen()[0]; if (s && !open) { act1 = s.id; peek = false; panel('skill'); return sawSkill(s.id); } if (S.out && !S.out.seen && !open) return panel('find'); return pet('pat'); } if (k === 'sofa') { document.body.classList.add('rest'); shut(); menu(false); lookAt('sofa'); snd.purr(4); return say(_('坐一会儿吧，东西我看着。点一下就回来。'), 4000); } if (k) panel(k); }
function flip() { night = !night; ui(); if (calm) { n = +night; mood(); } api.setRoom({ light: night === hourNight() ? 'auto' : night ? 'night' : 'day' }); say(night ? _('灯点上了。') : _('早。'), 2500); }

/* 翻页：旧的一页绕着书脊翻过去，新的一页在下面 */
function flipTo(d) { const old = $('leaf'); if (!old || list) return; const n = BOOKS[book].e.length, i = (+old.dataset.n + d + n) % n, ghost = old.cloneNode(true); page = i; snd.page(); panel('shelf', true); $('panel').scrollTop = 0; const leaf = $('leaf'); if (calm || !leaf) return; ghost.removeAttribute('id'); ghost.setAttribute('aria-hidden', true); ghost.className = 'leaf ghost ' + (d > 0 ? 'over' : 'from'); if (d < 0) { const c = leaf.cloneNode(true); c.removeAttribute('id'); c.setAttribute('aria-hidden', true); c.className = 'leaf ghost from'; leaf.parentNode.append(c); const keep = leaf.innerHTML; leaf.innerHTML = ghost.innerHTML; setTimeout(() => { if (leaf.isConnected) leaf.innerHTML = keep; c.remove(); }, 460); } else { leaf.parentNode.append(ghost); setTimeout(() => ghost.remove(), 460); } }
let swipe = null; $('panel').addEventListener('pointerdown', e => { swipe = open === 'shelf' && !list && e.target.closest('.book') && !e.target.closest('button') ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null; });
$('panel').addEventListener('pointerup', e => { if (!swipe || e.pointerId !== swipe.id) return; const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y; swipe = null; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4 && !String(getSelection())) flipTo(dx < 0 ? 1 : -1); }); $('panel').addEventListener('pointercancel', () => { swipe = null; });
addEventListener('keydown', e => { if (open === 'shelf' && !/INPUT|SELECT/.test(e.target.tagName) && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) flipTo(e.key === 'ArrowRight' ? 1 : -1); });

/* ---------- 布置 ---------- */
let toolT = 0, arr = false, sel = null, held = null, mark = null, saveT = 0; const PAINT = ['', '#f3f0e6', '#ffe3b5', '#bfe0ae', '#9fcdf5', '#f7b3a6', '#c3a9ec', '#7fa893'], FLOORS = ['', '#f0e6d2', '#d9b184', '#a8703f', '#5e3a26', '#9aa0a6', '#8fb39a', '#7f9fc4']; let dyeFloor = false;
// 存布置一次只存一回，前一回没存完就等着；没存完时不拿后台的旧样子来盖
let kept = 0, saving = 0, queue1 = Promise.resolve(); const dirty = new Set(), keepLayout = (id = here) => { dirty.add(id); kept = performance.now() + 2500; clearTimeout(saveT); saveT = setTimeout(() => { saving++; queue1 = queue1.then(() => { const all = [...dirty].filter(id => id === 1 || S.homes?.[id]), ids = new Set(S.items.map(i => i.id)); dirty.clear(); return Promise.race([Promise.all(all.map(home => { const l = layoutOf(home); for (const k in l.photo) if (!ids.has(+k)) delete l.photo[k]; return tell(api.saveLayout({ layout: l, home })); })), pause(20000)]); }).finally(() => { saving--; kept = Math.max(kept, performance.now() + 500); }); }, 500); }, arranging = () => arr || !!sel || saving > 0 || performance.now() < kept;
const isFloor = d => pieceOf(d.piece)?.list.find(q => q.id === d.piece.split('/')[1]).on === 'floor', decorOn = id => L().decor.some(d => d.on === 'd' + id);
const surface = o => { while (o) { if (o.userData.decor) return 'd' + o.userData.decor; if (o.userData.furn) return o.userData.furn; if (o.userData.on) return o.userData.on; o = o.parent; } return ''; };
function movable(o) { while (o) { const u = o.userData; if (u.decor) return { t: 'decor', o, d: L().decor.find(d => d.id === u.decor) }; if (u.hit === 'wall' && u.id) return { t: 'photo', o, id: u.id }; if (u.hit === 'board' && u.id) return { t: 'fix', o: fixed.board, k: 'board' }; if (u.hit === 'box' && u.id) return { t: 'furn', o: furn.desk, k: 'desk' }; if (u.fix) return { t: 'fix', o, k: u.fix }; if (u.furn) return { t: 'furn', o, k: u.furn }; o = o.parent; } return null; }
const aim = (x, y) => { ray.setFromCamera(new T3.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam); return ray; };
let slip = 0, stay = false; // 连着点“转一下”时工具条不动，手指底下就一直是同一个按钮
function pickUp(m) { sel = m; stay = false; document.body.classList.toggle('lift', !!m && !arr); toolT = m && !arr ? performance.now() + 7000 : 0; mark?.removeFromParent(); mark = null; $('tool').hidden = !m; if (!m) return; mark = new T3.Box3Helper(new T3.Box3(), new T3.Color(K.css[night ? 'night' : 'day'][3])); mark.update = () => { mark.box.copy(bounds(sel.o)).expandByScalar(.04); }; scene.add(mark); $('tool').innerHTML = (m.t === 'photo' || m.t === 'fix' || m.d?.wall ? '' : btn('turn', _('转一下'))) + (m.t === 'photo' || m.t === 'furn' ? btn('back', m.t === 'photo' && here === 2 ? _('挂回{0}', esc(homeName(1))) : _('放回原处')) : '') + (m.t === 'decor' && !m.d.wall && !isFloor(m.d) ? btn('hop', _('换个台面')) : '') + (m.t === 'furn' ? btn('tint', _('换颜色')) : '') + btn('away', m.t === 'photo' ? _('收起照片墙') : _('收起来')); }
function toolAt() { if (stay) return; const b = mark.box, c = b.getCenter(new T3.Vector3()); const [x, y] = scr(c.x, b.max.y, c.z), e = $('tool'); if (!e.querySelector('.tones')) return pin(e, x, y, 1); const low = scr(c.x, b.min.y, c.z)[1] + 26, h = e.offsetHeight, end = (arr ? $('tray').getBoundingClientRect().top : H) - 8; pin(e, x, (y - h - 12 > 80 ? y - h - 12 : Math.min(low, end - h)) + h / 2); }
function grab(e) { aim(e.clientX, e.clientY); for (const h of ray.intersectObjects([decorG, things, world, ...(away('toys') ? [] : [toys])], true)) { if (h.object.isSprite || h.object.material?.type === 'MeshBasicMaterial') continue; const m = movable(h.object); if (!m) return false; pickUp(m); const [x, y] = scr(...m.o.position.toArray()); held = { dx: e.clientX - x, dy: e.clientY - y }; try { cv.setPointerCapture(e.pointerId); } catch {} return true; } return false; }
function onWall(r) { const v = new T3.Vector3(), q = []; for (const [w, n, c] of [['x', new T3.Vector3(1, 0, 0), 3.93], ['z', new T3.Vector3(0, 0, 1), 3.43]]) if (r.ray.intersectPlane(new T3.Plane(n, c), v)) { const u = w === 'x' ? v.z : v.x, lo = w === 'x' ? -3 : -3.4, hi = 4.98, cu = Math.min(hi, Math.max(lo, u)), cy = Math.min(4.05, Math.max(.7, v.y)); q.push([Math.abs(cu - u) + Math.abs(cy - v.y), [w, cu, cy]]); } q.sort((a, b) => a[0] - b[0]); return q[0]?.[1]; }
const inside = k => { const b = bounds(furn[k]), f = furnAt(k), n = [f[0] + Math.max(0, -3.97 - b.min.x) - Math.max(0, b.max.x - 5.5), f[1] + Math.max(0, -3.47 - b.min.z) - Math.max(0, b.max.z - 5.5), f[2]]; L().furn[k] = n; setFurn(); };
// 落地的摆件也不伸到墙外面去
const tuck = (o, d) => { if (d.wall || d.on || !isFloor(d)) return; const b = bounds(o); d.x += Math.max(0, -3.97 - b.min.x) - Math.max(0, b.max.x - 5.5); d.z += Math.max(0, -3.47 - b.min.z) - Math.max(0, b.max.z - 5.5); setDecor(o, d); };
// 落地的家具每次转 90 度，总和墙平行；小摆件每次转 45 度，停在整档上
const EIGHTH = Math.PI / 4, nextTurn = (t, by) => { const n = Math.round(Math.PI * 2 / by); return (Math.floor(t / by + .01) + 1) % n * by; };
// 拖到左边或里面的墙跟前，正面自动朝屋里。只在刚靠过去的时候转，之后自己转成别的方向也留着。桌子本来就朝右
const FRONT = { shelf: 0, sofa: 0, cabinet: 0, desk: 1 }, facing = t => ((Math.round(t / (Math.PI / 2)) % 4) + 4) % 4, nearWalls = o => { const b = bounds(o); return [b.min.z < -3.17 && 0, b.min.x < -3.67 && 1].filter(w => w !== false); };
function faceIn(o, t, f) { const now = nearWalls(o), was = held.walls || now; held.walls = now; const came = now.filter(w => !was.includes(w)), dir = (facing(t) + f) % 4; return !came.length || now.includes(dir) ? t : (came[0] - f + 4) % 4 * Math.PI / 2; }
function drag(e) {
  if (held.at && !held.m && Math.hypot(e.clientX - held.at[0], e.clientY - held.at[1]) < 6) return; toolT = arr ? 0 : performance.now() + 7000;
  const r = aim(e.clientX - held.dx, e.clientY - held.dy), v = new T3.Vector3(), m = sel; held.m = 1; stay = false; if (!held.walls && (m.t === 'furn' || m.t === 'decor')) held.walls = nearWalls(m.o); if (m.t !== 'fix') document.body.classList.add('drag');
  if (m.t === 'furn') { if (!r.ray.intersectPlane(new T3.Plane(new T3.Vector3(0, 1, 0), 0), v)) return; L().furn[m.k] = [v.x, v.z, furnAt(m.k)[2]]; setFurn(); if (m.k in FRONT) { const f = furnAt(m.k); L().furn[m.k] = [f[0], f[1], faceIn(m.o, f[2], FRONT[m.k])]; setFurn(); } inside(m.k); follow(); }
  if (m.t === 'fix') return; if (m.t === 'photo') { const q = onWall(r); if (q) { L().photo[m.id] = q; follow(); } }
  if (m.t === 'decor') { const d = m.d; if (d.wall) { const q = onWall(r); if (q) { d.wall = q[0]; d.y = q[2]; d.x = d.z = 0; d[q[0] === 'x' ? 'z' : 'x'] = q[1]; } } else settle(d, r); setDecor(m.o, d); if (!d.wall && !d.on && isFloor(d)) { d.turn = faceIn(m.o, d.turn, 0); setDecor(m.o, d); } tuck(m.o, d); if (decorOn(d.id)) follow(); }
}
function settle(d, r) { // 落在哪个台面上，就记住那件家具，家具挪动时一起走
  const floor = isFloor(d), n = new T3.Vector3();
  if (!floor) for (const h of r.intersectObjects([world, ...decorG.children.filter(o => { const q = L().decor.find(x => x.id === o.userData.decor); return q !== d && !q.wall && !q.on && !decorOn(d.id) && isFloor(q); })], true)) { if (h.object.isSprite || h.object.material.type === 'MeshBasicMaterial') continue; n.copy(h.face.normal).transformDirection(h.object.matrixWorld); if (n.y < .85) continue; const p = [Math.min(5.3, Math.max(-3.8, h.point.x)), h.point.y, Math.min(5.3, Math.max(-3.35, h.point.z))]; if (p[1] > 4) continue; d.on = surface(h.object); [d.x, d.y, d.z] = unxf(d.on, p); if (d.y < .1 && !d.on) d.y = .01; return; }
  const v = new T3.Vector3(); if (r.ray.intersectPlane(new T3.Plane(new T3.Vector3(0, 1, 0), 0), v)) { const e = floor ? .5 : .2; d.on = ''; d.x = Math.min(5.5 - e, Math.max(-3.97 + e, v.x)); d.y = .01; d.z = Math.min(5.5 - e, Math.max(-3.47 + e, v.z)); }
}
function follow() { const m = spots(); for (const o of things.children) { const s = m.get(o.userData.id); if (s) { o.position.set(...s.p); o.rotation.set(...s.r); } } for (const o of decorG.children) setDecor(o, L().decor.find(d => d.id === o.userData.decor)); }
/* 平时长按也能搬：按住不动就拿起来，拖到哪里放在哪里；不用先进布置 */
function lift1(e) {
  // 小摆设比手指小：正中间没按到它，就看看旁边一圈
  const small = [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12], [0, 22]].map(([a, b]) => ({ clientX: e.clientX + a, clientY: e.clientY + b })).find(q => { const h = aim(q.clientX, q.clientY).ray && ray.intersectObjects([decorG, things, world], true).find(x => !x.object.isSprite && x.object.material?.type !== 'MeshBasicMaterial'); return h && movable(h.object)?.t === 'decor'; });
  if (small ? !grab({ ...small, pointerId: e.pointerId }) : !grab(e)) return false; if (small) { held.dx += e.clientX - small.clientX; held.dy += e.clientY - small.clientY; } held.at = [e.clientX, e.clientY]; tap = null; clearTimeout(tapT); document.body.classList.remove('names'); navigator.vibrate?.(12); const o = sel.o, s = o.scale.x; if (!calm && s === 1) pops.push({ o, t: .12, d: .3 });
  say(_(sel.t === 'fix' ? '它固定在墙上，搬不动，可以先收起来。' : '拿起来了，拖到喜欢的地方再松手。'), 4000); return true;
}
function letGo() { document.body.classList.remove('drag'); const m = held.m; held = null; if (m) { findBlocks(); keepLayout(); } }
function arrange(on) {
  arr = on; menu(false); if (!on) requestAnimationFrame(() => frame()); document.body.classList.toggle('arr', on); shut(); pickUp(null); $('tray').hidden = !on; if (!on) { layThings(); findBlocks(); say(_('摆好了，真像你的房间。'), 3000); return; }
  thumbs(); $('tray').innerHTML = `<div class="row" id="row"></div><div class="end">${btn('coatof', dyeFloor ? _('地板') : _('墙'), `aria-label="${_('换墙还是换地板的颜色')}"`)}<span class="paint" role="group" aria-label="${dyeFloor ? _('地板的颜色') : _('墙的颜色')}">${(dyeFloor ? FLOORS : PAINT).map(c => `<button data-a="paint" data-k="${c}" aria-label="${c ? dyeFloor ? c : _('墙色 {0}', c) : dyeFloor ? _('原来的颜色') : _('原来的墙色')}" aria-pressed="${(dyeFloor ? tintOf('floor') : L().paint) === c}" style="background:${c || 'linear-gradient(135deg,var(--card) 46%,var(--hot) 46% 54%,var(--card) 54%)'}"></button>`).join('')}</span>${btn('reset', _('全部还原'))}${btn('ok', _('摆好了'), '', 'big')}</div>`;
  shelfRow(); frame(); say(_('都能拖，也都能收起来：点一下，再点“收起来”。'), 6000);
}
function snap(all, px = 160, pet, back) { // 用同一支画笔拍小照片：[名字, 东西, 是不是挂墙的]
  const s = new T3.Scene(), c = new T3.PerspectiveCamera(24, 1, .1, 60), k = new T3.DirectionalLight('#fff4e0', 2.4), size = R.getSize(new T3.Vector2()), pr = R.getPixelRatio(), out = {}; k.position.set(3, 5, 4); s.add(new T3.HemisphereLight('#fff', '#c9b8a6', 2.2), k); R.setPixelRatio(1); R.setSize(px, px, false);
  for (const [id, o0, wall] of all) { const o = o0.clone(); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.traverse(x => { if (x.isSprite || x.isPointLight || !pet && x.material?.type === 'MeshBasicMaterial') x.visible = false; }); s.add(o); const b = bounds(o), m = b.getCenter(new T3.Vector3()), r = b.getSize(new T3.Vector3()).length(), a = wall ? 0 : pet ? .35 : .6, far = back || (pet ? 2.1 : 2.5); c.position.set(m.x + Math.sin(a) * r * far, m.y + r * (pet ? .3 : .8), m.z + Math.cos(a) * r * far); c.lookAt(m); R.render(s, c); out[id] = cv.toDataURL('image/png'); s.remove(o); }
  R.setPixelRatio(pr); R.setSize(size.x, size.y, false); R.render(scene, cam); return out;
}
const thumbs = () => { for (const p of packs) if (p.open && !p.thumb) p.thumb = snap(p.open.list.map(q => [q.id, p.open.make(q.id), q.on === 'wall'])); };
function putPiece(piece) { const d = placePiece(piece); if (d) pickUp({ t: 'decor', o: decorG.children.find(c => c.userData.decor === d.id), d }); }
/* 每样东西有件数。摆满以后按钮上写“已摆出”，再点就带你去看，不再多出一件；有几件就一件一件轮着看 */
const outOf = piece => L().decor.filter(d => d.piece === piece), onlyOne = piece => { const [pk, id] = piece.split('/'); return mostOf(piece, packs.find(p => p.id === pk)?.open?.list.find(q => q.id === id)?.on) === 1; }, fullOf = piece => { const [pk, id] = piece.split('/'), p = packs.find(p => p.id === pk); return outOf(piece).length >= (p?.pet ? 1 : mostOf(piece, p?.open?.list.find(q => q.id === id)?.on)); };
const tally = () => $('row').querySelectorAll('[data-a=put]').forEach(b => { const n = outOf(b.dataset.k).length, full = fullOf(b.dataset.k); b.classList.toggle('full', full); b.querySelector('small').textContent = full ? _('已摆出') : n ? _('已摆 {0} 件', n) : nextDoor(b.dataset.k) ? _('在{0}', homeName(3 - here)) : ''; });
let seen1 = 0;
function showPiece(piece) {
  const all = outOf(piece).map(d => ({ d, o: decorG.children.find(c => c.userData.decor === d.id) })), out = all.filter(x => x.o); if (!all.length) return; if (!out.length) return say(_('它在收起来的家具上，把家具搬出来就能看到。'), 5000);
  const { d, o } = out[seen1++ % out.length], at = bounds(o).getCenter(new T3.Vector3()); lookTo(at, Math.max(still * 1.6, V.z)); if (arr) pickUp({ t: 'decor', o, d }); pops.push({ o, t: 0, d: .4 }); say(_('在这里，已经摆出来了。'), 3000);
}
function placePiece(piece) {
  if (fullOf(piece)) return void showPiece(piece); const D = L().decor; if (D.length >= MOST.all) return void say(_('摆得够满了，先收起来几件吧。')); const [pk, id] = piece.split('/'), on = packs.find(p => p.id === pk).open.list.find(q => q.id === id).on, d = { id: Math.max(0, ...D.map(x => x.id)) + 1, piece, on: '', x: 0, y: .01, z: 0, turn: on === 'wall' || on === 'floor' ? 0 : EIGHTH };
  if (on === 'wall') Object.assign(d, { wall: 'x', y: 1.6, z: -.8 }); else { let q = null; for (let i = 0; i < 80 && !q; i++) { const a = i * 2.4, r = .25 * Math.sqrt(i), x = 1.6 + Math.cos(a) * r, z = 3.2 + Math.sin(a) * r; if (freeAt(x, z)) q = [x, z]; } [d.x, d.z] = q || [1.6, 3.2]; }
  const from = nextDoor(piece); D.push(d); if (from) fetchOver(from, d); layDecor(); collect(); mood(); const o = decorG.children.find(c => c.userData.decor === d.id); tuck(o, d); findBlocks(); pops.push({ o, t: 0, d: .4 }); keepLayout(); if (from) setTimeout(() => say(_('从{0}搬过来了。', homeName(3 - here)), 4000)); return d;
}
const STORE = { desk: '桌子收起来了，待办还在，点菜单里的待办就能看到。', shelf: '书架收起来了，书还在，点菜单照样能读。', wall: '照片都收好了，一张没少，点菜单照样能看。', board: '便签都收好了，一张没少，点菜单照样能看。' };
const settled = () => { pickUp(null); setFurn(); layThings(); findBlocks(); keepLayout(); if (arr) shelfRow(); };
const PLAIN = { sofa: '沙发', desk: '桌子', lamp: '落地灯', plant: '盆栽', rug: '地毯', cabinet: '存储柜', table: '小桌', ledge: '墙上搁板', toys: '宠物的玩具' }, nameOf = k => k === 'board' && here === 2 ? _('工作板') : PLAIN[k] ? _(PLAIN[k]) : nameOfPart(k);
/* 兑换：自成一段，和声音没有关系，不放行也不影响别的。只有用户自己输入了码，才请后台去取；取回来就拿在手上。同一间房用同一个码再取一次不会多扣，所以没回应时可以放心重来 */
const shopOpen = () => !!PRODUCT.shop && PRODUCT.selling && !DEMO, pause = ms => new Promise(r => setTimeout(r, ms));
let taking = 0;
async function take(code) {
  let last = { ok: false, why: 'net' }; const ask = () => api.redeem({ code }).catch(() => last).then(r => { if (r.ok || r.why !== 'net') return r; throw r; });
  const one = ask(), two = Promise.race([one.catch(() => pause(1500)), pause(12000)]).then(r => r?.why !== undefined ? r : ask());
  return Promise.race([Promise.any([one, two]).catch(() => last), pause(45000).then(() => last)]);
}
/* 兑换有没有被关掉：地址是空的，是装的时候关的；地址或程序被改过，是另一回事。两种都告诉用户怎么请 Muse 恢复，码不会用掉 */
let closed1 = '';
async function codeEntry(put = '') {
  let at = PRODUCT.shop; try { at = (await api.listKits({})).shop; } catch (e) { console.error(e); } closed1 = !at || !PRODUCT.shop ? 'off' : at !== PRODUCT.shop ? 'changed' : ''; if (closed1) return noCodes(); shut(); if (!arr) arrange(true); redeemRow(put);
}
const noCodes = () => { if (arr) { arrange(false); $('say').hidden = true; } panel('nocode'); };
const tampered = async () => { await askOrigin(); return origin?.state === 'changed' && origin.files.some(f => /server\/src\/(actions|privileged)\.ts$/.test(f)); };
/* 免费商店：只给链接，用户点了才在浏览器里打开；空间里打不开新页面时可以复制网址 */
const storePage = () => { const u = `${PRODUCT.store}/${{ en: 'en', hant: 'zh-tw' }[LANG] || 'zh-cn'}/`; return `<h2>${_('免费商店')}</h2><p>${_('风格、家具、宠物和书，全部免费。')}</p><ol class="steps"><li>${_('在商店挑一件，拿到兑换码，复制。')}</li><li>${_('回到这里，贴进菜单上方“想到什么，丢进来”的框，再点“兑换”。')}</li></ol><p><a class="act big" href="${u}" target="_blank" rel="noopener">${_('打开商店')}</a></p><p class="say"><q>${u}</q>${btn('copy', _('复制'))}</p><p><small>${_('打不开的话，复制网址，贴到浏览器里。')}</small></p>`; };
const noCodePage = () => `<h2>${_('兑换码')}</h2>` + (closed1 === 'off' ? told('安装时兑换被关掉了，所以现在还不能用码。码没有用掉，房间里的东西也都在。想打开，就把这句话发给你的 Muse：', '打开我小房间的兑换：照它说明书里的办法打开，再构建一次。房间里的东西都不要动。') : told('这间房的程序被改过，兑换用不了。码没有用掉，房间里的东西也都在。想恢复，就把这句话发给你的 Muse：', '用最新的安装包把我的小房间原地更新一次，并打开兑换。房间里的东西都不要动。')) + `<p><small>${_('弄好以后重新打开房间，再输入兑换码。')}</small></p>` + btn('keep-name', _('知道了'), '', 'big');
function redeemRow(put = '') {
  $('row').innerHTML = `<form id="redeem"><input id="code" aria-label="${_('兑换码')}" placeholder="${_('兑换码 SJ-XXXX-XXXX-XXXX')}" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40"><button class="act big">${_('兑换')}</button>${btn('row', _('返回'), 'type="button"')}<p id="told" role="status">${_('码在哪间房用，东西就留在哪间房。')}</p></form>`; $('row').scrollLeft = 0; api.listKits({}).catch(() => {}); if (!put) return $('code').focus();
  $('code').value = cleanCode(put) || put; $('told').textContent = cleanCode(put) ? _('这是一个兑换码。点“兑换”，就把码和房间编号送到 {0}，取回你的东西。', new URL(PRODUCT.shop).host) : _('这个码好像抄错了，再对一遍。');
}
async function redeem(form) {
  const c = cleanCode($('code').value), go = form.querySelector('.big'), note = t => { if (form.isConnected) $('told').textContent = t; else say(t, 7000); };
  if (!c) { note(_('这个码好像抄错了，再对一遍。')); return $('code').focus(); } if (taking) return; taking = 1; go.disabled = true; go.textContent = _('正在取…'); note(_('一般几秒钟就好。')); const slow = setTimeout(() => note(_('这次有点慢，正在再试一次。')), 12000);
  const r = await take(c); clearTimeout(slow); if (!r.ok) taking = 0; go.disabled = !!r.ok; if (!r.ok) go.textContent = _('兑换');
  if (!r.ok && (r.why === 'off' || r.why === 'net' && await tampered())) { closed1 = r.why === 'off' ? 'off' : 'changed'; return noCodes(); }
  if (!r.ok) return note(WHY[r.why] ? _(WHY[r.why]) : r.why === 'net' ? _('兑换服务器没有回应。过一会儿用同一个码再试，不会多扣。') : _('没有取到，稍后再试。'));
  if (r.type === 'pass') { taking = 0; await readMade(); hearts(5); if (arr) arrange(false); panel('make'); return say(_('上传打开了。每件做好的东西下面多了“上传到商店”，点了才会寄。'), 8000); }
  const had = !!typeHere(r.id); await takeIn(r.id); if (talents.some(x => x.id === r.id)) await keepSkill(r.id, { gone: 0 }); taking = 0; ui(); hearts(5);
  if (arr) { arrange(false); $('say').hidden = true; } await showPrize(r.id, r.name, had);
}
/* 领到东西的窗口：是什么、长什么样，马上用上，或者以后在哪里找。换风格、换宠物都能一键换回 */
const typeHere = id => (Object.entries({ pieces: packs, book: novels, skill: talents, room: kits, pet: zoo, odd }).find(([t, l]) => l.some(x => x.id === id && !x.pet)) || [''])[0];
const takeIn = async id => { await newKits(); await openPacks(); await openZoo(id); layDecor(); readBooks();  await readSkills(); };
const PRIZE = {
  room: ['房间风格', '现在换上', '以后点右下角的小房子，再点现在的风格名，随时能换。'], pieces: ['家具和摆件', '摆进房间', '以后点右下角的小房子，再点“布置”，它就在那一排里。'], book: ['书', '翻开看看', '它已经放在书架上，随时能翻。'], 
  pet: ['宠物', '换它来', '名字和亲密度都留着。以后在宠物那一页点“换一只宠物”，随时能换。'], skill: ['本领', '打开看看', '以后点宠物的名字，再点“本领”。要用 Muse 额度的，打开以后才会用。'], odd: ['新东西', '', '更新房间以后才能用。'] };
let prize = null;
async function roomPic(id) { const o = await kit(id), g = new T3.Group(), P = o.parts, f = new T3.Mesh(new T3.PlaneGeometry(9.5, 9), new T3.MeshStandardMaterial({ map: o.floor, roughness: .7 })); f.rotation.x = -Math.PI / 2; f.position.set(.75, .004, 1); g.add(f); for (const k of ['room', 'ledge', 'shelf', 'sofa', 'desk', 'lamp', 'plant', 'rug', 'cabinet', 'table']) if (P[k]) g.add(P[k].clone()); await inked(g); return snap([['a', g]], 420, false, 1.75).a; }
// 图案是慢慢读进来的，没读完就拍会是黑的
async function inked(o) { const t = new Set(); o.traverse(x => [x.material].flat().forEach(m => m?.map && t.add(m.map))); for (let i = 0; i < 50 && [...t].some(x => !x.image); i++) await pause(80); }
async function showPrize(id, name, had) {
  const type = typeHere(id), p = packs.find(x => x.id === id && x.open), z = { id, type, had, name, pic: '', step: '' };
  try {
    if (type === 'room') { z.pic = await roomPic(id); if (id === styleId) z.step = 'on'; } if (p) { const q = p.open.list[0]; const o = p.open.make(q.id); await inked(o); z.pic = snap([['a', o, q.on === 'wall']], 420).a; if (p.open.list.some(q => outOf(p.id + '/' + q.id).length)) z.step = 'out'; }
    if (type === 'pet') { z.pic = petFaces()[id]; if (id === kindOf()) z.step = 'on'; }
  } catch (e) { console.error(e); }
  const k = kits.find(x => x.id === id) || novels.find(x => x.id === id) || talents.find(x => x.id === id) || p || {}; z.name = type === 'pet' && PETS[id] ? tx(PETS[id].name) : type === 'book' && BOOKS[id] ? nameIn(BOOKS[id]) : type === 'skill' && ability(id) ? nameIn(ability(id)) : nameIn(p?.open?.list.length === 1 ? p.open.list[0] : k.name ? k : { name }); prize = z; ui(); panel('prize');
}
function prizePage() {
  const z = prize; if (!z) return ''; const [kind, go, where] = PRIZE[z.type] || PRIZE.odd, pic = z.pic ? `<img class="prize" alt="${esc(z.name)}" src="${z.pic}">` : `<p class="prize">${icon(ICONS[z.type === 'skill' ? 'cat' : 'shelf'], 72)}</p>`;
  if (z.step === 'done') return `<h2>${_('换好了')}</h2><p>${z.type === 'pet' ? _('名字和亲密度都没变。不喜欢的话，可以换回来。') : _('你的东西一样没少。不喜欢的话，可以换回来。')}</p>${btn('prize', _('就这样'), 'data-k="keep"', 'big')}${btn('prize', _('换回“{0}”', esc(z.wasName)), 'data-k="back"')}`;
  const act = z.step === 'on' ? '' : z.step === 'out' ? _('看看它在哪里') : go && _(go);
  return `<h2>${z.had ? _('你已经有了') : _('领到了')}</h2>${pic}<p><strong>${esc(z.name)}</strong><small>${_(kind)}</small></p>${z.step === 'on' ? `<p>${_('现在用的就是它。')}</p>` : ''}${act ? btn('prize', act, 'data-k="use"', 'big') : ''}${btn('prize', act ? _('以后再说') : _('知道了'), 'data-k="keep"', act ? '' : 'big')}<p><small>${_(where)}</small></p>`;
}
async function wearStyle(k) { if (flying) return false; pops = []; await furnishRoom(k); if (styleId !== k) return false; setStyle(k); styled = Date.now(); return true; }
async function wearPet(k) { if (k === kindOf()) return true; styled = Date.now(); await changePet(k); if (kindOf() !== k) return false; tell(api.setRoom({ kind: k })); snd.meow(); cat.joy = 1.6; hearts(5); return true; }
let styled = 0, stuck1 = ''; // 打不开的那一套，不必一再去试
async function prizeClick(k) {
  const z = prize; if (!z) return shut(); if (k === 'keep') return shut();
  if (z.type === 'room' || z.type === 'pet') { const room = z.type === 'room', to = k === 'back' ? z.was : z.id, was = room ? styleId : kindOf(), wasName = room ? styleName(was) : tx(me().name); if (!await (room ? wearStyle(to) : wearPet(to))) return; if (k === 'back') { shut(); return say(_('换回来了，你的东西一样没少。')); } Object.assign(z, { step: 'done', was, wasName }); return panel('prize', true); }
  if (z.type === 'book') { list = false; book = z.id; page = null; return panel('shelf'); } if (z.type === 'skill') return panel('skills'); 
  const all = packs.find(x => x.id === z.id).open.list.map(q => z.id + '/' + q.id); shut(); if (z.step === 'out') return showPiece(all.find(x => outOf(x).length)); let d; for (const x of all) { const r = placePiece(x); if (!r) break; d = r; } if (!d) return;
  const at = bounds(decorG.children.find(c => c.userData.decor === d.id)).getCenter(new T3.Vector3()); lookTo(at, Math.max(still * 1.6, V.z)); sparks(at); say(_('放好了。按住它就能挪地方。'), 5000);
}

/* 储物间排在最前面，后面是可以摆进来的小东西和家具 */
function shelfRow() {
  const off = L().off || [], shots = off.length ? snap(off.filter(k => furn[k] || fixed[k] || k === 'toys').map(k => [k, furn[k] || fixed[k] || toys, k === 'board' || k === 'ledge'])) : {};
  $('row').innerHTML = `<button class="code" data-a="mine"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19ZM14 7l3 3M19 14v5M16.500 16.500h5"/></svg>${_('自己做')}</button>` + (shopOpen() ? `<button class="code" data-a="redeem"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M4 10h16v10H4ZM3 6.5h18V10H3ZM12 6.5V20M12 6.500C8 6.500 7 2.500 9.500 2.500S12 6.500 12 6.500 12 2.500 14.500 2.500 16 6.500 12 6.500"/></svg>${_('兑换')}</button>` : '') + (off.length ? `<b>${_('储物间')}</b>` + off.map(k => `<button class="kept" data-a="bring" data-k="${k}">${shots[k] ? `<img alt="" src="${shots[k]}">` : '<i></i>'}${esc(nameOf(k))}</button>`).join('') + `<b>${_('添一件')}</b>` : '') + packs.filter(p => p.open).flatMap(p => p.open.list.filter(q => p.id === 'finds' ? S.out?.have.includes(q.id) : p.id !== 'love' && !p.pet || GIFTS.some(g => giftPiece(g) === p.id + '/' + q.id && (S.pet.got || []).includes(g.at))).map(q => `<button data-a="put" data-k="${esc(p.id)}/${esc(q.id)}"><img alt="" src="${p.thumb[q.id]}">${esc(nameIn(q))}<small></small></button>`)).join(''); tally(); $('row').scrollLeft = 0;
}
function arrClick(e) {
  const b = e.target.closest('button'); if (!b) return; const { a, k } = b.dataset, l = L(), m = sel;
  if (a === 'put') putPiece(k); if (a === 'redeem') return codeEntry(); if (a === 'row') return shelfRow(); if (a === 'bring') { l.off = (l.off || []).filter(x => x !== k); settled(); const o = furn[k] || fixed[k]; if (o) pops.push({ o, t: 0, d: .45, y: 1 }); if (furn[k]) pickUp({ t: 'furn', o, k }); } if (a === 'ok') arrange(false); if (a === 'mine') { arrange(false); tab = 'thing'; return panel('make'); } if (a === 'coatof') { dyeFloor = !dyeFloor; return arrange(true); } if (a === 'paint') { if (dyeFloor) setTint('floor', k); else { l.paint = k; walls(); keepLayout(); } $('tray').querySelectorAll('[data-a=paint]').forEach(x => x.setAttribute('aria-pressed', x.dataset.k === k)); }
  if (a === 'reset') { if (b.dataset.sure) { Object.assign(l, { furn: {}, photo: {}, decor: STARTER.map(d => ({ ...d })), paint: '', tint: {}, view: 0, off: [], ...(here === 2 ? FRESH() : {}) }); pickUp(null); setFurn(); layThings(); walls(); tints(); windowView(); findBlocks(); keepLayout(); arrange(true); } else { b.dataset.sure = 1; b.textContent = _('再点一次，全部还原'); } }
  if (!m) return; if (a === 'turn') { if (m.t === 'furn') { const f = furnAt(m.k); l.furn[m.k] = [f[0], f[1], (f[2] + Math.PI / 2) % (Math.PI * 2)]; setFurn(); inside(m.k); follow(); } else if (m.d.wall) return; else { m.d.turn = nextTurn(m.d.turn, isFloor(m.d) ? Math.PI / 2 : EIGHTH); setDecor(m.o, m.d); tuck(m.o, m.d); follow(); } stay = true; if (!arr) toolT = performance.now() + 7000; findBlocks(); keepLayout(); }
  if (a === 'back') { stay = false; if (m.t === 'furn') { delete l.furn[m.k]; setFurn(); follow(); } else { delete l.photo[m.id]; if (here === 2) { settled(); return say(_('挂到{0}了。', homeName(1)), 2600); } follow(); } findBlocks(); keepLayout(); }
  if (a === 'hop') hop(m); if (a === 'tint') { $('tool').innerHTML = `<div class="tones">${btn('tone', _('原来的颜色'), 'data-k=""')}${TONES.map(c => `<button data-a="tone" data-k="${c}" aria-label="${c}" aria-pressed="${tintOf(m.k) === c}" style="background:${c}"></button>`).join('')}</div>`; if (!arr) toolT = performance.now() + 20000; mark.update(); toolAt(); return; } if (a === 'tone') { setTint(m.k, k); $('tool').querySelectorAll('[data-a=tone]').forEach(x => x.setAttribute('aria-pressed', x.dataset.k === k)); if (!arr) toolT = performance.now() + 20000; return; }
  if (a === 'away') {
    if (m.t === 'decor') { for (const d of l.decor) if (d.on === 'd' + m.d.id) { [d.x, , d.z] = xf(d.on, [d.x, d.y, d.z]); d.y = .01; d.turn += m.d.turn; d.on = ''; } l.decor = l.decor.filter(d => d !== m.d); say(_(arr ? '收起来了，点下面那一排里的它就能再摆出来。' : '收起来了，点菜单里的“布置”，再点它就能摆出来。'), 6000); }
    else { const k = m.t === 'photo' ? 'wall' : m.k; l.off = [...(l.off || []).filter(x => x !== k), k]; say(_(STORE[k] || (arr ? '收进储物间了，点下面的储物间就能拿回来。' : '收进储物间了，点菜单里的“布置”就能拿回来。')), 6000); }
    settled();
  }
}

/* ---------- 自己做：用户说想要什么，由用户自己的 Muse 写成一张零件单，房间照着搭出来。单子里只有数字和颜色，没有程序 ---------- */
let made = { things: [], kind: 'thing', busy: 0, ask: '', of: '', trouble: '' }, tab = 'thing', dip = '', edit = '', madePics = {}, undo2 = null, coatBusy = false;
const TONES = ['#fbf7ee', '#f3e3c3', '#ffd98a', '#f2b33d', '#ee8b3a', '#e2574c', '#f29c9c', '#f7c6cf', '#b48ad6', '#7d6fc0', '#4f7fc4', '#8fc3ea', '#5fb0a8', '#a9cf9a', '#5b9460', '#c99a66', '#8a5a3a', '#a7a9ac', '#5c6068', '#262a30'];
const oneMade = id => made.things.find(t => t.id === id), hues = t => { const n = new Map(); for (const p of t.parts) n.set(p.color, (n.get(p.color) || 0) + p.size[0] * p.size[1] + p.size[1] * p.size[2]); return [...n].sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 8); };
const shapeGeo = ({ shape, size: [a, b, c], round }) => {
  if (shape === 'box' || shape === 'round') return boxGeo(a, b, c, shape === 'round' ? Math.min(a, b, c) / 2 : round || Math.min(.03, Math.min(a, b, c) / 3)).clone(); if (shape === 'stick') return new T3.CylinderGeometry(a, c, b, 28); if (shape === 'cone') return new T3.ConeGeometry(.5, b, 28).scale(a, 1, c);
  if (shape === 'ring') { const R = Math.max(.01, a / 2 - b / 2); return new T3.TorusGeometry(R, b / 2, 12, 36).rotateX(Math.PI / 2).scale(1, 1, c / a); } return shape === 'dome' ? new T3.SphereGeometry(.5, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(a, b * 2, c) : new T3.SphereGeometry(.5, 28, 20).scale(a, b, c);
};
/* 同一种颜色的零件并成一块再画，零件再多手机也不吃力 */
function buildMade(t) {
  const by = new Map(), g = new T3.Group(), M = new T3.Matrix4(), Q = new T3.Quaternion(), E = new T3.Euler(); let bright = null;
  for (const p of t.parts) { const k = p.color + (p.glow || '') + (p.shape === 'dome' ? 'd' : ''), geo = shapeGeo(p), r = (p.tilt || [0, 0, 0]).map(a => a * Math.PI / 180); geo.applyMatrix4(M.compose(V3(p.at), Q.setFromEuler(E.set(...r)), V3([1, 1, 1]))); if (!by.has(k)) by.set(k, { p, l: [] }); by.get(k).l.push(geo); if (p.glow >= .25 && (!bright || p.glow > bright.glow)) bright = p; }
  for (const { p, l } of by.values()) {
    const n = l.reduce((s, x) => s + x.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), idx = []; let at = 0; for (const x of l) { pos.set(x.attributes.position.array, at * 3); nor.set(x.attributes.normal.array, at * 3); for (const i of x.index.array) idx.push(i + at); at += x.attributes.position.count; x.dispose(); }
    const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T3.BufferAttribute(nor, 3)); geo.setIndex(idx); const m = mat(p.color, p.shape === 'dome' ? { side: T3.DoubleSide } : {}); if (p.glow) { m.emissive.set(p.color); m.userData.lamp = p.glow * 1.1; } g.add(el(geo, m));
  }
  if (bright) { const l = new T3.PointLight(bright.color, 0, 5, 1.6); l.position.set(bright.at[0], bright.at[1] + (t.on === 'wall' ? 0 : .15), bright.at[2] + (t.on === 'wall' ? .5 : 0)); l.userData.power = 5 * bright.glow; g.add(l); } return g;
}
/* 做好的东西和别的摆件走同一条路：排在布置那一排里，能拖、能转、能收 */
const partsOf = t => t.on === 'pet' ? Object.values(t.work.bones).flatMap(b => b.parts) : t.parts, sortOf = t => t.on === 'pet' || t.on === 'style' ? t.on : 'thing';
const madeSig = t => t.work ? t.at + JSON.stringify(t.work) : t.at + t.name + t.parts.map(p => p.color).join('') + t.parts.length + (t.was.length ? t.parts[0].size.join() : '');
function takeMade(m) {
  const was = new Map(made.things.map(t => [t.id, madeSig(t)])); made = m; let p = packs.find(x => x.id === 'made'); if (!p) packs.push(p = { id: 'made', name: '自己做的', type: 'pieces' }); p.open = { list: made.things.filter(t => !t.work).map(t => ({ id: t.id, name: t.name, on: t.on })), make: id => buildMade(oneMade(id)) };
  const fresh = made.things.filter(t => was.get(t.id) !== madeSig(t)).map(t => t.id); for (const id of fresh) delete madePics[id]; p.thumb = null; const pet0 = JSON.stringify(PETS['made-' + String(S.room.kind).slice(5)]?.sig || ''), style0 = styleId?.startsWith('made-') && (fresh.includes(styleId.slice(5)) || !oneMade(styleId.slice(5)));
  for (const k of Object.keys(PETS)) if (k.startsWith('made-') && !oneMade(k.slice(5))) delete PETS[k]; for (let i = kits.length; i--;) if (kits[i].work && !oneMade(kits[i].id.slice(5))) kits.splice(i, 1);
  for (const t of made.things.filter(t => t.work && fresh.includes(t.id))) { const id = 'made-' + t.id; try { if (t.on === 'pet') { PETS[id] = openPet(packPet(t.work), id); PETS[id].sig = madeSig(t); PETS[id].voice = kinOf(t).voice; if (faces) delete faces[id]; } else { opened.delete(id); const w = t.work, k = { id, name: t.name, names: namesOf(w), type: 'room', work: w }, i = kits.findIndex(k => k.id === id); if (i < 0) kits.push(k); else kits[i] = k; CHIPS[id] = [w.wall || w.colors.day.back, w.trim || w.colors.day.panel, w.colors.day.button]; } } catch (e) { console.error(e); } }
  if (cat.kind !== kindOf() || pet0 !== JSON.stringify(PETS['made-' + String(S.room.kind).slice(5)]?.sig || '')) { cat.kind = ''; bePet(kindOf()); dress(); petToy(); snd.pet(petCall(kindOf())); stir(1500); } if (K && style0) furnishRoom(styleNow()).catch(e => console.error(e));
  for (const o of decorG.children.slice()) { const [k, id] = o.userData.piece.split('/'); if (k === 'made' && (fresh.includes(id) || !oneMade(id))) o.removeFromParent(); }
  if (K) { layDecor(); findBlocks(); if (arr) { thumbs(); shelfRow(); } stir(); }
}
const readMade = async () => { try { takeMade(await api.readMade({})); if (made.busy) wake(); } catch (e) { console.error(e); } };
const huesOf = t => hues({ parts: partsOf(t) }), picMade = t => t.on === 'pet' ? petFaces()['made-' + t.id] : t.on === 'style' ? madePics[t.id] || (madePics[t.id] = BLANK, roomPic('made-' + t.id).then(p => { madePics[t.id] = p; if (open === 'make') again(); }).catch(e => console.error(e)), BLANK) : madePics[t.id] ||= snap([['a', buildMade(t), t.on === 'wall']], 360).a, toneRow = (what, now) => `<div class="tones" role="group" aria-label="${_('换颜色')}">${TONES.map(c => `<button data-a="${what}" data-k="${c}" aria-label="${c}" aria-pressed="${c === now}" style="background:${c}"></button>`).join('')}</div>`;
const dots = l => `<div class="dots">${l.map(([k, c, name]) => `<button data-a="dip" data-k="${esc(k)}" aria-expanded="${dip === k}"${name ? '' : ` aria-label="${_('换颜色')}"`}><i style="background:${esc(c)}"></i>${name || ''}</button>`).join('')}</div>`;
const IDEAS = ['猫掌形状的小凳子', '蘑菇小夜灯', '挂在墙上的小木船'], TROUBLE = { late: '等太久了，这次没有做成。再试一次，或换个说法。', start: 'Muse 没有接到这件事，等一下再试。', cannot: '这个做不出来，换个说法试试。', full: '自己做的已经有 40 件，先丢掉几件。' };
const SAY = { thing: ['想要什么？说出样子和颜色，你的 Muse 会做出来，放进房间。', '比如 猫掌形状的小凳子，奶白色'], pet: ['想要一只什么样的新宠物？你的 Muse 会做出来，名字和亲密度都留着。', '比如 圆滚滚的小企鹅，戴红围巾'], style: ['想要什么感觉的房间？墙、地板、沙发会一起换，你摆的东西不动。', '比如 海边的小木屋，蓝白色'] }, BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const demoNote = () => DEMO ? `<p class="sheet"><strong>${_('这里是试玩版，没有接 Muse')}</strong><br>${_('不管说什么，都只会给出同一件样品。想真的做，要在 Muse 里的房间做。')}</p>` : '';
function makePage() {
  if (share && oneMade(share)) return sharePage(oneMade(share)); share = '';
  const bar = `<h2>${_('自己做')}</h2><div class="tabs">${[['thing', _('家具和摆件')], ['pet', _('宠物')], ['style', _('风格')]].map(([k, t]) => btn('mtab', t, `data-k="${k}" aria-pressed="${tab === k}"`)).join('')}</div>`; const say1 = SAY[tab];
  if (tab === 'pet' && draft) return draftPage(); const t0 = edit && oneMade(edit), wait1 = made.busy ? `<p class="sheet making"><strong>${esc(DEMO ? _('正在拿样品…') : _('正在做：{0}', made.ask))}</strong><br>${DEMO ? _('这里是试玩版，没有接 Muse') : _('你的 Muse 正在画图纸，要一两分钟。可以先去做别的，做好了告诉你。')}</p>` : '', bad = !made.busy && made.trouble && (made.kind || 'thing') === tab ? `<p class="sheet">${_(TROUBLE[made.trouble] || TROUBLE.late)}</p>` : '';
  const ask = made.busy ? '' : `<form id="make">${t0 ? `<p>${esc(_('“{0}”哪里要改？', t0.name))}</p>` : `<p>${_(say1[0])}</p>`}<textarea id="idea" rows="2" maxlength="300" aria-label="${_('想要的样子')}" placeholder="${t0 ? _('比如 腿短一点，换成木头色') : _(say1[1])}">${bad && !t0 ? esc(made.ask) : ''}</textarea><button class="act big">${t0 ? _('照这样改') : DEMO ? _('看看样品') : _('做做看')}</button>${t0 ? btn('medit', _('先不改'), 'type="button"') : ''}</form>${t0 || tab !== 'thing' || made.things.length ? '' : `<p class="ideas">${IDEAS.map(x => btn('idea', _(x), `data-k="${_(x)}"`)).join('')}</p>`}`;
  const rows = made.things.slice().sort((a, b) => b.fresh - a.fresh || b.at - a.at).filter(t => sortOf(t) === tab && (!t0 || t === t0)), card = t => { const H = t.on === 'style' ? [] : huesOf(t), at = dip.startsWith(t.id + ':') ? H[+dip.split(':')[1]] : '', worn = t.on === 'pet' ? kindOf() === 'made-' + t.id : t.on === 'style' && styleId === 'made-' + t.id, out = t.work ? worn : outOf('made/' + t.id).length; return `<li class="made"><img alt="" src="${picMade(t)}"><strong>${esc(t.name)}</strong>${t.fresh ? `<small>${DEMO ? _('这是样品，不是照你说的做的') : _('新做好的')}</small>` : ''}${dots(H.map((c, i) => [t.id + ':' + i, c]))}${at ? toneRow('mtone', at) : ''}${t.fresh && !t0 ? btn('mput', t.on === 'pet' || t.on === 'style' ? _('保存并换上') : _('保存并摆进房间'), `data-k="${t.id}"`, 'big') + btn('mkeep', _('保存'), `data-k="${t.id}"`) : btn('mput', t.on === 'pet' ? worn ? _('正住在这里') : _('换它来') : t.on === 'style' ? worn ? _('正在用') : _('换上') : out ? _('看看它在哪里') : _('摆进房间'), `data-k="${t.id}"${worn ? ' disabled' : ''}`, out ? '' : 'big')}${t.on === 'pet' && !t0 ? btn('dip', esc(_('名字和叫声：{0}', _(VOICES[kinOf(t).voice]))), `data-k="kin:${t.id}" aria-expanded="${dip === 'kin:' + t.id}"`) : ''}${made.busy || t0 ? '' : btn('medit', _('改一改'), `data-k="${t.id}"`)}${t.was.length || t.old ? btn('mback', _('换回改之前'), `data-k="${t.id}"`) : ''}${t0 || !shopOpen1() && !t.up?.id ? '' : btn('sgo', t.up?.id ? _('商店：{0}', _(UPS[t.up.state] || '等我们看')) : _('上传到商店'), `data-k="${t.id}"`)}${t0 ? '' : btn('mgone', _('丢掉'), `data-k="${t.id}"`)}${t.on === 'pet' && dip === 'kin:' + t.id ? kinRow(t) : ''}</li>`; };
  const new1 = t0 || made.busy ? [] : rows.filter(t => t.fresh), old1 = rows.filter(t => !new1.includes(t));
  const undo1 = undo2?.homes1 || undo2?.coat1 ? `<p class="sheet">${esc(_('“{0}”丢掉了。', undo2.name))}${btn('mundo', _('放回来'))}</p>` : '', foot = `<p class="sheet">${_('用的是你自己 Muse 的额度，每做一件用一次。换颜色不用额度。做出来的东西只留在你的房间里。')}</p>`; if (tab === 'pet' && !t0) return zooPage(bar, new1, card, undo1 + wait1 + bad, demoNote() + ask) + (zooAt ? '' : foot);
  return bar + (new1.length ? `<ul>${new1.map(card).join('')}</ul>` : '') + demoNote() + wait1 + bad + ask + undo1 + (old1.length ? (t0 ? '' : `<h3>${_('做好的')}</h3>`) + `<ul>${old1.map(card).join('')}</ul>` : '') + foot;
}
/* ---------- 上传到商店：只有用户点了才寄，寄的只有这一件 ---------- */
let share = '', shareOpen = false, shareBusy = false, shareBad = ''; const UPS = { own: '不公开', wait: '等我们看', open: '在商店里', no: '没有通过', off: '已下架' }, SHAREBAD = { off: '这间房关掉了兑换，也就不能上传。', pass: '这间房还不能上传，或上传码已经停用。', net: '还没有传到。可能是 Muse 在等你同意，去 Muse 里看一眼，再点一次。', full: '今天收到的作品太多了，明天再来。', work: '这一件有地方不合规格，改一改再上传。', unknown: '商店里已经没有这一件了。' };
function sharePage(t) {
  const u = t.up, bad = shareBad ? `<p class="sheet" role="alert">${_(SHAREBAD[shareBad] || SHAREBAD.net)}</p>` : '', off = shareBusy ? 'disabled' : '', head = `<h2>${_('上传到商店')}</h2><div class="made pet1"><img alt="" src="${picMade(t)}"><strong>${esc(t.name)}</strong></div>`, back = btn('sback', _('返回')), code = c => `<p class="upcode">${esc(c)}</p>`;
  if (!u?.id) return head + (DEMO ? `<p class="sheet">${_('这里是试玩版，点了也不会真的上传。')}</p>` : '') + bad + `<form id="upload"><div class="tabs wrap" role="group" aria-label="${_('给谁用')}">${[[0, _('不公开')], [1, _('公开')]].map(([k, n]) => btn('sopen', n, `type="button" data-k="${k}" aria-pressed="${+shareOpen === k}"`)).join('')}</div><p>${shareOpen ? _('我们先看一遍，通过以后放进商店，谁都能免费拿去用。') : _('别人看不到。你会拿到一个兑换码，能在一间房里用一次，比如你的另一间房，或送给一个朋友。')}</p><input id="by" maxlength="24" autocomplete="off" aria-label="${_('署名，可以不填')}" placeholder="${_('署名，可以不填')}" value="${esc(u?.by || '')}"><label class="check"><input type="checkbox" id="myown"> ${_('这是我自己做的，没有照抄别人的东西。')}</label><button class="act big" ${off}>${shareBusy ? _('正在上传…') : u ? _('再试一次') : _('上传')}</button>${back}</form><p class="sheet">${_('寄出的只有这一件的图纸、名字、你写的署名、公开还是不公开，和证明这间房能上传的一串字，送到 {0}。不带照片、便签、待办和房间编号，商店也不在作品上记是哪间房传的。', PRODUCT.shop.replace('https://', '') || _('商店'))}</p><p class="sheet">${_('作品还是你的。上传就是允许我们存它、检查它、送到兑换它的房间；选了公开，也允许我们免费展示和分发。不能有别人的商标、卡通角色和真人的样子。随时能在这里从商店删掉，备份里的 30 天内消失。')}</p>`;
  const s = u.state, says = { own: _('别人看不到。'), wait: _('我们看过以后，它就会出现在商店里。'), open: _('谁都能免费拿。把这个码给朋友也行：'), no: u.say ? _('原因：{0}', u.say) : '', off: u.say ? _('原因：{0}', u.say) : '' }[s] || '';
  return head + bad + `<p><strong>${_(UPS[s] || '等我们看')}</strong>${says ? '<br>' + esc(says) : ''}</p>${s === 'open' && u.shop ? code(u.shop) : ''}${u.code ? `<p>${_('给你自己的兑换码，能在一间房里用一次：')}</p>${code(u.code)}` : ''}${t.at > u.at ? `<p class="sheet">${_('上传以后你又改过。商店里的还是上传时的样子；想换成新的，先从商店删掉，再上传一次。')}</p>` : ''}${s === 'own' && shopOpen1() ? btn('sdo', _('改成公开'), `data-k="open" ${off}`) : ''}${['wait', 'open'].includes(s) ? btn('sdo', _('不再公开'), `data-k="close" ${off}`) : ''}${btn('sdo', _('从商店删掉'), `data-k="gone" ${off}`)}${back}<p class="sheet">${_('删掉以后，没用过的兑换码就不能用了。已经放进别人房间里的收不回来。')}</p>`;
}
async function shareDo(act, more = {}) { if (shareBusy) return; const id = share, was = $('by')?.value; shareBusy = true; shareBad = ''; if (act !== 'see') again(); let r = null; try { r = await api.shareMade({ id, act, ...more }); } catch (e) { console.error(e); } shareBusy = false; if (r) takeMade(r); shareBad = r ? r.why : 'net'; if (act === 'see' && shareBad === 'net') shareBad = ''; if (open === 'make' && share === id) { again(); if (was && $('by')) $('by').value = was; } if (act === 'send' && r && !r.why) { cat.joy = 1.6; hearts(5); say(shareOpen ? _('传到了。我们看过以后就放进商店。') : _('传到了，兑换码在这里。'), 6000); } }
async function askMade(words) { const of = edit, r = await tell(api.makeThing({ ask: words, of, kind: tab })); if (!r) return; edit = ''; if ($('idea')) $('idea').value = ''; takeMade(r); again(); if (made.busy) wake(); }
async function changeMade(x) { const r = await tell(api.editMade(x)); if (r) { takeMade(r); again(); } return r; }
/* 在后台做好了：告诉用户，点开就看得到 */
function madeNews(was) { const got = made.things.filter(t => t.fresh && !was.has(t.id + t.at)); if (got.length) { tab = sortOf(got[0]); if (open !== 'make') say(DEMO ? _('这是样品，不是照你说的做的') : _('“{0}”做好了，来看看。', got[0].name), 7000); if (!open && !arr && $('hello').hidden) panel('make'); else if (open === 'make') again(); } else if (open === 'make') again(); }
/* ---------- 换颜色：沙发、书架这些原来的家具，还有地板。只记颜色，换风格也留着 ---------- */
let floorM = null; const dyes = new Map(), tintOf = k => L().tint?.[k] || '';
const lightOf = m => { if (m.userData.mean) return m.userData.mean; let r = m.color.r * .2126 + m.color.g * .7152 + m.color.b * .0722; if (m.map) { if (!m.map.image?.width) return r; const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(m.map.image, 0, 0, 8, 8); const d = g.getImageData(0, 0, 8, 8).data; let s = 0; for (let i = 0; i < 256; i += 4) s += (d[i] / 255) ** 2.2 * .2126 + (d[i + 1] / 255) ** 2.2 * .7152 + (d[i + 2] / 255) ** 2.2 * .0722; r *= s / 64; } return m.userData.mean = Math.max(.02, r); };
/* 换掉颜色，留下木纹和深浅 */
function dyed(m, hex) {
  const key = m.uuid + hex; if (dyes.has(key)) return dyes.get(key); const c = m.clone(), ref = lightOf(m); c.onBeforeCompile = s => { s.uniforms.dyeC = { value: new T3.Color(hex) }; s.uniforms.dyeL = { value: ref }; s.fragmentShader = 'uniform vec3 dyeC;uniform float dyeL;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat dyeK = dot(diffuseColor.rgb, vec3(.2126,.7152,.0722)) / dyeL; diffuseColor.rgb = min(vec3(1.), dyeC * clamp(.4 + .6 * dyeK, .3, 1.5));'); }; c.customProgramCacheKey = () => 'dye'; if (m.map && !m.map.image?.width) return c; dyes.set(key, c); return c;
}
/* 一件家具里，占地方最大的那种材料，和跟它同色的，一起换；把手、垫子这些点缀留着 */
function dyeMain(list, hex) {
  const l = [], area = new Map(); for (const o of list) o.traverse(x => { if (!x.isMesh || x.isSprite || x.material.type === 'MeshBasicMaterial' || x.userData.slot) return; x.material = x.userData.own ||= x.material; const b = (x.geometry.boundingBox || (x.geometry.computeBoundingBox(), x.geometry.boundingBox)).getSize(new T3.Vector3()).multiply(x.scale), s = b.x * b.y + b.y * b.z + b.x * b.z; l.push(x); if (!x.material.transparent) area.set(x.material, (area.get(x.material) || 0) + s); });
  if (!hex || !area.size) return; const main = [...area].sort((a, b) => b[1] - a[1])[0][0], near = m => m === main || !m.map === !main.map && m.map === main.map && Math.hypot(m.color.r - main.color.r, m.color.g - main.color.g, m.color.b - main.color.b) < .12; for (const x of l) if (near(x.userData.own)) x.material = dyed(x.userData.own, hex);
}
function tints() {
  if (!K) return; for (const k of Object.keys(PIV)) if (K.parts[k]) dyeMain([K.parts[k]], tintOf(k));
  if (floorM) { const m = floorM.userData.own ||= floorM.material; floorM.material = tintOf('floor') ? dyed(m, tintOf('floor')) : m; } collect(); mood(); stir();
}
function setTint(k, hex) { const l = L(); l.tint = { ...l.tint }; if (hex) l.tint[k] = hex; else delete l.tint[k]; tints(); keepLayout(); }
/* ---------- 我的宠物：自带的小猫小狗换毛色、花纹；也能照着照片来 ---------- */
const C5 = (fur, pale, mark, eyes, look) => ({ fur, pale, mark, eyes, look });
const COATS = { cat: [['橘猫', null], ['黑猫', C5('#33302f', '#45413f', '#262322', '#d9b23c', 'plain')], ['白猫', C5('#fbf8f2', '#ffffff', '#efe6da', '#5b93c9', 'plain')], ['蓝灰', C5('#8a97a6', '#a3afbc', '#74818f', '#c98a2b', 'plain')], ['三花', C5('#fbf6ec', '#ffffff', '#df8a3f', '#3a2a1c', 'patches')], ['奶牛', C5('#fbf9f5', '#ffffff', '#2d2a2a', '#3a4a2c', 'patches')], ['暹罗', C5('#eadcc6', '#f4eadb', '#5a4234', '#3f7fc4', 'mask')], ['狸花', C5('#a58a68', '#e9dcc6', '#4f3d2c', '#6d8f3a', 'stripes')]],
  dog: [['奶油', null], ['黑色', C5('#2f2c2b', '#4a4441', '#232120', '#3a2417', 'plain')], ['巧克力', C5('#7a4a30', '#a97752', '#5c3522', '#2b1b15', 'plain')], ['白色', C5('#fbf7ef', '#ffffff', '#e9ddc9', '#2b1b15', 'plain')], ['柴犬', C5('#d98a45', '#fff4e2', '#bb6d30', '#2b1b15', 'plain')], ['黑白', C5('#2f2d30', '#fbf9f5', '#232124', '#3a2417', 'socks')], ['斑点', C5('#fbf9f5', '#ffffff', '#33302f', '#2b1b15', 'patches')]] };
const COATLOOKS = { plain: '素色', stripes: '条纹', mask: '深色脸', patches: '花斑', socks: '白袜子' }, sameCoat = (a, b) => !a && !b || !!a && !!b && ['fur', 'pale', 'mark', 'eyes', 'look'].every(k => a[k] === b[k]);
/* ---------- 宠物两层选：先选动物，再选是哪一只。自带的那只一直在，新做的都是多一只，不替换谁 ---------- */
let zooAt = '', one = '', draft = null; const calls = {}, coatPics = new Map();
const callOf = v => v === 'cat' ? CAT_SOUND : v === 'dog' ? DOG_SOUND : calls[v] ||= { call: v }, kinOf = t => animalOf(t.work, t.ask), kindKin = k => animalOf({ name: Object.values(PETS[k]?.name || {}).join(' '), animal: PETS[k]?.animal, voice: PETS[k]?.voice }), petCall = k => PETS[k].sound || callOf(PETS[k].voice || kindKin(k).voice);
const kinName = q => q.key === 'cat' ? _('小猫') : q.key === 'dog' ? _('小狗') : q.animal ? tx(q.animal) : _('其他动物'), savedCoats = k => (S.coats?.saved || []).filter(c => c.kind === k), unsaved = k => { const c = S.coats?.[k]; return !!c && !savedCoats(k).some(x => sameCoat(x.coat, c)); }, coatName = (k, c) => { const p = COATS[k].find(x => sameCoat(x[1], c)); return p ? _(p[0]) : _('我的{0}', _(PETS[k].name)); };
/* 借用房间里那只的身体，拍一张这个毛色的照片 */
function coatPic(kind, coat) {
  const key = kind + JSON.stringify(coat); if (coatPics.has(key)) return coatPics.get(key); const was = cat.kind, keep = [cat.w, cat.z, cat.joy, cat.eat, cat.wT, cat.zT, cat.trick]; Object.assign(cat, { w: 0, z: 0, wT: 0, zT: 0, joy: 0, eat: 0 }); let pic;
  coatTry = coat || COAT0[kind]; cat.kind = ''; try { bePet(kind); pose(1, 0); pic = snap([['a', cat.g]], 320, true).a; } finally { coatTry = null; cat.kind = ''; bePet(was); dress(); [cat.w, cat.z, cat.joy, cat.eat, cat.wT, cat.zT, cat.trick] = keep; pose(1, 0); } if (coatPics.size > 60) coatPics.clear(); coatPics.set(key, pic); return pic;
}
/* 全部宠物，按动物分好 */
function zooList() {
  const by = new Map(), now = kindOf(), put = (q, e) => { if (!by.has(q.key)) by.set(q.key, { key: q.key, name: kinName(q), list: [] }); by.get(q.key).list.push(e); };
  for (const k of ['cat', 'dog']) { const on = c => now === k && sameCoat(S.coats?.[k] || null, c); for (const c of [{ id: '', coat: null, name: _(COATS[k][0][0]) }, ...savedCoats(k)]) put({ key: k }, { key: 'c:' + k + ':' + c.id, kind: k, id: c.id, coat: c.coat, name: c.name, worn: on(c.coat), get pic() { return coatPic(k, c.coat); } }); }
  for (const k of Object.keys(PETS)) if (!COATS[k] && !k.startsWith('made-')) put(kindKin(k), { key: 'k:' + k, kind: k, name: tx(PETS[k].name), worn: now === k, get pic() { return petFaces()[k]; } });
  for (const t of made.things) if (t.on === 'pet' && PETS['made-' + t.id]) put(kinOf(t), { key: 'm:' + t.id, kind: 'made-' + t.id, t, name: t.name, worn: now === 'made-' + t.id, get pic() { return petFaces()['made-' + t.id]; } });
  return [...by.values()].sort((a, b) => (a.key === 'other') - (b.key === 'other'));
}
const oneTile = (a, k, pic, name, more, on) => `<button type="button" data-a="${a}" data-k="${esc(k)}" aria-pressed="${on}">${pic ? `<img alt="" src="${pic}">` : `<i class="plus" aria-hidden="true">+</i>`}${esc(name)}<small>${more}</small></button>`;
const kinRow = t => { const q = kinOf(t); return `<div class="kin"><p><small>${_('点一个就能听到，也就换成它。')}</small></p><div class="tabs wrap">${Object.entries(VOICES).map(([v, n]) => btn('voice', _(n), `data-k="${t.id}:${v}" aria-pressed="${q.voice === v}"`)).join('')}</div><form id="kin" data-k="${t.id}"><label for="kname">${_('它叫什么')}</label><input id="kname" maxlength="24" autocomplete="off" value="${esc(t.name)}"><label for="kkind">${_('它是什么动物')}</label><input id="kkind" maxlength="8" autocomplete="off" value="${q.animal ? esc(kinName(q)) : ''}" placeholder="${_('比如 大象')}"><button class="act">${_('存下')}</button></form></div>`; };
function zooPage(bar, new1, card, more, form) {
  const all = zooList(), g = all.find(x => x.key === zooAt);
  if (!g) { zooAt = ''; return bar + (new1.length ? `<ul>${new1.map(card).join('')}</ul>` : '') + more + `<div class="pets">${all.map(x => { const e = x.list.find(e => e.worn) || x.list[0]; return oneTile('zoo', x.key, e.pic, x.name, e.worn ? _('有 {0} 只，正住在这里', x.list.length) : _('有 {0} 只', x.list.length), !!e.worn); }).join('')}</div><h3>${_('做一只新的')}</h3>` + form + btn('cphoto', coatBusy ? _('正在看照片…') : _('照着我家猫狗的照片做'), coatBusy ? 'disabled' : '') + `<p><small>${_('Muse 会看照片里的毛色和花纹。房间不会把照片存下来。')}</small></p>`; }
  const e = g.list.find(x => x.key === one) || g.list.find(x => x.worn) || g.list[0], wear = btn('wear', e.worn ? _('正住在这里') : _('换它来'), `data-k="${esc(e.key)}"${e.worn ? ' disabled' : ''}`, e.worn ? '' : 'big');
  const body = e.t ? `<ul>${card(e.t)}</ul>` : `<ul><li class="made"><img alt="" src="${e.pic}"><strong>${esc(e.name)}</strong>${e.coat === null ? `<small>${_('自带的，一直都在')}</small>` : ''}${wear}${e.coat ? btn('cedit', _('改一改'), `data-k="${esc(e.key)}"`) + btn('cgone', _('丢掉'), `data-k="${esc(e.key)}"`) : ''}</li></ul>`;
  return bar + btn('zoo', _('所有动物'), 'data-k=""', 'backto') + `<h3>${esc(g.name)}</h3>` + more + body + `<div class="pets">${g.list.map(x => oneTile('one', x.key, x.pic, x.name, x.worn ? _('正住在这里') : '', x === e)).join('')}${made.busy && !COATS[g.key] ? '' : oneTile('newone', g.key, '', _('再做一只'), '', false)}</div>`;
}
/* 小猫小狗：先在这里调，存了才算数。房间里那只不会跟着变 */
function draftPage() {
  const { kind: k, coat, id, name } = draft, c = coat || COAT0[k], names1 = { fur: _('毛'), pale: _('肚皮和爪子'), mark: _('花纹'), eyes: _('眼睛') }, at = dip.startsWith('coat:') ? dip.slice(5) : '', off = coatBusy ? 'disabled' : '';
  return `<h2>${id ? _('改一改') : k === 'dog' ? _('再做一只小狗') : _('再做一只小猫')}</h2><div class="made pet1 stay"><img alt="" src="${coatPic(k, coat)}"></div><label for="dname">${_('给这一只起个名字，可以不填')}</label><input id="dname" maxlength="16" autocomplete="off" value="${esc(name)}" placeholder="${esc(coatName(k, coat))}">${btn('csave', _('保存并换上'), `data-k="wear" ${off}`, 'big')}${btn('csave', _('保存'), `data-k="" ${off}`)}${btn('cdrop', _('不要了'))}<h3>${_('换毛色')}</h3>${btn('cphoto', coatBusy ? _('正在看照片…') : _('照着我家猫狗的照片做'), off)}<div class="tabs wrap">${COATS[k].map(([n, x], i) => btn('coat', _(n), `data-k="${i}" aria-pressed="${sameCoat(coat, x)}"`)).join('')}</div><h3>${_('自己调')}</h3>${dots(Object.keys(names1).map(x => ['coat:' + x, c[x], names1[x]]))}${at ? toneRow('ctone', c[at]) : ''}<div class="tabs wrap">${Object.entries(COATLOOKS).map(([x, n]) => btn('clook', _(n), `data-k="${x}" aria-pressed="${c.look === x}"`)).join('')}</div><p class="sheet">${_('保存以后会多一只，原来的都还在。')}</p>`;
}
const newCoat = k => { if (faces) delete faces[k]; if (cat.kind === k) { cat.kind = ''; bePet(k); dress(); pose(1, 0); stir(1500); } };
async function keepCoat(x) { const r = await tell(api.saveCoat(x)); if (!r) return ''; if (!r.ok) { say(_('小猫小狗已经存满了，先丢掉几只。'), 6000); return ''; } const l = savedCoats(x.kind).concat((S.coats?.saved || []).filter(c => c.kind !== x.kind)).filter(c => c.id !== r.id || x.coat), at = l.find(c => c.id === r.id), q = { id: r.id, kind: x.kind, name: x.name, coat: x.coat }; if (at) Object.assign(at, q); else if (x.coat) l.push(q); S.coats = { ...S.coats, saved: l }; return r.id; }
/* 以前换过颜色、还没有存成一只的，先替它存下来，才不会被换掉 */
let adopting = null; const adopt = () => adopting ||= (async () => { for (const k of ['cat', 'dog']) if (unsaved(k)) await keepCoat({ id: 'old-' + k, kind: k, name: coatName(k, S.coats[k]), coat: S.coats[k] }); })().finally(() => { adopting = null; });
async function setCoat(coat, kind) { if (!await tell(api.setCoat({ kind, coat }))) return false; S.coats = { ...S.coats }; if (coat) S.coats[kind] = coat; else delete S.coats[kind]; newCoat(kind); if (kindOf() !== kind) return wearPet(kind); snd.meow(); cat.joy = 1.6; hearts(5); return true; }
async function coatFrom(f) { if (!f || coatBusy) return; draftName(); const from = draft; coatBusy = true; again(); let r = { ok: false }; try { r = await api.readCoat({ photo: await whole(f) }); } catch (e) { console.error(e); } coatBusy = false; if (!r.ok) { again(); return say(_('没看清是猫还是狗，换一张亮一点的照片试试。'), 6000); } if (from && draft !== from) return again(); draft = { id: '', name: '', ...(from?.kind === r.kind ? from : {}), kind: r.kind, coat: r.coat }; tab = 'pet'; if (open === 'make') { again(); $('panel').scrollTop = 0; } else panel('make'); say(_('像不像？可以再调一调，满意了就保存。'), 6000); }
const draftName = () => { if (draft && $('dname')) draft.name = $('dname').value.trim(); };
async function openPets() { tab = 'pet'; zooAt = one = dip = edit = share = ''; undo2 = draft = null; await openZoo(); await adopt(); }
async function petClick(a, k) {
  if (a === 'zoo') { zooAt = k; one = dip = ''; if (k) undo2 = null; again(); $('panel').scrollTop = 0; return; } if (a === 'one') { one = k; dip = ''; again(); $('panel').scrollTop = 0; return; }
  if (a === 'newone') { if (COATS[k]) { draft = { id: '', kind: k, coat: COATS[k][1][1], name: '' }; dip = ''; again(); $('panel').scrollTop = 0; return; } const n = zooList().find(g => g.key === k)?.name || ''; zooAt = ''; again(); if ($('idea')) { $('idea').value = k === 'other' ? '' : n + (LANG === 'en' ? ', ' : '，'); $('idea').focus(); $('idea').scrollIntoView({ block: 'center' }); } return; }
  if (a === 'voice') { const [id, v] = k.split(':'); if (v !== 'none') snd.hear(callOf(v)).catch(e => console.error(e)); return changeMade({ id, voice: v }); }
  if (a === 'cdrop') { draft = null; dip = ''; return again(); }
  if (a === 'csave') { draftName(); const d = draft, had = d.id && savedCoats(d.kind).find(c => c.id === d.id), worn = had && sameCoat(S.coats?.[d.kind] || null, had.coat), coat = d.coat || COAT0[d.kind], id = await keepCoat({ id: d.id, kind: d.kind, name: d.name || coatName(d.kind, d.coat), coat }); if (!id) return; draft = null; dip = ''; zooAt = d.kind; one = 'c:' + d.kind + ':' + id; if (k === 'wear' || worn) await setCoat(coat, d.kind); again(); $('panel').scrollTop = 0; return say(k === 'wear' ? _('换好了，原来的都还在。') : _('存好了，和其他的放在一起。'), 5000); }
  const e = zooList().flatMap(g => g.list).find(x => x.key === k); if (a === 'cphoto') return $('petfile').click(); if (['coat', 'clook', 'ctone'].includes(a)) { draftName(); draft.coat = a === 'coat' ? COATS[draft.kind][+k][1] : { ...(draft.coat || COAT0[draft.kind]), [a === 'clook' ? 'look' : dip.slice(5)]: k }; return again(); } if (!e) return;
  if (a === 'wear') { if (e.coat === undefined) await wearPet(e.kind); else { await adopt(); await setCoat(e.coat, e.kind); } return again(); }
  if (a === 'cedit') { draft = { id: e.id, kind: e.kind, coat: e.coat, name: e.name }; dip = ''; again(); $('panel').scrollTop = 0; return; }
  if (a === 'cgone') { if (!await keepCoat({ id: e.id, kind: e.kind, name: e.name, coat: null })) return; undo2 = { coat1: { id: e.id, kind: e.kind, name: e.name, coat: e.coat }, name: e.name }; one = ''; if (sameCoat(S.coats?.[e.kind] || null, e.coat)) { if (e.worn) await setCoat(null, e.kind); else { await tell(api.setCoat({ kind: e.kind, coat: null })); delete S.coats[e.kind]; newCoat(e.kind); } } again(); }
}
/* 上传默认没有：输入过上传码的房间，服务器端的 share 才是 1 */
const shopOpen1 = () => !!PRODUCT.shop && !DEMO && !!made.share || !!window.SHARE;
async function makeClick(a, k) {
  if (['zoo', 'one', 'newone', 'voice', 'cdrop', 'csave', 'cphoto', 'coat', 'clook', 'ctone', 'wear', 'cedit', 'cgone'].includes(a)) return petClick(a, k);
  if (a === 'sgo') { share = k; shareOpen = !!oneMade(k)?.up?.open; shareBad = ''; again(); $('panel').scrollTop = 0; if (oneMade(k)?.up?.id) shareDo('see'); return; } if (a === 'sback') { share = shareBad = ''; return again(); } if (a === 'sopen') { shareOpen = k === '1'; const by = $('by').value, my = $('myown').checked; again(); $('by').value = by; $('myown').checked = my; return; } if (a === 'sdo') return shareDo(k);
  if (a === 'mtab') { tab = k; dip = edit = ''; undo2 = null; if (k === 'pet') await openPets(); return panel('make', true); } if (a === 'dip') { draftName(); dip = dip === k ? '' : k; return again(); } if (a === 'idea') { $('idea').value = k; return $('idea').focus(); }
  const t = oneMade(k); if (a === 'medit') { edit = k || ''; dip = ''; again(); $('panel').scrollTop = 0; return edit && $('idea')?.focus(); } if (a === 'mtone') { const [id, i] = dip.split(':'), x = oneMade(id), from = huesOf(x)[+i]; if (from !== k) await changeMade({ id, from, to: k }); const j = huesOf(oneMade(id)).indexOf(k); dip = j < 0 ? '' : id + ':' + j; return again(); }
  if (a === 'mback') return changeMade({ id: k, back: true }); if (a === 'mundo') { const u = undo2; if (u?.coat1) { undo2 = null; const id = await keepCoat(u.coat1); if (id) one = 'c:' + u.coat1.kind + ':' + id; return again(); } if (!u?.homes1) return; undo2 = null; for (const { h, out, kids } of u.homes1) { layoutOf(h).decor.push(...out); for (const [d, old] of kids) if (layoutOf(h).decor.includes(d)) Object.assign(d, old); } await changeMade({ id: u.id, gone: 0 }); for (const { h } of u.homes1) keepLayout(h); return; }
  if (a === 'mgone') {
    if (t.up?.id) { await makeClick('sgo', k); return say(_('商店里还有一份。先从商店删掉，再丢掉。'), 6000); }
    const homes1 = [1, 2].filter(h => h === 1 || S.homes?.[h]).map(h => {
      const l = layoutOf(h), out = l.decor.filter(d => d.piece === 'made/' + k), kids = []; if (!out.length) return null;
      for (const d of l.decor) { const o = out.find(o => d.on === 'd' + o.id); if (!o) continue; kids.push([d, { ...d }]); const c = Math.cos(o.turn), s = Math.sin(o.turn), { x, z } = d; Object.assign(d, { x: o.x + x * c + z * s, y: .01, z: o.z - x * s + z * c, turn: d.turn + o.turn, on: '' }); }
      l.decor = l.decor.filter(d => !out.includes(d)); keepLayout(h); return { h, out, kids };
    }).filter(Boolean);
    undo2 = { id: k, name: t.name, homes1 }; dip = ''; if (kindOf() === 'made-' + k) await wearPet('cat'); if (styleId === 'made-' + k) { await furnishRoom(t.work.base); await setStyle(t.work.base); } return changeMade({ id: k, gone: 1 });
  }
  if (a === 'mkeep') { await changeMade({ id: k, seen: true }); if (t.on === 'pet') { zooAt = kinOf(t).key; one = 'm:' + k; again(); $('panel').scrollTop = 0; } return say(t.on === 'thing' || !t.work ? _('存好了，在“做好的”里。以后布置房间时也找得到。') : _('存好了，和其他的放在一起。'), 6000); }
  if (a === 'mput') { api.editMade({ id: k, seen: true }).catch(() => {}); t.fresh = 0; if (t.on === 'pet') { await adopt(); await wearPet('made-' + k); zooAt = kinOf(t).key; one = 'm:' + k; again(); $('panel').scrollTop = 0; return; } if (t.on === 'style') { shut(); await furnishRoom('made-' + k); return setStyle('made-' + k); } shut(); if (outOf('made/' + k).length) return showPiece('made/' + k); const d = placePiece('made/' + k); if (!d) return; const at = bounds(decorG.children.find(c => c.userData.decor === d.id)).getCenter(new T3.Vector3()); lookTo(at, Math.max(still * 1.6, V.z)); sparks(at); say(_('放好了。按住它就能挪地方。'), 5000); }
}
/* ---------- 第一次开门：先选小猫还是小狗，再起名字 ---------- */
let faces = null;
// 给两只各拍一张坐着的照片；拍的时候借用房间里那一只的身体，拍完换回来
function petFaces() {
  faces ||= {}; const miss = Object.keys(PETS).filter(k => !faces[k]); if (!miss.length) return faces; const was = cat.kind, keep = [cat.w, cat.z, cat.joy, cat.eat, cat.wT, cat.zT, cat.trick]; Object.assign(cat, { w: 0, z: 0, wT: 0, zT: 0, joy: 0, eat: 0 });
  for (const k of miss) { bePet(k); pose(1, 0); Object.assign(faces, snap([[k, cat.g]], 320, true)); }
  bePet(was); [cat.w, cat.z, cat.joy, cat.eat, cat.wT, cat.zT, cat.trick] = keep; pose(1, 0); return faces;
}
/* 换成另一只：名字、亲密度、领过的礼物都不动 */
async function changePet(kind) { S.room.kind = kind; bePet(kindOf()); petToy(); snd.pet(petCall(kindOf())); if (styleId === 'nest') await furnishRoom('nest'); ui(); stir(1500); }
const petCards = () => { const f = petFaces(); return `<div class="pets" role="group" aria-label="${_('选宠物')}">${Object.keys(PETS).map(k => `<button type="button" data-pet="${esc(k)}"><img alt="" src="${f[k]}">${esc(tx(PETS[k].name))}</button>`).join('')}</div>`; };
// 第一次布置好以后问一次日历。选了就不再问；没选就关掉的，下次打开待办盒时再问
function askCal(then) {
  const H = $('hello'); H.innerHTML = `<form id="names"><h2>${_('接上手机日历？')}</h2><p>${_('要不要把手机日历接进来，和待办排在一起？只读，不会改你的日历，每次读会用一点 Muse 额度。')}</p><p><small>${_('内容只存在这间房里。以后随时能在待办盒里改。')}</small></p><button class="act big">${_('好')}</button><button type="button" class="act" data-a="no">${_('先不用')}</button></form>`; H.hidden = false;
  const done = async on => { H.hidden = true; calAsked(); then(); if (on) { const r = await tell(api.setCalendar({ on: 1, day: day() })); if (r) { cal = r; if (cal.busy) wake(); again(); } } };
  $('names').onsubmit = e => { e.preventDefault(); done(true); }; $('names').onclick = e => { if (e.target.closest('[data-a=no]')) done(false); };
}
// 刚装好、墙上还空着，日历之后问一次要不要挂第一张照片。选照片的画面取消了，这张卡还在；照片打不开就在卡上说，可以再选
// 刚装好的这几步走到哪里，记在这台设备上：选照片时手机可能把页面收掉，回来接着走。走完或跳过就清掉，不再自己出现
const STEP = 'shijian-first'; let onePic = null, skipCard = null; // skipCard：按 Esc 时怎么离开眼前这张卡
const whenFree = then => { if (open || arr || flying || !$('menu').hidden || !$('hello').hidden) return setTimeout(whenFree, 1500, then); then(); };
function askPhoto(hi, call) {
  const next = () => tour(call), later = () => { keep1(STEP, 'tour'); setTimeout(whenFree, 3500, next); }; if (at('wall').length || away('wall')) { hi(); return later(); } keep1(STEP, 'photo'); const H = $('hello'), pick = _('好，选一张照片'); let off = false, busy = false;
  H.innerHTML = `<form id="names"><h2>${_('挂上第一张照片？')}</h2><p>${esc(_('挑一张你喜欢的，{0}帮你挂到墙上。', petName()))}</p><p id="picbad" role="status"></p><button class="act big">${pick}</button><button type="button" class="act" data-a="no">${_('以后再说')}</button><p><small>${esc(_('以后想挂，点右下角的小房子，再点“{0}”。', nameOfPart('wall')))}</small></p></form>`; H.hidden = false;
  const b = H.querySelector('.big'), bad = $('picbad'), close = () => { off = H.hidden = true; skipCard = null; }, wait1 = on => { busy = b.disabled = on; b.textContent = on ? _('正在收照片…') : pick; };
  $('names').onsubmit = e => { e.preventDefault(); if (!busy) $('onefile').click(); }; $('names').onclick = e => { if (e.target.closest('[data-a=no]')) skipCard?.(); }; skipCard = () => { close(); hi(); if (!busy) later(); };
  onePic = async f => {
    if (busy || off) return; const fail = t => { wait1(false); if (!off) return bad.textContent = t; say(t); later(); }; wait1(true); bad.textContent = ''; let photo; try { photo = await whole(f); } catch (e) { console.error(e); return fail(_('这张照片打不开，换一张试试。')); }
    const ok = await drop({ photo }, { words: _('挂好了，就在这里。'), first: () => { keep1(STEP, 'tour'); if (!off) { close(); hi(); } }, then: p => showSpot(p, next) }); if (!ok) fail(_('刚才没有存上，再试一次。'));
  };
}
/* 镜头推近看一眼刚挂好的照片，两秒后直接接着带看：不退回全景，也不等宠物走回去。这时用户打开了别的，就等他关上 */
function showSpot(p, then) { lookTo(p, near() * 1.7, .34); setTimeout(whenFree, 2000, then); }
/* 带看的最后一处：把自带的另外两种风格换给他看，再换回来。只是给看，不存；中途离开也会换回原来那套。家具和东西的位置存在布局里，换风格不碰它 */
function showStyles(tell1) {
  const home = styleId, nap = ms => new Promise(r => setTimeout(r, ms)); let on = true; const wear = async k => { while (flying) await nap(300); if (styleId === k) return; pops = []; styled = Date.now(); await furnishRoom(k); };
  const run = (async () => { await nap(2600); for (const k of OWN.filter(k => k !== home).slice(0, 2)) { if (!on) return; await wear(k); if (!on) return; if (styleId === k) tell1(_('这是“{0}”。', styleName(k))); await nap(3200); } if (!on) return; await wear(home); tell1(_('换回来了，你的东西一样没少。')); })().catch(e => console.error(e));
  return async () => { on = false; await run; await wear(home); };
}
/* 带着看一圈：镜头走近，一处说一两句，只看不用动手。刚装好时接在第一张照片后面，以后从宠物的面板里再看 */
const TOUR = { files: () => _('你的 Muse 里有一块存文件的地方，就是这个柜子。照片、视频、文档都能放进来，随时打开看，也能下载。'), shelf: () => _('这里有{0}，每天翻好一页给你看。喜欢的可以收藏，看不懂的可以请 Muse 讲一讲。', shelf().slice(0, 4).map(titleOf).join(LANG === 'en' ? ', ' : '、')), board: () => _('想到什么，写一张便签贴在这里。也可以贴一个网址，Muse 会帮你看看里面写什么。'), box: () => _('要办的事放进这个盒子，可以写上日子。账单、请帖拍张照，Muse 会帮你把日期记下来。'), skin: () => _('同一间房可以换成别的样子，你的东西一样不少。想换的时候，点右下角的小房子，再点“{0}”。', styleName(styleId)) };
function tour(then) {
  const H = $('hello'), stops = Object.keys(TOUR).filter(k => !away(HOME[k])); let n = -1, t0 = 0, disk = '', undress = null; shut(); menu(false); if (!stops.length) { keep1(STEP, ''); return then?.(); }
  const end = () => { undress?.(); skipCard = null; keep1(STEP, ''); H.hidden = true; H.classList.remove('tour'); delete document.body.dataset.tour; glide({ z: still, ...HOMEV() }); say(_('想再看一遍，点右下角的小房子，再点“{0}”。', petName()), 6000); if (then) setTimeout(whenFree, 6500, then); };
  const room1 = () => { const o = $('disk'); if (o) o.textContent = disk; }, next = () => {
    if (++n >= stops.length) return end(); const k = stops[n], last = n === stops.length - 1; t0 = performance.now(); sayT = 0; const skin = k === 'skin';
    H.innerHTML = `<form id="names"><small>${n + 1} / ${stops.length}</small><h2>${esc(skin ? _('换个样子') : nameOfPart(k))}</h2><p>${esc(TOUR[k]())}</p>${k === 'files' ? '<p id="disk"></p>' : skin ? '<p id="dress" role="status"></p>' : ''}<div>${last ? '' : `<button type="button" class="act" data-a="no">${_('跳过')}</button>`}<button class="act big">${last ? _('知道了') : _('下一个')}</button></div></form>`; H.classList.add('tour'); H.hidden = false; room1(); document.body.dataset.tour = k; if (n) H.querySelector('.big').focus({ preventScroll: true });
    if (skin) { keep1(STEP, ''); undress = showStyles(t => { const o = $('dress'); if (o) o.textContent = t; }); lookTo(new T3.Vector3(.7, 1.6, 1), still, .36); if (!isOut() && !flying) queue(...walk(1.35, 1.15, 2.4), wait(2, () => { cat.look = FACE(); cat.joy = 1; })); } else lookTo(new T3.Vector3(...LOOK[k]()), near() * 1.25, .3); if (!skin && !isOut() && !flying) queue(...walk(...(k === 'files' ? [4, .2] : near2(k)), 2.4), wait(2, () => { cat.look = FACE(); cat.joy = 1; }));
    $('names').onsubmit = e => { e.preventDefault(); if (performance.now() - t0 > 450) next(); }; $('names').onclick = e => { if (e.target.closest('[data-a=no]')) end(); }; // 手抖连点两下，不会漏看一处；宠物站在柜子左边，不挡住它
  }; skipCard = end; keep1(STEP, then ? 'tour' : ''); next();
  api.listFiles({}).then(r => { if (r.free) disk = _('现在还有 {0} 可用。', sizeOf(r.free)); room1(); }).catch(() => {});
}
async function hello(first, chosen) {
  await openZoo();
  const H = $('hello'); H.hidden = false;
  if (first && !chosen) { H.innerHTML = `<form id="names"><h2>${_('搬进来了')}</h2><p>${_('谁来当你的管家？')}</p>${petCards()}</form>`; $('names').onsubmit = e => e.preventDefault(); $('names').onclick = async e => { const b = e.target.closest('[data-pet]'); if (!b) return; await changePet(b.dataset.pet); await hello(true, b.dataset.pet); $('rn').focus(); }; return; }
  const kind = chosen || kindOf(); const eg = () => _('比如 {0}', tx(PETS[kind].eg || PETS.cat.eg));
  H.innerHTML = `<form id="names"><h2>${first ? _('起个名字') : _('改名字')}</h2><p>${first ? _('给它们起个名字吧，以后也能改。') : ''}</p><div><label for="rn">${_('这间房叫什么')}</label><input id="rn" maxlength="24" value="${esc(S.room.roomName)}" placeholder="${_('比如 小满的房间')}"><label for="pn">${_('它叫什么')}</label><input id="pn" maxlength="16" value="${esc(S.room.petName)}" placeholder="${esc(eg())}"></div><button class="act big">${first ? _('开门') : _('好了')}</button>${first ? `<button type="button" class="act" data-a="repick">${_('重新选')}</button>` : `<button type="button" class="act" data-a="no">${_('返回')}</button>`}</form>`; if (!first) skipCard = () => { H.hidden = true; skipCard = null; };
  $('names').onclick = e => { if (e.target.closest('[data-a=repick]')) return hello(true); if (e.target.closest('[data-a=no]')) return skipCard?.(); };
  $('names').onsubmit = async e => { e.preventDefault(); const hi = () => { say(_('我是{0}。东西丢给我就好，记得每天摸摸我。', S.room.petName), 9000); snd.meow(); cat.joy = 1.6; hearts(5); }, x = { roomName: $('rn').value.trim() || S.room.roomName || _('小房间'), petName: $('pn').value.trim() || S.room.petName || _('管家'), kind }, renamed = $('rn').value.trim() && x.roomName !== S.room.roomName, called = x.petName !== S.room.petName; skipCard = null; if (!first) shut(); if (first) x.ver = VER; Object.assign(S.room, x); H.hidden = true; if (first) await changePet(kind); else ui(); again(); await tell(api.setRoom(x)); const call = () => { if (renamed && !DEMO) panel('called'); }; if (first) { const go = () => askPhoto(hi, call); return cal.on || S.room.calask === '1' ? go() : askCal(go); } if (called && !isOut()) { snd.meow(); cat.joy = 1.6; hearts(5); say(_('好，以后我就叫{0}。', S.room.petName), 6000); } call(); }; if (!first) $('pn').focus();
}
const tell = async p => { try { return await p; } catch (e) { say(_('刚才没有存上，再试一次。')); console.error(e); return null; } };

/* ---------- 宠物：走动、摸头、喂食、搬东西 ---------- */
const NEAR = j => { const p = j.end; if (j.it.to === 'box') { const [x, , z] = xf('desk', [-2.15, 0, .35]); return [clampX(x), clampZ(z)]; } return p.x < -3.8 ? [j.it.to === 'board' ? -1.75 : -2.5, clampZ(p.z)] : [clampX(p.x), -1.9]; }, clampX = x => Math.min(5, Math.max(-3.4, x)), clampZ = z => Math.min(5, Math.max(-2.9, z));
// 能走的地方：避开家具，脚下的路也不穿过家具
let blocks = []; const bounds = o => { const b = new T3.Box3(), t = new T3.Box3(); o.updateMatrixWorld(true); o.traverse(c => { if (c.isMesh && c.material.type !== 'MeshBasicMaterial') { c.geometry.boundingBox || c.geometry.computeBoundingBox(); b.union(t.copy(c.geometry.boundingBox).applyMatrix4(c.matrixWorld)); } }); return b; };
const findBlocks = () => { blocks = [...Object.entries(furn).filter(([k]) => k !== 'rug' && !away(k)).map(e => bounds(e[1])), ...decorG.children.filter(o => o.position.y < .1).map(bounds), bounds(bowl)].map(b => [b.min.x - .42, b.max.x + .42, b.min.z - .42, b.max.z + .42]); };
const freeAt = (x, z) => x > -3.3 && x < 5 && z > -2.8 && z < 5 && !blocks.some(b => x > b[0] && x < b[1] && z > b[2] && z < b[3]), clear = (a, b) => { for (let i = 1; i <= 16; i++) if (!freeAt(a[0] + (b[0] - a[0]) * i / 16, a[1] + (b[1] - a[1]) * i / 16)) return false; return true; };
function stroll() { const p = cat.g.position, me = [p.x, p.z], ok = freeAt(...me); for (let i = 0; i < 40; i++) { const q = [-3.3 + Math.random() * 8.3, -2.8 + Math.random() * 7.8]; if (ok ? clear(me, q) && Math.hypot(q[0] - me[0], q[1] - me[1]) > .8 : freeAt(...q)) return q; } return null; } 
/* 找一条绕开家具的路。点到的地方走不到，就走到离它最近、走得到的一格 */
function route(x, z) {
  const G = .28, NX = 29, NZ = 28, X = i => -3.25 + i * G, Z = j => -2.75 + j * G, free = Array.from({ length: NX * NZ }, (_, c) => freeAt(X(c % NX), Z(c / NX | 0))), p = cat.g.position, near = (a, b, ok) => { let best = -1, d = 1e9; for (let c = 0; c < free.length; c++) if (ok[c]) { const q = (X(c % NX) - a) ** 2 + (Z(c / NX | 0) - b) ** 2; if (q < d) { d = q; best = c; } } return best; };
  const from = near(p.x, p.z, free); if (from < 0) return []; const prev = { [from]: from }, q = [from]; for (let h = 0; h < q.length; h++) { const c = q[h], i = c % NX, j = c / NX | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const m = i + a, n = j + b, k = n * NX + m; if (m < 0 || n < 0 || m >= NX || n >= NZ || !free[k] || k in prev || (a && b && !(free[j * NX + m] && free[n * NX + i]))) continue; prev[k] = c; q.push(k); } }
  const to = near(x, z, free.map((v, c) => v && c in prev)), line = [[X(to % NX), Z(to / NX | 0)]]; for (let c = to; c !== from; c = prev[c]) line.unshift([X(prev[c] % NX), Z(prev[c] / NX | 0)]); if (freeAt(x, z) && clear(line.at(-1), [x, z])) line.push([x, z]);
  const out = []; let at = [p.x, p.z]; for (let i = 0; i < line.length;) { let j = line.length - 1; while (j > i && !clear(at, line[j])) j--; out.push(at = line[j]); i = j + 1; } return out;
}
let acts = [], act = null, rest = 5; const walk = (x, z, v) => route(x, z).map(q => goTo(...q, v));
const goTo = (x, z, v = 1.25) => ({ go: [x, z], v }), wait = (s, f) => ({ s, f });
const queue = (...a) => { cat.hold = 0; if (act && !act.keep) act = null; acts = acts.filter(x => x.keep); acts.push(...a); cat.zT = 0; };
function live(dt, T) {
  if (!cat.g.visible) return;
  if (!act) { act = acts.shift(); if (act) { act.t = 0; act.f?.(); } else { cat.wT = 0; if (!arr) rest -= dt; if (rest < 0 && !calm && !lite && !trans) { const q = stroll(), nap = night && Math.random() < .4; if (q) acts.push(goTo(...q)); if (!nap && levelOf(S.pet.love) > 1 && Math.random() < .08) doTrick(); if (nap) acts.push(wait(18, () => { cat.zT = 1; }), wait(.5, () => { cat.zT = 0; })); rest = 4 + Math.random() * 7; } } }
  if (act) { act.t += dt; const p = cat.g.position; if (act.go) { const dx = act.go[0] - p.x, dz = act.go[1] - p.z, d = Math.hypot(dx, dz), s = act.v * dt; if (d <= s || calm) { p.x = act.go[0]; p.z = act.go[1]; done(); } else { p.x += dx / d * s; p.z += dz / d * s; cat.wT = 1; cat.look = Math.atan2(dx, dz); } } else if (act.t >= act.s) done(); else cat.wT = 0; }
  p2(dt); function done() { const a = act; act = null; a.then?.(); }
}
function p2(dt) { const p = cat.g.position, q = unxf('rug', [p.x, 0, p.z]); p.y = !away('rug') && Math.hypot(q[0] - 1.35, q[2] - 1.15) < 1.75 ? .06 : .02; if (cat.wT === 0 && !flying && !act) cat.look = cat.zT ? 1.25 : FACE(); if (cat.trick >= 0 && me().trick.turn) { cat.g.rotation.y += dt * 9; cat.wT = 1; } else if (cat.look !== null) { let d = cat.look - cat.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); cat.g.rotation.y += d * (1 - Math.exp(-dt * 9)); } }
/* ---------- 出门 ---------- 
   在外面的时候身体藏起来，毯子上立一张字条；叫一声、丢东西进来或者点它要做的事，它马上从门口跑回来 */
const minNow = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }, isOut = () => S.out && !S.out.home; let trans = '', card = null, touched = 0;
const backWhen = () => { const b = S.out.back; return b < 690 ? 0 : b < 810 ? 1 : b < 1080 ? 2 : b < 1200 ? 3 : 4; }, noteSays = () => _(['我出去走走，上午就回来。', '我出去走走，中午回来。', '我出去走走，下午回来。', '我出去走走，傍晚回来。', '我出去走走，晚一点回来。'][backWhen()]);
const cardAt = () => away('rug') ? [1.35, 1.15] : (([x, , z]) => [x, z])(xf('rug', [1.35, 0, 1.15]));
function vanish() {
  const [x, z] = cardAt(), lines = [_('出去走走'), _(['上午回来', '中午回来', '下午回来', '傍晚回来', '晚点回来'][backWhen()])], t = paper(512, 360, g => { g.fillStyle = '#fff8e6'; g.fillRect(0, 0, 512, 360); g.strokeStyle = '#c0703a'; g.lineWidth = 12; g.strokeRect(16, 16, 480, 328); g.fillStyle = '#1d120c'; g.textAlign = 'center'; g.font = `900 ${LANG === 'en' ? 62 : 112}px "Kaiti SC","KaiTi","PingFang SC","Microsoft YaHei",sans-serif`; lines.forEach((s, i) => g.fillText(s, 256, 160 + i * 128, 460)); });
  trans = ''; acts = []; act = null; cat.trick = -1; cat.wT = cat.zT = cat.joy = 0; cat.g.visible = shade.visible = false; cat.g.position.set(x, .06, z); card?.removeFromParent(); const p = el(new T3.PlaneGeometry(1.7, 1.2), new T3.MeshStandardMaterial({ map: t, color: '#b9a98a', roughness: .9, side: T3.DoubleSide })), b = el(new T3.PlaneGeometry(1.7, 1.2), mat('#f1e3c2', { side: T3.DoubleSide })); p.position.set(0, .55, .24); p.rotation.x = -.4; b.position.set(0, .55, -.24); b.rotation.x = .4; card = grp(p, b); card.position.set(x, .07, z); card.rotation.y = Math.PI / 4; card.userData.hit = 'cat'; scene.add(card); hits.push(card); tags(); stir(1500);
}
function appear() { hits = hits.filter(o => o !== card); card?.removeFromParent(); card = null; cat.g.visible = shade.visible = true; }
function leave() { trans = 'go'; say(_('我出去走走，很快回来。'), 3500); acts = []; act = null; cat.zT = 0; acts.push(...walk(-2.75, DOORZ, 1.5), wait(.5, () => { cat.look = -Math.PI / 2; }), { ...goTo(-4.5, DOORZ, 1.3), then: vanish }); }
/* 从门口进来。called 是被叫回来的：走到面前就直接讲 */
function enter(called) { appear(); cat.g.position.set(-4.5, .02, DOORZ); cat.g.rotation.y = Math.PI / 2; trans = 'back'; acts = []; act = null; const q = away('rug') ? [1.35, 1.15] : cardAt(); acts.push(wait(.35), goTo(-2.75, DOORZ, called ? 2.4 : 1.4), ...[0].map(() => ({ s: 0, f: () => { acts.unshift(...walk(...q, called ? 2.8 : 1.5)); } })), { ...wait(.6), then: () => { cat.joy = 1.4; hearts(4); snd.meow(); tags(); if (called) { if (!open && !arr && !flying) panel('find'); } else say(_('我回来了！有东西给你看，点我。'), 9000); } }); if (called) say(_('来了来了！'), 2500); stir(3000); }
async function stepOut(act1) { let r; try { r = await api.outing({ act: act1, day: day(), min: minNow() }); } catch (e) { console.error(e); return null; } const was = isOut(); S.out = r.out; return { was, now: isOut() }; }
async function callHome() { if (!isOut()) return; S.out = { ...S.out, home: 1 }; const hid = !cat.g.visible; if (hid) enter(true); else { trans = ''; acts = []; act = null; } await stepOut('call'); if (open === 'find') again(); if (!hid) { cat.joy = 1.2; say(_('来了来了！'), 2500); } }
async function sendOut() { shut(); const r = await stepOut('go'); if (r?.now && !r.was) leave(); else if (r) say(_('今天已经出去过了。'), 3000); }
setInterval(async () => { if (!S.room.roomName || open || arr || flying || trans || act || document.hidden || !$('hello').hidden || !$('menu').hidden || performance.now() - touched < 15000) return; const o = S.out, D = day(), m = minNow(); if (o.home ? S.room.roam === '0' || o.day >= D : D === o.day && m < o.back) return; const r = await stepOut('look'); if (!r || r.was === r.now) return; r.now ? leave() : enter(false); }, 20000);
addEventListener('pointerdown', () => { touched = performance.now(); }, true);
/* 不在墙上的那张，要用时再取 */
async function bringOld(id) { try { const { items } = await api.listShots({ id }); if (!items.length) { S.out.kind = 'story'; } else if (!S.items.some(i => i.id === id)) { S.items.push(items[0]); S.items.sort((a, b) => a.id - b.id); } if (open === 'find') again(); } catch (e) { console.error(e); } }
const seenFile = new Map(); async function fileBlob(f) { const { urls, blob } = await api.openFile({ id: f.id }), bits = blob ? [blob] : []; for (const u of urls) { const r = await ownPiece(u); if (!r.ok) throw Error('HTTP ' + r.status); bits.push(await r.blob()); } return new Blob(bits, { type: TYPES[extOf(f.name)] || f.type }); }
function foundFile(id) {
  const e = seenFile.get(id); if (!e) { seenFile.set(id, {}); (async () => { if (!cab) await readFiles(); const f = cab.files.find(x => x.id === id), e = seenFile.get(id); if (!f) e.bad = 1; else try { e.f = f; e.src = URL.createObjectURL(e.blob = await fileBlob(f)); } catch (x) { console.error(x); e.bad = 1; } if (open === 'find') again(); })(); }
  return `<h2>${_('我在家里翻到一张旧照片')}</h2>${e?.src ? `<img class="found" alt="${esc(e.f.name)}" src="${e.src}"><p><small>${esc(_('{0}放进来的', new Date(e.f.at).toLocaleDateString(TAG[LANG], { year: 'numeric', month: 'long', day: 'numeric' })))}</small></p>${btn('hangfile', _('挂上墙'), `data-k="${id}"`, 'big')}` : `<p class="sheet">${e?.bad ? _('这张照片打不开，换一张试试。') : _('正在打开…')}</p>`}`;
}
/* 它带回来的东西先叼在嘴里，点了它才放下 */
let mouthful = null, mouthKey = '', mouthAsk = '';
function holdStep() {
  const o = S.out, key = o && o.home && !o.seen && cat.g.visible && !bring && !cat.hold && !cat.eat && !flying && (o.kind === 'old' || o.kind === 'thing') ? o.kind + o.ref + o.day : '';
  if (key !== mouthKey) { mouthful?.removeFromParent(); mouthful = null; mouthKey = key; if (key) loadMouth(key, o); } if (mouthful && mouthful.parent !== (cat.rig ? cat.g : cat.head)) inMouth(mouthful);
}
const inMouth = o => { (cat.rig ? cat.g : cat.head).add(o); o.position.set(...(cat.rig ? [0, .75, .8] : cat.kind === 'dog' ? [0, -.27, .66] : [0, -.2, .56])); };
async function loadMouth(key, o) {
  let g = null; try {
    if (o.kind === 'thing') { const p = packs.find(p => p.id === 'finds'); if (p?.open?.list.some(q => q.id === o.ref)) { const m = p.open.make(o.ref), b = bounds(m).getSize(new T3.Vector3()); m.scale.multiplyScalar(.42 / Math.max(b.x, b.y, b.z, .1)); m.position.y -= .12; g = grp(m); } }
    else { let t, r = 1; if (o.ref[0] === 'f') { const src = Object.values((await api.getThumbs({ ids: [o.ref.slice(1)] })).thumbs)[0]; if (src) { t = texture(src); r = await shapeOf(src); } } else { const id = +o.ref; if (!S.items.some(i => i.id === id)) await bringOld(id); const it = S.items.find(i => i.id === id); if (it?.to === 'wall') { const e = await picOf(id); r = e.r || 4 / 3; if (e.src) { t = texture(e.src); } } else if (it) t = noteTex(it); }
      if (t) { r = Math.min(1.8, Math.max(.6, r)); const w = .56 * Math.sqrt(r), h = .56 / Math.sqrt(r); g = grp(put(el(boxGeo(w + .07, h + .07, .02, .008), mat('#fffaf0')), 0, 0, 0), put(el(new T3.PlaneGeometry(w, h), new T3.MeshStandardMaterial({ map: t, roughness: .8 })), 0, 0, .013)); g.rotation.x = -.2; } }
  } catch (e) { console.error(e); } if (g && mouthKey === key) { g.traverse(x => { x.userData.hit = ''; }); mouthful = g; inMouth(g); stir(); }
}
/* 它带回来的：旧照片或旧便签、小收藏、故事、笑话、一首诗 */
function poemOf(n) { const L1 = LANG === 'en' ? ['sonnets-full', 'sonnets'] : ['tang', 'song'], all = L1.filter(b => BOOKS[b]).slice(0, LANG === 'en' ? 1 : 2).flatMap(b => BOOKS[b].e.map((e, i) => [b, i, e[2].join('').length]).filter(x => LANG === 'en' || x[2] <= 60)); const [b, i] = all[(n * 37 + 11) % all.length]; return { b, i, e: bookIn(b).e[i] }; }
function findPage() {
  const o = S.out, n = +o.ref || 0, P = x => `<p class="tale">${esc(x).replace(/\n/g, '<br>')}</p>`, tale = (list, i) => list[i % list.length], own = me();
  if (o.kind === 'old') { if (o.ref[0] === 'f') return foundFile(o.ref.slice(1)); const i = S.items.find(x => x.id === n); if (!i) { bringOld(n); return `<h2>${_('我在家里翻到一张旧照片')}</h2><p class="sheet">${_('正在打开…')}</p>`; } if (i.to === 'wall' && !pics.get(n)?.src) picOf(n).then(() => { if (open === 'find') again(); }); { const d = new Date(i.at + 'T00:00:00').toLocaleDateString(TAG[LANG], { year: 'numeric', month: 'long', day: 'numeric' }); return `<h2>${_(i.to === 'wall' ? '我在家里翻到一张旧照片' : '我在家里翻到一张旧便签')}</h2>${i.to === 'wall' ? `<img class="found" alt="${esc(i.title || i.text || _('照片'))}" src="${esc(pics.get(i.id)?.src || '')}">` : ''}${i.title || i.text ? P(i.title || i.text) : ''}<p><small>${esc(_('{0}放进来的', d))}</small></p>${i.to === 'wall' && i.up === 0 ? btn('hang', _('挂上墙'), `data-i="${i.id}"`, 'big') : ''}`; } }
  if (o.kind === 'thing') { const p = packs.find(p => p.id === 'finds'), q = p?.open?.list.find(q => q.id === o.ref); if (q) { p.thumb ||= snap(p.open.list.map(q => [q.id, p.open.make(q.id), false])); return `<h2>${esc(_('我捡到了{0}，送给你', nameIn(q)))}</h2><img class="thing" alt="" src="${p.thumb[q.id]}"><p><small>${_('收藏了 {0} 件，一共 {1} 件', o.have.length, THINGS.length)}</small></p>${btn('place', _('摆进房间'), `data-k="finds/${q.id}"`, 'big')}`; } }
  if (o.kind === 'poem') { const { b, i, e } = poemOf(n); return `<h2>${_('我在路上想起一首诗')}</h2><div class="tale"><strong>${esc(e[0])}</strong><small>${esc(e[1])}</small>${e[2].slice(0, 4).map(l => `<p>${esc(l)}</p>`).join('')}</div>${btn('see', _('看整首'), `data-k="${b}" data-n="${i}"`)}`; }
  const story = o.kind === 'story', mine = story ? own.out : own.jokes, list = mine?.length ? mine : TALES[story ? kindOf() === 'dog' ? 'dog' : 'cat' : 'joke']; return `<h2>${_(story ? '路上听来的小故事' : '路上听来的笑话')}</h2>${P(tale(list, n)[LANG])}`;
}
const heartTex = paper(64, 64, g => { g.fillStyle = '#ff5d73'; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(-8, 30, 8, 2, 32, 20); g.bezierCurveTo(56, 2, 72, 30, 32, 56); g.fill(); }); let bits = [];
function hearts(k) { if (calm) return; for (let i = 0; i < k; i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: heartTex, transparent: true, depthTest: false, toneMapped: false })), p = cat.g.position; s.position.set(p.x + (Math.random() - .5) * .8, p.y + 1.7, p.z + (Math.random() - .5) * .8); s.userData.v = new T3.Vector3((Math.random() - .5) * .5, .9 + Math.random() * .6, 0); s.userData.g = 0; bits.push({ h: s, t: -i * .1, k: .32 }); scene.add(s); } }
function sparks(p) { if (!calm) for (let i = 0; i < 16; i++) { const h = halo(i % 2 ? '#fff3c0' : '#ffb36b', .32, p.x, p.y, p.z); h.userData.v = new T3.Vector3(Math.random() * 1.8, Math.random() * 2.4, (Math.random() - .5) * 2.6); h.userData.g = 3; bits.push({ h, t: 0, k: .32 }); scene.add(h); } }
/* 每只动物有自己的专属动作：猫踩奶，狗追着尾巴转圈，外加的写在包里 */
const doTrick = () => { const t = me().trick; queue({ ...wait(t.secs + .1, () => { cat.trick = 0; stir(t.secs * 1000 + 500); if (t.say) say(tx(t.say), 3200); t.calm ? snd.purr(t.secs) : snd.trick(); }), then: () => { hearts(3); } }); };
const dropTex = paper(32, 32, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill(); });
function puff(q) { if (calm) return; const o = cat.rig?.at[q.at]; if (!o) return; o.updateWorldMatrix(true, false); const p = o.getWorldPosition(new T3.Vector3()), a = cat.g.rotation.y, v = q.v || [0, 2, 1]; for (let i = 0; i < Math.min(40, q.n || 16); i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: dropTex, color: /^#[0-9a-f]{6}$/i.test(q.color) ? q.color : '#9fd4ef', transparent: true, toneMapped: false })), j = () => (Math.random() - .5) * (q.wide ?? .8), x = v[0] + j(), z = v[2] + j(); s.position.copy(p); s.userData = { v: new T3.Vector3(Math.cos(a) * x + Math.sin(a) * z, v[1] + j(), -Math.sin(a) * x + Math.cos(a) * z), g: q.g ?? 5 }; bits.push({ h: s, t: -i * .03, k: q.size || .1 }); scene.add(s); } }
/* 点哪里，它就走到哪里，坐下来看着你。第一次走过来时说一句怎么交代事情，只说一次 */
function come(x, z) { if (flying) return; if (isOut()) return names(); queue(...walk(x, z, 2), { ...wait(.9, () => { cat.look = null; cat.g.rotation.y += Math.atan2(Math.sin(FACE() - cat.g.rotation.y), Math.cos(FACE() - cat.g.rotation.y)) * .5; cat.look = FACE(); }), then: () => { cat.joy = .9; rest = 9; if (!keep1('shijian-hint')) { keep1('shijian-hint', '1'); say(_('长按我，可以交代事情。长按家具和小摆设，就能搬动。'), 8000); } } }); }
const FACE = () => Math.PI / 4 + turn;
/* 把球丢出去。小猫扑过去再拍一下，小狗叼回来放在你面前，外加的动物照包里写的做 */
function play(to) {
  if (away('toys')) { L().off = L().off.filter(x => x !== 'toys'); setFurn(); layThings(); keepLayout(); } const how = me().react?.ball || 'pounce', from = yarn.position.clone(), q = to || stroll() || [1.2, 2.6], end = new T3.Vector3(q[0], .21, q[1]); cat.hold = 0;
  const path = walk(q[0], q[1], 2.9), last = path.pop(), prev = path.at(-1)?.go || [cat.g.position.x, cat.g.position.z], d = last ? Math.hypot(last.go[0] - prev[0], last.go[1] - prev[1]) : 0; if (last && d > .6) path.push(goTo(last.go[0] - (last.go[0] - prev[0]) / d * .55, last.go[1] - (last.go[1] - prev[1]) / d * .55, 2.9));
  const facing = () => { cat.look = Math.atan2(yarn.position.x - cat.g.position.x, yarn.position.z - cat.g.position.z); }, cheer = () => { hearts(4); say(tx(me().got), 2600); }; snd.meow();
  const start = wait(to ? .05 : .35, () => { rolling = { a: from, b: end, t: 0 }; });
  if (how === 'fetch') { const home = freeAt(1.9, 3.3) ? [1.9, 3.3] : [1.3, 2.6]; return queue(start, ...path, { ...wait(.45, facing), then: () => { rolling = null; cat.hold = 1; cat.joy = 5; acts.unshift(...walk(...home, 2.4), { ...wait(.5, () => { cat.look = FACE(); }), then: () => { cat.hold = 0; const p = cat.g.position, a = cat.g.rotation.y; rolling = { a: yarn.position.clone(), b: new T3.Vector3(p.x + Math.sin(a) * .95, .21, p.z + Math.cos(a) * .95), t: .5 }; cat.joy = 1.5; cheer(); } }); } }); }
  if (how === 'trick') return queue(start, ...path, { ...wait(me().trick.secs + .1, () => { facing(); cat.trick = 0; snd.trick(); }), then: cheer });
  queue(start, ...path, { ...wait(.5, () => { facing(); cat.joy = 2.2; }), then: () => { const p = cat.g.position, a = cat.look ?? 0, n = [clampX(yarn.position.x + Math.sin(a) * .8), clampZ(yarn.position.z + Math.cos(a) * .8)]; if (freeAt(...n)) rolling = { a: yarn.position.clone(), b: new T3.Vector3(n[0], .21, n[1]), t: .4 }; } }, { ...wait(1), then: cheer });
}
async function pet(kind, to) {
  if (isOut()) return callHome(); if (trans) { trans = ''; }
  if (flying) return; const T = day(), t = S.pet.day === T ? S.pet : {}; if (kind === 'feed' && t.feed) return say(_('今天已经吃饱了。'));
  if (kind === 'stroke') { queue(wait(2.2, () => { cat.joy = 2.2; cat.look = FACE(); })); hearts(2); snd.purr(3); if (me().react?.stroke === 'trick' || Math.random() < .3) doTrick(); kind = 'pat'; }
  else if (kind === 'pat') { queue(wait(1.4, () => { cat.joy = 1.4; })); hearts(3); if (Math.random() < .75) snd.meow(); snd.purr(3.6); if (Math.random() < .35) doTrick(); else { const w = me().pat.length ? me().pat : PETS.cat.pat; say(tx(w[Math.floor(Math.random() * w.length)]), 2600); } }
  if (kind === 'feed') { bowlFood.visible = true; queue(...walk(2.35, 1.35, 2.2), { ...wait(2.4, () => { cat.look = .72; if (me().react?.bowl === 'trick') { cat.trick = 0; snd.trick(); } else cat.eat = 2.4; }), then: () => { bowlFood.visible = false; cat.joy = 1.4; hearts(5); snd.purr(5); say(_('好吃。'), 2600); } }); }
  if (kind === 'play') play(to);
  const r = await tell(api.touchPet({ kind, day: T })); if (r) proud(r); }
let rolling = null; const roll = dt => { if (!rolling) return; const r = rolling; r.t += dt; const k = 1 - (1 - Math.min(1, r.t / 1.3)) ** 3; yarn.position.lerpVectors(r.a, r.b, k); yarn.position.y = .21 + Math.abs(Math.sin(k * 9)) * .25 * (1 - k); yarn.rotation.set(k * 9, 0, -k * 7); if (k >= 1) rolling = null; };
async function claim(at) { const g = GIFTS.find(x => x.at === at), r = await tell(api.claimGift({ at })); if (!r) return; S.pet = r.pet; snd.drop(); hearts(8); cat.joy = 1.6; if (g.style) { shut(); pops = []; await furnishRoom(g.style); hearts(12); say(_('这是我们俩养出来的窝。以后在“换风格”里随时可以回来。'), 9000); if (styleId === g.style) setStyle(g.style); } else if (g.piece) { shut(); const o = placePiece(giftPiece(g)); layThings(); if (o) sparks(new T3.Vector3(o.x, .5, o.z)); say(_('{0}送给你，已经放在地上了。按住它就能挪地方。', giftName(g)), 8000); } else { layThings(); again(); say(_('{0}我戴上了，好看吗？', giftName(g)), 6000); } }
function proud(r) { const was = S.pet.love; S.pet = r.pet; if (r.pet.love > was && ready(r.pet).some(g => g.at > was)) setTimeout(() => { layThings(); again(); say(_('我叼了一件东西来，在盒子里，你打开看看。'), 7000); }, 3600); if (r.checked) setTimeout(() => { say(_('今天打卡了，连续 {0} 天。', r.pet.streak), 3000); hearts(6); }, 1600); if (r.up) { setGifts(); hearts(8); } again(); }

/* 丢进来：接住，跑过去，摆好 */
const jobs = [], curve = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, arc = (a, b, t, hop) => a.clone().lerp(b, t).add(new T3.Vector3(0, Math.sin(Math.PI * t) * hop, 0));
function carry(it, from, words, then) { if (isOut()) { appear(); cat.g.position.set(-3, .02, DOORZ); trans = ''; stepOut('call'); S.out = { ...S.out, home: 1 }; tags(); } jobs.push({ it, from, words, then }); if (!flying) nextJob(); }
function nextJob() {
  flying = jobs.shift() || null; if (!flying) return; const j = flying; layThings(); const s = spots().get(j.it.id); if (!s) { flying = null; layThings(); again(); if (j.words) say(j.words, 6500); return nextJob(); }
  j.s = s; j.o = make(j.it, s); j.t = 0; j.step = 0; j.end = new T3.Vector3(...s.p); if (!j.from) j.from = new T3.Vector3(0, -.8, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(cam.position.length() * .72).add(cam.position); j.o.position.copy(j.from); scene.add(j.o); collect(); mood(); acts = []; act = null; cat.zT = 0; cat.wT = 0; if (calm) land();
}
const above = () => cat.g.position.clone().add(new T3.Vector3(0, 2.1, 0));
function fly(dt) {
  const j = flying; if (!j) return; j.t += dt; const o = j.o, p = cat.g.position; o.rotation.set(...j.s.r);
  if (j.step === 0) { const k = curve(Math.min(1, j.t / .85)); o.position.copy(arc(j.from, above(), k, 1)); o.rotation.y += (1 - k) * 5; o.scale.setScalar(2 - k * .7); cat.look = .75; if (k >= 1) { j.step = 1; j.t = 0; } }
  else if (j.step === 1) { const [x, z] = NEAR(j), dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), s = 2.7 * dt; cat.wT = 1; if (d <= s) { p.x = x; p.z = z; j.step = 2; j.t = 0; j.a = above(); } else { p.x += dx / d * s; p.z += dz / d * s; cat.look = Math.atan2(dx, dz); } o.position.copy(above()).y += Math.abs(Math.sin(performance.now() / 90)) * .06; }
  else { const k = curve(Math.min(1, j.t / .7)); cat.wT = 0; cat.look = Math.atan2(j.end.x - p.x, j.end.z - p.z); o.position.copy(arc(j.a, j.end, k, .8)); o.scale.setScalar(1.3 - k * .3); if (lid && j.it.to === 'box') lid.rotation.x = -1.15 - Math.sin(Math.PI * k) * .9; if (k >= 1) land(); }
}
function land() { const j = flying; j.o.removeFromParent(); flying = null; layThings(); sparks(j.end); snd.drop(); const c = things.children.find(x => x.userData.id === j.it.id); if (c) pops.push({ o: c, t: 0, d: .35 }); if (j.words) say(j.words, 6500); j.then?.(j.end); rest = 2.5; again(); if (jobs.length) nextJob(); }
const wordsFor = (it, off = []) => { const N = nameOfPart(it.to); if (it.to === 'board' && here === 2) return _('贴到{0}的{1}上了。', homeName(1), N); if (away(HOME[it.to])) return _('我先收着。{0}在储物间里，点菜单里的“{0}”就能看到。', N); if (it.to === 'wall') return it.up === 0 ? _('收进存储柜的图片里了。') : off.length ? _('挂到{0}上了。最早的那张收进了存储柜的图片里。', N) : _('挂到{0}上了。', N); if (it.to === 'box') return it.due ? _('放进{0}了，{1}。', N, dueText(it.due, day(), LANG)) : _('放进{0}了。还没有日子。', N); return _(it.url ? '贴到{0}上了，我去看看里面写什么。' : '贴到{0}上了。', N); };
async function drop(x, o = {}) { shut(); menu(false); const r = await tell(api.dropItem({ ...x, day: day() })); if (!r) return false; offWall(r.off); S.items.push(r.item); if (x.photo) await setPic(r.item.id, x.photo); o.first?.(); if (x.photo && here === 2) hangHere(r.item.id); carry(r.item, null, o.words || wordsFor(r.item, r.off), o.then); wake(); if (!x.photo) autoSkills('new', r.item.id); return true; }

/* 管家在后台改了什么，页面跟着变 */
let fast = 0, busyPoll = false; const wake = () => { fast = performance.now() + 9e4; };
async function sync() {
  if (!K || busyPoll || moving || flying || arranging() || document.hidden) return; busyPoll = true;
  try { const { rev } = await api.getRev({}); if (rev !== S.rev) { const N = await api.getRoom({}); if (arranging() || moving) { busyPoll = false; return; } // 取的时候用户动了布置，这份就旧了，下次再取
    const coat1 = JSON.stringify(S.coats || {}), outNow = isOut(), old = new Map(S.items.map(i => [i.id, i])), was = spots(), logs = S.log.length ? S.log[0].id : 0; const moved = N.items.filter(i => old.has(i.id) && old.get(i.id).to !== i.to), fresh = N.items.filter(i => i.up !== 0 && (!old.has(i.id) || i.up === 1 && old.get(i.id).up === 0)), two = !!second(); S = N; if (here === 2 && !second()) here = 1; if (two !== !!second()) { pops = []; await furnishRoom(styleNow(), true); } const had1 = new Set(made.things.map(t => t.id + t.at)); await Promise.all([readCal(), readWork(), readMade()]); if (outNow !== isOut() && !trans) { if (isOut()) vanish(); else enter(false); } setFurn(); findBlocks(); walls(); windowView(); if (moved.length || fresh.length) { for (const i of moved) carry(i, was.has(i.id) ? new T3.Vector3(...was.get(i.id).p) : null, _('我又看了一眼，{0}', wordsFor(i))); for (const i of fresh.slice(0, 6)) carry(i, null, wordsFor(i)); } else layThings(); const l = S.log[0]; if (l && l.id !== logs) { say(l.text, 7000); }
    // 跟 Muse 说码换来的、请 Muse 换上的，房间开着也马上看得到
    if (!taking && !DEMO) { const got = await newKits(); if (got.length) { await takeIn(got[0].id); await openZoo(); } if (Date.now() - styled > 8000 && !arr && !flying) { if (styleNow() !== styleId && styleNow() !== stuck1 && kits.some(x => x.id === styleNow())) { pops = []; await furnishRoom(styleNow()); } if (cat.kind !== kindOf()) await changePet(kindOf()); } if (got.length && !open && !arr && $('hello').hidden) await showPrize(got[0].id, got[0].name, false); } const news = unseen().find(s => !told1.has(stateOf(s.id).run)); if (coat1 !== JSON.stringify(S.coats || {})) { faces = null; if (COATS[cat.kind]) newCoat(cat.kind); } ui(); again(); tints(); madeNews(had1); if (news) announce(news); } } catch (e) { console.error(e); } busyPoll = false;
}
setInterval(mail, 60000); setInterval(() => { if (abilities.length && !open && !arr && !flying && $('hello').hidden) autoSkills('daily'); }, 20000);
setInterval(() => { if (performance.now() < fast || Math.random() < .25) sync(); }, 2500);

/* ---------- 镜头 ---------- */
// 清晰度按设备自动调：先用最清晰的，画得慢就降一档，直到顺畅
const QUALITY = [1, .72, .52, .38]; let ql = 0, slow = 0, seen = 0;
function pace(ms) { if (lite || ms > 3000) return; seen++; slow += ms; if (seen < 40 && (seen < 5 || slow < 2500)) return; const a = slow / seen; seen = slow = 0; if (a > 250 || (a > 90 && ql > 2)) { lite = true; R.shadowMap.enabled = sun.castShadow = false; return frame(); } if (a > 30 && ql < 3) { ql++; if (ql > 1 && sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; } frame(); } }
let turn = 0, W = 0, H = 0, tall = false, B = [0, 1, 0, 1], still = 1; const corners = [-4.2, 5.5].flatMap(x => [-.3, 4.5].flatMap(y => [-3.7, 5.5].map(z => new T3.Vector3(x, y, z)))).filter(p => !(p.x > 0 && p.y > 1 && p.z > 0));
/* 先算出刚好装下整间房的画面（B 是房间在这张画面里的边界），再从里面取一块：z 是放大几倍，u、v 是取哪一块的中心 */
const HOMEV = () => tall ? { u: .4, v: .47 } : { u: .5, v: .5 }, V = { z: 0, u: .5, v: .5 }; let move = null, back0 = null; const MAXZ = 7;
function lens(w, h, side, room, pitch) {
  cam.aspect = w / h; const P = pitch || (tall ? .7 : W < 560 ? .66 : .5), a = Math.PI / 4 + turn; let D = 30; cam.clearViewOffset();
  for (let i = 0; i < 5; i++) { cam.position.set(.7 + Math.sin(a) * Math.cos(P) * D, 1.6 + Math.sin(P) * D, 1 + Math.cos(a) * Math.cos(P) * D); cam.lookAt(.7, 1.6, 1); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); B = [1e9, -1e9, 1e9, -1e9]; for (const p of corners) { const q = p.clone().project(cam), x = (q.x + 1) / 2 * w, y = (1 - q.y) / 2 * h; B = [Math.min(B[0], x), Math.max(B[1], x), Math.min(B[2], y), Math.max(B[3], y)]; } D *= Math.max((B[1] - B[0]) / (w - side * 2), (B[3] - B[2]) / room); }
}
/* 看文件时、切到别的画面时，立体画面停下来，缩小画布，省电，也少占内存 */
const asideFor = { file: false, away: false }; let halted = false, lost = 0;
function aside(why, on) {
  if (asideFor[why] === on) return; asideFor[why] = on; frame(); if (asideFor.file || asideFor.away) return;
  R.render(scene, cam); seen = slow = 0; last = performance.now(); stir(1500); if (halted) { halted = false; requestAnimationFrame(loop); }
}
function frame() {
  W = innerWidth; H = innerHeight; if (!W || !H) return; const was = tall; tall = narrow(); document.body.classList.toggle('tall', tall); R.setPixelRatio(asideFor.away ? 4 / W : asideFor.file ? Math.min(1, Math.sqrt(4.5e5 / (W * H))) : lite ? Math.min(1, Math.sqrt(4.5e5 / (W * H))) : Math.min(3, Math.max(devicePixelRatio, 2), Math.sqrt(9e6 / (W * H))) * QUALITY[ql]); R.setSize(W, H, false); lens(W, H, tall ? 0 : 24, Math.max(120, H - (arr ? $('tray').offsetHeight + 30 : 48)));
  still = tall ? Math.min(1.22, Math.max(1, (H - (arr ? $('tray').offsetHeight : 0)) * .62 / (B[3] - B[2]))) : 1; if (!V.z || was !== tall) Object.assign(V, { z: still, ...HOMEV() }); view(); if (asideFor.file && !asideFor.away) R.render(scene, cam);
}
const low = () => arr ? ($('tray').offsetHeight + 12) / 2 : 0;
function view() {
  stay = false; V.z = Math.min(MAXZ, Math.max(1, V.z)); const bw = B[1] - B[0], bh = B[3] - B[2], w = W / V.z, h = H / V.z, lim = (c, half, len, more) => { const m = Math.min(.5, Math.max(0, half - more) / len); return Math.min(1 - m, Math.max(m, c)); };
  V.u = lim(V.u, w / 2, bw, tall ? w * .06 : w * .3); V.v = lim(V.v, h / 2, bh, tall ? h * .3 : h * .3); if (V.z < 1.02) V.u = V.v = .5; stir(250); cam.setViewOffset(W, H, B[0] + V.u * bw - w / 2 - slip / V.z, B[2] + V.v * bh - h / 2 + low() / V.z, w, h); place();
}
const pan = (dx, dy) => { V.u -= dx / V.z / (B[1] - B[0]); V.v -= dy / V.z / (B[3] - B[2]); view(); };
function zoom(z, x, y) { z = Math.min(MAXZ, Math.max(1, z)); const k = 1 / V.z - 1 / z; V.u += (x - W / 2) * k / (B[1] - B[0]); V.v += (y - H / 2) * k / (B[3] - B[2]); V.z = z; view(); }
function glide(to) { move = null; if (calm) { Object.assign(V, to); view(); } else move = { a: { ...V }, b: to, t: 0 }; }
/* 把镜头推到某个地方：p 是房间里的一点，y 是它落在屏幕的多高处 */
function lookTo(p, z, y = .5) { cam.clearViewOffset(); cam.updateMatrixWorld(); const q = p.clone().project(cam), o = { z, u: ((q.x + 1) / 2 * W - B[0]) / (B[1] - B[0]), v: ((1 - q.y) / 2 * H + (.5 - y) * H / z - B[2]) / (B[3] - B[2]) }; view(); glide(o); }
const near = () => tall ? 1.8 : still, LOOK = { shelf: () => xf('shelf', [2.35, 1.9, -2.9]), wall: () => [-3.9, 2.9, -1.3], board: () => [-3.9, 2.9, 1.9], box: () => xf('desk', [-3.3, 1.2, 1]), files: () => xf('cabinet', [4.7, .9, -2.9]), sofa: () => xf('sofa', [-1.55, 1.2, -2.6]), cat: () => [cat.g.position.x, .9, cat.g.position.z] };
function lookAt(k) { const p = LOOK[k]; if (!p || away(HOME[k])) return; if (k !== 'sofa' && !back0) back0 = { ...V }; lookTo(new T3.Vector3(...p()), Math.max(V.z, near() * (k === 'sofa' ? 1.7 : 1.25)), k === 'sofa' ? .5 : .24); }
/* 平时只看见房间；点一下空处，名牌出来几秒；菜单不用时自己收起 */
let nameT = 0, menuT = 0, sight = null; const names = (ms = 4000) => { nameT = performance.now() + ms; document.body.classList.add('names'); }, busyMenu = () => { menuT = performance.now() + 9000; };
function menu(on) { const M = $('menu'); if (on === !M.hidden) return; if (on && sel) pickUp(null); M.hidden = !on; $('open').setAttribute('aria-expanded', on); document.body.classList.toggle('menu-up', on); $('styles').hidden = true; $('skin').setAttribute('aria-expanded', false); if (on) { if (!open) sight = { ...V }; shut(); names(9000); busyMenu(); } else if (M.contains(document.activeElement)) document.activeElement.blur(); }
function idle(now) { if (toolT && now > toolT && !held) pickUp(null); if (nameT && now > nameT) { nameT = 0; document.body.classList.remove('names'); } if (!$('menu').hidden && now > menuT) { if (document.activeElement === $('text') || $('text').value) busyMenu(); else menu(false); } }
const scr = (x, y, z) => { const q = new T3.Vector3(x, y, z).project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; };
function pin(e, x, y, up) { if (!e || e.hidden) return; const w = e.offsetWidth, h = e.offsetHeight; e.style.transform = `translate(${Math.round(Math.min(W - w - 6, Math.max(6, x - w / 2)))}px,${Math.round(Math.min(H - h - 6, Math.max(tall ? 58 : 6, y - (up ? h + 12 : h / 2))))}px)`; }
function place() { for (const k in SPOT) pin($('tag-' + k), ...scr(...SPOT[k]())); const p = cat.g.position, [x, y] = scr(p.x, 0, p.z); pin($('tag-cat'), x, y + 26); pin($('say'), ...scr(p.x, p.y + (flying ? 2.9 : cat.zT ? 1.2 : 2.05), p.z), 1); }

/* ---------- 去隔壁 ----------
   几间房一字排开：第二间在第一间的右边。换房间时先把眼前这一间拍成一张图，再布置隔壁，两张一起滑过去；同时只有一间是真的在画 */
// 照片只挂在一间：在第二间的布置里有位置的就在第二间，别的都在第一间
const hungIn = id => second() && layoutOf(2).photo[id] ? 2 : 1;
function hangHere(id) {
  const l = L(); l.off = (l.off || []).filter(k => k !== 'wall'); if (here === 1) { delete layoutOf(2).photo[id]; keepLayout(2); return keepLayout(); }
  const used = Object.values(l.photo), free = PHOTO.find(([y, z]) => !used.some(([w, u, v]) => w === 'x' && Math.abs(u - z) < .9 && Math.abs(v - y) < .9)) || PHOTO[0]; l.photo[id] = ['x', free[1], free[0]]; keepLayout();
}
const setStyle = k => { kept = performance.now() + 2500; if (here === 1) { S.room.style = k; return tell(api.setRoom({ style: k })); } S.homes[2].style = k; return tell(api.saveHome({ id: 2, style: k })); };
// 全家只有一件的东西，在隔壁摆着，再点它就从隔壁搬过来，放在它上面的小东西跟着来
const nextDoor = piece => second() && onlyOne(piece) && !outOf(piece).length ? layoutOf(3 - here).decor.find(d => d.piece === piece) : null;
function fetchOver(from, d) { const l = layoutOf(3 - here), D = L().decor; let id = d.id; for (const x of l.decor) if (x.on === 'd' + from.id) D.push({ ...x, id: ++id, on: 'd' + d.id }); l.decor = l.decor.filter(x => x !== from && x.on !== 'd' + from.id); keepLayout(3 - here); }
let moving = false, pull = 0;
const nextTo = dir => dir > 0 ? here === 1 && second() ? 2 : 0 : here === 2 ? 1 : 0, shift = x => { slip = x; view(); };
// 松手时没拉够，就慢慢退回去
const slipBack = () => { const a = slip, t0 = performance.now(), go = () => { if (pull || moving) return; const k = calm ? 1 : Math.min(1, (performance.now() - t0) / 220); shift(a * (1 - k) ** 2); if (k < 1) requestAnimationFrame(go); }; go(); };
/* 一根手指拖：先挪画面，挪到头了还往外拖，就把整间房拉开一点；拉得够远或者快快一划，就去隔壁 */
function slidePan(dx, dy) {
  if (pull && pull * dx < 0) { const k = Math.min(Math.abs(dx), Math.abs(pull)); pull += Math.sign(dx) * k; dx -= Math.sign(dx) * k; }
  const u = V.u; pan(dx, dy); const rest = dx - (u - V.u) * V.z * (B[1] - B[0]); if (Math.abs(rest) > .4 && !arr && !moving && nextTo(-Math.sign(rest))) pull += rest;
  document.body.classList.toggle('sliding', !!pull); shift(pull * .6); $('homes').querySelectorAll('button').forEach(b => b.classList.toggle('to', Math.abs(pull) > W * .2 && +b.dataset.k === nextTo(-Math.sign(pull))));
}
function letSlide(d, e) {
  const p = pull; pull = 0; $('homes').querySelectorAll('.to').forEach(b => b.classList.remove('to')); if (moving) return; const dx = d && e ? e.clientX - d.x : 0, dy = d && e ? e.clientY - d.y : 0, quick = d && !arr && !['cat', 'yarn'].includes(d.c) && performance.now() - d.t1 < 380 && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5 && (tall || V.z > 1.05) && V.z < still * 1.35, to = quick ? nextTo(-Math.sign(dx)) : d && Math.abs(p) > W * .2 ? nextTo(-Math.sign(p)) : 0;
  if (to) return goRoom(to); document.body.classList.remove('sliding'); if (p) slipBack();
}
async function goRoom(to) {
  if (moving || to === here || arr || flying || jobs.length || !$('hello').hidden || to === 2 && !second()) { document.body.classList.remove('sliding'); if (slip) slipBack(); return; }
  moving = true; const dir = to > here ? 1 : -1, was = here, old = [world, things, ...decorG.children], oldId = styleId; let still1;
  try {
    shut(); menu(false); pickUp(null); $('say').hidden = true; document.body.classList.add('sliding'); await kit(to === 2 ? S.homes[2].style : S.room.style).catch(() => {});
    R.render(scene, cam); still1 = document.createElement('canvas'); still1.width = cv.width; still1.height = cv.height; still1.getContext('2d').drawImage(cv, 0, 0); still1.className = 'still'; still1.setAttribute('aria-hidden', true); still1.style.background = air(); cv.after(still1);
    here = to; keep1('shijian-here', String(to)); rolling = null; cat.hold = 0; yarn.position.set(2.35, .21, 2.6); pops = []; await furnishRoom(styleNow(), true); findBlocks(); arrive(dir); Object.assign(V, { z: still, ...HOMEV() }); move = null; back0 = sight = null; shift(0); cv.style.background = air(); R.render(scene, cam);
    if (!calm) { const go = { duration: lite ? 300 : 420, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'both' }, a = still1.animate([{ transform: 'none' }, { transform: `translateX(${-dir * W}px)` }], go), b = cv.animate([{ transform: `translateX(${dir * W}px)` }, { transform: 'none' }], go); stir(1500); await Promise.race([b.finished, pause(900)]); a.cancel(); b.cancel(); }
  } catch (e) { console.error(e); } finally { if (still1) { still1.remove(); still1.width = still1.height = 0; } shift(0); cv.style.background = ''; document.body.classList.remove('sliding'); moving = false; stir(2500); }
  // 离开的那一间不占显存，回去时再送上去
  if (here !== was) { let used = new Set(); scene.traverse(o => { if (o.geometry) used.add(o.geometry); for (const m of [o.material].flat()) if (m?.map) used.add(m.map); }); for (const x of old) x.traverse(o => { if (o.geometry && !used.has(o.geometry)) o.geometry.dispose(); for (const m of [o.material].flat()) if (m?.map && !used.has(m.map)) m.map.dispose(); }); if (oldId !== styleId) R.renderLists.dispose(); }
}
/* 宠物全家只有一只，跟着你走：去第二间从左边的门进来，回第一间从右边的口子进来 */
let told2 = false;
function arrive(dir) {
  acts = []; act = null; if (isOut()) return vanish(); trans = dir > 0 ? 'back' : ''; Object.assign(cat, { zT: 0, z: 0, wT: 0, joy: 0, eat: 0, trick: -1 }); bowlFood.visible = false; cat.g.position.set(dir > 0 ? -4.3 : 5.5, .02, DOORZ); cat.g.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; const q = away('rug') ? [1.35, 1.15] : cardAt();
  acts.push(wait(.45), goTo(dir > 0 ? -2.75 : 4.2, DOORZ, 1.7), { s: 0, f: () => { acts.unshift(...walk(...q, 1.7)); } }); if (here === 2 && !away('board')) freshWork(); const w = here === 2 && !away('board') ? jobsIn('wait').length : 0; if (w) say(_('有 {0} 件事在等你回答，写在工作板上。', w), 6000); else if (!told2) { told2 = true; say(_('我也跟过来了。'), 3500); }
}
/* 房间名：有两间时一直在左下角。点别的名字就过去，点眼前这间就改名字 */
function roomBar() {
  const two = !!second(), H = [1, 2].map(id => `<button data-k="${id}" ${id === here ? 'aria-current="true"' : ''}>${esc(homeName(id))}</button>`).join(''); $('homes').hidden = !two; $('homes').innerHTML = two ? H : '';
  $('rooms').innerHTML = two ? H + `<button data-k="name">${_('改房间名')}</button>` : `<button data-k="add">${S.homes?.[2] ? esc(_('把{0}搬回来', homeName(2))) : _('加一间房')}</button>`;
}
async function roomClick(e) {
  const k = e.target.closest('button')?.dataset.k; if (!k || moving) return; if (k === 'name') return nameRoom(here); if (k !== 'add') return +k === here ? nameRoom(here) : goRoom(+k);
  if (flying || jobs.length) return; if (S.homes?.[2]) { S.homes[2].gone = 0; kept = performance.now() + 2500; tell(api.saveHome({ id: 2, gone: 0 })); await furnishRoom(styleNow(), true); return goRoom(2); } nameRoom(0);
}
/* id 是 0 就是加一间：先起名字，再挑一套风格 */
function nameRoom(id) {
  const H = $('hello'), can = kits.filter(k => earned(S.pet, k.id)); let style = (can.find(k => k.id !== S.room.style && k.id !== 'nest') || can[0]).id; menu(false); shut();
  H.innerHTML = `<form id="names"><h2>${id ? _('改房间名') : _('加一间房')}</h2><p>${id ? '' : _('新的一间在隔壁，有自己的风格和家具。{0}会跟着你走，待办、便签、书和文件两间都能用。', esc(petName()))}</p><label for="hn">${_('这间叫什么')}</label><input id="hn" maxlength="12" value="${id ? esc(S.homes?.[id]?.name || '') : ''}" placeholder="${id === 1 ? _('比如 书房') : _('比如 工作间')}">${id ? '' : `<label>${_('选一套风格，以后随时能换')}</label><div class="looks">${can.map(k => `<button type="button" data-k="${esc(k.id)}" aria-pressed="${k.id === style}"><i>${chipsOf(k.id)}</i>${esc(styleName(k.id))}</button>`).join('')}</div>`}<button class="act big">${id ? _('好了') : _('加好了，去看看')}</button>${id === 2 ? `<button type="button" class="act" data-a="fold">${_('把这间收起来')}</button>` : ''}<button type="button" class="act" data-a="no">${id ? _('不改了') : _('先不加')}</button></form>`; H.hidden = false; $('hn').focus({ preventScroll: true });
  $('names').onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { style = b.dataset.k; $('names').querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); } if (b.dataset.a === 'no') H.hidden = true;
    if (b.dataset.a === 'fold') { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = _('再点一次就收起来，里面的东西都留着'); return; } H.hidden = true; if (here === 2) await goRoom(1); if (here === 2) return; S.homes[2].gone = 1; kept = performance.now() + 2500; tell(api.saveHome({ id: 2, gone: 1 })); pops = []; await furnishRoom(styleNow(), true); say(_('收起来了，里面的东西都留着。菜单里随时能搬回来。'), 6000); }
  };
  $('names').onsubmit = async e => {
    e.preventDefault(); const name = $('hn').value.trim(); H.hidden = true; kept = performance.now() + 4000; S.homes ||= {};
    if (id) { S.homes[id] = { style: '', gone: 0, layout: {}, ...S.homes[id], name }; roomBar(); return tell(api.saveHome({ id, name })); }
    const layout = FRESH(); if (!await tell(api.saveHome({ id: 2, name, style, gone: 0 }))) return; S.homes[2] = { name, style, gone: 0, layout }; keepLayout(2); await furnishRoom(styleNow(), true); goRoom(2);
  };
}

/* 小摆设换台面：书桌、小桌、存储柜，还有钢琴、壁炉这些台面平的大件，一个一个轮着放，最后回到地上 */
const DOWN1 = new T3.Vector3(0, -1, 0);
function topOf(key, o, me, r) {
  ray.camera = cam; const b = bounds(o), all = [o, ...decorG.children.filter(x => x !== o && x !== me && L().decor.find(d => d.id === x.userData.decor)?.on === key)], cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, high = (x, z) => { ray.set(new T3.Vector3(x, 4.4, z), DOWN1); const h = ray.intersectObjects(all, true).find(h => h.object.isMesh && h.object.material?.type !== 'MeshBasicMaterial'); return h ? h.point.y : 0; }, tries = [];
  for (let x = b.min.x + r; x <= b.max.x - r + .001; x += .06) for (let z = b.min.z + r * .8; z <= b.max.z - r * .8 + .001; z += .06) { const y = high(x, z); if (y > .4 && y < 2) tries.push([x, y, z]); }
  // 高的台面先挑，同样高的挑靠中间的；四周都一样平才放得稳
  tries.sort((p, q) => Math.abs(p[1] - q[1]) > .05 ? q[1] - p[1] : Math.hypot(p[0] - cx, p[2] - cz) - Math.hypot(q[0] - cx, q[2] - cz));
  return tries.find(([x, y, z]) => [[r, 0], [-r, 0], [0, r * .8], [0, -r * .8], [r * .7, r * .6], [-r * .7, r * .6], [r * .7, -r * .6], [-r * .7, -r * .6]].every(([a, c]) => Math.abs(high(x + a, z + c) - y) < .03));
}
function hop(m) {
  const d = m.d, t = m.o.rotation.y; m.o.rotation.y = 0; const s = bounds(m.o).getSize(new T3.Vector3()); m.o.rotation.y = t; const r = Math.min(.3, Math.max(.1, Math.max(s.x, s.z) * .42)), list = [...['desk', 'table', 'cabinet'].filter(k => furn[k] && !away(k)).map(k => [k, furn[k]]), ...decorG.children.filter(o => { const q = L().decor.find(x => x.id === o.userData.decor); return o !== m.o && q && !q.wall && !q.on && isFloor(q); }).map(o => ['d' + o.userData.decor, o])], at = list.findIndex(x => x[0] === d.on);
  if (!decorOn(d.id)) for (let i = at + 1; i < list.length; i++) { const [k, o] = list[i], p = topOf(k, o, m.o, r); if (!p) continue; d.on = k; [d.x, d.y, d.z] = unxf(k, p); return landed(); }
  if (!d.on) return say(_('现在没有空着的台面。'), 3500); let q = null; for (let i = 0; i < 80 && !q; i++) { const a = i * 2.4, R1 = .25 * Math.sqrt(i), x = 1.6 + Math.cos(a) * R1, z = 3.2 + Math.sin(a) * R1; if (freeAt(x, z)) q = [x, z]; } d.on = ''; [d.x, d.z] = q || [1.6, 3.2]; d.y = .01; landed();
  function landed() { setDecor(m.o, d); stay = false; if (!arr) toolT = performance.now() + 7000; pops.push({ o: m.o, t: .1, d: .35 }); findBlocks(); keepLayout(); stir(1500); }
}

/* 给房间拍照：照现在的角度另画一张大的，下面留一条写名字。只在这台设备上画，不送到别处 */
let shotNo = 0; const shine = on => { R.shadowMap.enabled = sun.castShadow = on; scene.traverse(o => { for (const m of [o.material].flat()) if (m) m.needsUpdate = true; }); };
async function takeShot() {
  const no = ++shotNo, ids = new Set(picked); shot = ''; file = null; if (open === 'shot') panel('shot', true); await breathe(); await breathe();
  for (const id of ids) { const e = await picOf(id); for (let i = 0; i < 40 && e.src && !e.t.image; i++) await new Promise(r => setTimeout(r, 50)); } if (no !== shotNo || open !== 'shot') return;
  const [w, h] = shape === 'tall' ? [1104, 1244] : [1104, 1002], k = lite ? 1.4 : 1.6, base = S.items.find(i => i.id === L().view) && !ids.has(L().view), glass = sky.map(o => o.material.map), tone = sky.map(o => o.material.color.getHex()), hid = [mark, ...bits.map(b => b.h)].filter(o => o?.visible), quick = lite, old = { ...V }, look = sight || old; let pic;
  try {
    shooting = ids; pops.forEach(p => p.o.scale.setScalar(1)); pops = []; layThings(); hid.forEach(o => { o.visible = false; }); if (base) sky.forEach((o, i) => { o.material.map = K.view[i]; o.material.color.set('#ffffff'); }); if (quick) shine(true);
    R.setPixelRatio(k); R.setSize(w, h, false); /* 竖版站高一点看，方形平一点，整间房刚好放满。自己放大了看的，照放大的拍 */lens(w, h, 34, h - 68, shape === 'tall' ? .84 : .64); const near = look.z / still > 1.4, z = near ? look.z / still : 1, bw = B[1] - B[0], bh = B[3] - B[2]; cam.setViewOffset(w, h, B[0] + (near ? look.u : .5) * bw - w / z / 2, B[2] + (near ? look.v : .5) * bh - h / z / 2, w / z, h / z); R.render(scene, cam);
    const c = document.createElement('canvas'), g = c.getContext('2d'), css = K.css[night ? 'night' : 'day'], F = getComputedStyle(document.documentElement), head = F.getPropertyValue('--user') || 'sans-serif', cut = (t, px) => { while (t.length > 2 && g.measureText(t).width > px) t = t.slice(0, -2) + '…'; return t; }; c.width = 1200; c.height = h + 48 + 208; g.fillStyle = css[2]; g.fillRect(0, 0, c.width, c.height); g.fillStyle = F.getPropertyValue('--wall').trim() || css[0]; g.fillRect(48, 48, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 48, 48, w, h);
    g.fillStyle = css[1]; g.textBaseline = 'alphabetic'; g.font = `600 27px ${head}`; g.textAlign = 'right'; const mine = PRODUCT.by, side = g.measureText(mine).width; g.globalAlpha = .75; g.fillText(brand(), 1148, h + 48 + 98); g.fillText(mine, 1148, h + 48 + 142); g.globalAlpha = 1; g.textAlign = 'left'; g.font = `700 60px ${head}`; g.fillText(cut(S.room.roomName || _('小房间'), 1050 - side), 52, h + 48 + 100); g.font = `400 30px ${head}`; g.globalAlpha = .85; g.fillText(cut(_('和{0}住在这里', petName()), 1050 - side), 54, h + 48 + 150); pic = c;
  } catch (e) { console.error(e); } finally { shooting = null; if (quick) shine(false); hid.forEach(o => { o.visible = true; }); sky.forEach((o, i) => { o.material.map = glass[i]; o.material.color.set(tone[i]); }); Object.assign(V, old); layThings(); frame(); }
  if (no !== shotNo || open !== 'shot') return; if (!pic) return say(_('没拍成，再试一次。')); shot = pic.toDataURL('image/jpeg', .92); try { file = new File([await new Promise(r => pic.toBlob(r, 'image/jpeg', .92))], 'room.jpg', { type: 'image/jpeg' }); } catch {} if (no === shotNo && open === 'shot') panel('shot', true); snd.drop?.();
}
/* 手机桌面小组件用的一张小画：打开房间一会儿后，按平常的角度画一次。只存在这个空间里 */
const hexOf = c => '#' + new T3.Color(c).getHexString(); let faced = '';
function takeFace() {
  const k = [styleId, night, here, day(), new Date().getHours()].join(); if (k === faced || open || arr || flying || moving || pull || shooting || lost || document.hidden || halted || isOut()) return false; const old = { ...V }, w = 760, h = 540; let img = '';
  try { R.setPixelRatio(1); R.setSize(w, h, false); lens(w, h, 14, h - 28, .64); const bw = B[1] - B[0], bh = B[3] - B[2]; cam.setViewOffset(w, h, B[0] + bw / 2 - w / 2, B[2] + bh / 2 - h / 2, w, h); R.render(scene, cam); const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; g.fillStyle = hexOf(air()); g.fillRect(0, 0, w, h); g.drawImage(cv, 0, 0, w, h); img = c.toDataURL('image/jpeg', .84); } catch (e) { console.error(e); } finally { Object.assign(V, old); frame(); stir(); }
  if (img.length > 1000) { faced = k; api.saveFace({ img, wall: hexOf(air()), ink: hexOf(K.css[night ? 'night' : 'day'][1]), at: Date.now() }).catch(() => {}); } return true;
}
setInterval(() => { if (K && S.room.roomName) takeFace(); }, 25e3);
/* ---------- 每一帧 ---------- */
let last = 0; const back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
function step(now, dt) {
  const T = now / 1000; if (n !== +night) { n = Math.min(1, Math.max(0, n + (night ? 1 : -1) * dt * 1.2)); mood(); }
  if (drops?.visible && !calm) { const m = drops.material.map; m.offset.y = (m.offset.y + dt * drops.userData.v) % 1; }
  pops = pops.filter(p => { p.t += dt; const k = Math.min(1, Math.max(0, p.t / p.d)), s = Math.max(.001, back(k)); if (p.y) p.o.scale.set(1, s, 1); else p.o.scale.setScalar(s); return k < 1; });
  bits = bits.filter(s => { s.t += dt; const u = s.h.userData; if (s.t > 0) { s.h.position.addScaledVector(u.v, dt); u.v.y -= dt * (u.g || 0); } s.h.scale.setScalar(s.k); s.h.material.opacity = s.t < 0 ? 0 : Math.max(0, 1 - s.t / 1.1); if (s.t > 1.1) { s.h.removeFromParent(); s.h.material.dispose(); } return s.t <= 1.1; });
  newsStep(); holdStep(); roll(dt); if (cat.hold) { const a = cat.g.rotation.y, p = cat.g.position; yarn.position.set(p.x + Math.sin(a) * .72, .8, p.z + Math.cos(a) * .72); } if (flying) { fly(dt); p2(dt); } else live(dt, T); pose(calm ? 0 : T, dt); if (mark) { mark.update(); toolAt(); } if (now > sayT) $('say').hidden = true; idle(now); if (move) { move.t += dt; const k = curve(Math.min(1, move.t / .55)), { a, b } = move; Object.assign(V, { z: a.z * (b.z / a.z) ** k, u: L3(a.u, b.u, k), v: L3(a.v, b.v, k) }); if (k >= 1) move = null; view(); } else place(); swing(dt); R.render(scene, cam);
}
let hold = !!opts.hold, wasBusy = true; const busy = now => now < stirT || n !== +night || flying || move || pops.length || bits.length || rolling || act || acts.length || jobs.length || held?.m || fingers.size || cat.joy > 0 || cat.eat > 0 || cat.trick >= 0 || Math.abs(cat.w - cat.wT) > .02 || Math.abs(cat.z - cat.zT) > .02;
/* 省力模式里，两张画之间至少留出画一张的时间给别的事；没有动静就只看看时间，不画 */
const loop = now => {
  if (asideFor.file || asideFor.away) { halted = true; return; }
  const b = !lite || busy(now), dt = Math.min(lite ? .2 : .05, (now - last) / 1000); if (b || wasBusy) { pace(now - last); last = now; step(now, dt); } else { if (now > sayT) $('say').hidden = true; idle(now); last = now; } wasBusy = b;
  if (hold) return; if (!lite) requestAnimationFrame(loop); else if (b) setTimeout(() => requestAnimationFrame(loop), Math.min(400, performance.now() - now)); else asleep = setTimeout(() => { asleep = 0; loop(performance.now()); }, 500);
};
for (const t of ['pointerdown', 'pointerup', 'click', 'keydown', 'wheel', 'input']) addEventListener(t, () => stir(700), { capture: true, passive: true });

/* ---------- 操作 ---------- */
const ray = new T3.Raycaster(), hit = e => { ray.setFromCamera(new T3.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2), cam); for (const h of ray.intersectObjects(hits, true)) { if (h.object.isSprite || h.object.material?.type === 'MeshBasicMaterial') continue; let o = h.object; while (o) { if (o.userData.hit !== undefined) return o.userData.hit; o = o.parent; } return ''; } return ''; };
let gone = 0, down = null, tap = null, tapT = 0, pressT = 0; const spotAt = e => { const v = new T3.Vector3(); return aim(e.clientX, e.clientY).ray.intersectPlane(new T3.Plane(new T3.Vector3(0, 1, 0), -.21), v) ? [Math.min(4.9, Math.max(-3.2, v.x)), Math.min(4.9, Math.max(-2.7, v.z))] : null; };
cv.addEventListener('contextmenu', e => e.preventDefault()); const fingers = new Map(), pair = () => { const [a, b] = [...fingers.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), r: Math.atan2(b.y - a.y, b.x - a.x) }; }; let two = null;
const spin = t => { turn = Math.max(-.42, Math.min(.42, t)); frame(); }, resting = () => document.body.classList.contains('rest'), leaveRest = () => { document.body.classList.remove('rest'); glide({ z: still, ...HOMEV() }); };
cv.onpointerdown = e => { move = null; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch {} if (fingers.size === 2) { letSlide(null); if (held) { if (held.m) letGo(); held = null; } down = null; two = { ...pair(), t: turn, far: 0 }; return; } if (fingers.size > 2 || (arr && grab(e))) return; if (sel && !arr) { const o = sel.o; if (grab(e) && sel.o === o) return; held = null; pickUp(null); gone = 1; } else gone = 0; down = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, t: turn, t1: performance.now(), m: 0, c: arr ? '' : hit(e), p: 0, d: 0, far: 0, v: [0, 0] }; if (down.c === 'cat' && !resting()) { const d = down; clearTimeout(pressT); pressT = setTimeout(() => { if (down === d && !d.m) { d.long = 1; tap = null; navigator.vibrate?.(12); panel('cat'); } }, 480); } else if (!arr && !flying && !resting() && down.c !== 'yarn' && down.c !== 'bowl' && down.c !== 'gift') { const d = down, q = { clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId }; clearTimeout(pressT); pressT = setTimeout(() => { if (down === d && !d.m && !flying && fingers.size === 1 && lift1(q)) { down = null; shut(); menu(false); } }, 480); } };
cv.onpointermove = e => {
  const f = fingers.get(e.pointerId); if (f) { f.x = e.clientX; f.y = e.clientY; }
  if (two) { if (fingers.size < 2) return; const q = pair(); let r = q.r - two.r; r = Math.atan2(Math.sin(r), Math.cos(r)); if (Math.abs(r) > .3) two.far = 1; if (two.far) spin(two.t + r * .8); pan(q.x - two.x, q.y - two.y); zoom(V.z * q.d / Math.max(20, two.d), q.x, q.y); two.x = q.x; two.y = q.y; two.d = q.d; return; }
  if (held) return drag(e); if (!down) return cv.classList.toggle('on', !!hit(e)); if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) down.m = 1; if (!down.m) return; if (down.c === 'cat') { if (down.long) return; const s = Math.hypot(e.clientX - down.px, e.clientY - down.py); down.far += s; down.px = e.clientX; down.py = e.clientY; if (!down.p && down.far > 24) { down.p = 1; pet('stroke'); } else if (down.far > 320) { down.far = 30; pet('stroke'); } return; }
  if (down.c === 'yarn' && !flying) { const q = spotAt(e), t = performance.now(); if (!q) return; if (!down.p) { down.p = 1; queue(); rolling = null; } else { const k = Math.max(8, t - down.t0); down.v = down.v.map((v, i) => v * .5 + (q[i] - down.q[i]) / k * 500); } down.q = q; down.t0 = t; yarn.position.set(q[0], .45, q[1]); return; }
  if (tall || V.z > 1.05) slidePan(e.clientX - down.px, e.clientY - down.py); else spin(down.t - (e.clientX - down.x) / W * 1.6); down.px = e.clientX; down.py = e.clientY;
};
const toss = d => { const still1 = performance.now() - d.t0 > 90, [x, z] = d.q, q = still1 ? [x, z] : [x + d.v[0] * .45, z + d.v[1] * .45], to = [Math.min(4.7, Math.max(-3, q[0])), Math.min(4.7, Math.max(-2.5, q[1]))]; let k = 1; while (k > 0 && !freeAt(x + (to[0] - x) * k, z + (to[1] - z) * k)) k -= .1; pet('play', [x + (to[0] - x) * Math.max(0, k), z + (to[1] - z) * Math.max(0, k)]); };
const lift = e => { clearTimeout(pressT); fingers.delete(e.pointerId); if (two) { if (!fingers.size) two = null; return true; } return false; };
cv.onpointercancel = e => { lift(e); if (held) { if (held.m) letGo(); held = null; } if (down?.p && down.c === 'yarn') toss(down); letSlide(null); down = null; };
// 长按宠物后面板已经在手指底下打开，松手时浏览器还会补一次点击，正好落在“关上”上就会马上关掉，所以这一下不算
let longUp = -1e9; addEventListener('click', e => { if (performance.now() - longUp < 350) { longUp = -1e9; e.preventDefault(); e.stopPropagation(); } }, true);
cv.onpointerup = e => {
  if (lift(e)) return; if (held) return letGo(); const d = down; down = null; if (d?.long) longUp = performance.now(); if (!d || d.long) return; if (d.m) return d.c === 'yarn' && d.p ? toss(d) : letSlide(d, e); if (arr) return pickUp(null); if (gone) { gone = 0; return; } if (resting()) return leaveRest(); const now = performance.now(), x = e.clientX, y = e.clientY;
  if (tap && now - tap.t < 330 && Math.hypot(x - tap.x, y - tap.y) < 34) { clearTimeout(tapT); tap = null; return closer(e); }
  const k = hit(e); tap = { t: now, x, y }; if (['cat', 'yarn', 'bowl'].includes(k)) { tap = null; return use(k); } clearTimeout(tapT); const some = open || !$('menu').hidden; tapT = setTimeout(() => { if (k && !some) use(k); else { const floor = !some && !k && onFloor(e); shut(); menu(false); if (floor) come(...floor); else if (!some) names(); } }, 260);
};
const onFloor = e => { const h = aim(e.clientX, e.clientY).intersectObjects(hits, true).find(x => !x.object.isSprite && x.object.material?.type !== 'MeshBasicMaterial'); return h && h.point.y < .3 ? [h.point.x, h.point.z] : null; };
function closer(e) { if (V.z > still * 1.35) return glide({ z: still, ...HOMEV() }); const p = aim(e.clientX, e.clientY).intersectObjects(hits, true)[0]?.point; if (p) lookTo(p, near() * 2.1); }
cv.addEventListener('wheel', e => { e.preventDefault(); move = null; zoom(V.z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX, e.clientY); }, { passive: false });
$('open').onclick = () => menu(true); $('whole').onclick = () => { menu(false); turn = 0; frame(); glide({ z: 1, u: .5, v: .5 }); }; $('menu').addEventListener('pointerdown', busyMenu); $('menu').addEventListener('input', busyMenu); $('menu').addEventListener('focusin', busyMenu);
$('homes').onclick = $('rooms').onclick = roomClick; $('sub').onclick = $('places').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (k) panel(k); };
$('snap').onclick = () => { panel('shot'); takeShot(); };
$('langs').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k || k === LANG) return; speak(k); S.room.lang = S.room.tongue = k; ui(); if (arr) shelfRow(); again(); tell(api.setRoom({ lang: k, tongue: k })); };
$('skin').onclick = () => { const o = $('styles').hidden; $('styles').hidden = !o; $('skin').setAttribute('aria-expanded', o); };
const hear = k => { heard[k] = !heard[k]; snd.set({ [k]: heard[k] }); snd.wake(); $(k).setAttribute('aria-checked', heard[k]); if (k === 'fx' && heard.fx) snd.meow(); if (snd.apple && heard.fx && !heard.music) say(_('只开叫声时，手机静音就听不见。开着音乐就不受影响。'), 6000); tell(api.setRoom({ [k]: heard[k] ? '1' : '0' })); }; $('music').onclick = () => hear('music'); $('fx').onclick = () => hear('fx');
for (const t of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, () => snd.wake(), true); // iPhone 只认 touchend 和 click
addEventListener('keydown', e => { if (e.key !== 'Escape' || !$('hello').hidden) return; if (!$('menu').hidden) { menu(false); $('open').focus(); } else if (open) { shut(); $('open').focus(); } });
$('tags').onclick = e => { const k = e.target.dataset.k; if (k === 'cat') panel('cat'); else if (k) use(k); }; $('light').onclick = flip; $('deco').onclick = () => arrange(!arr); $('tray').onclick = $('tool').onclick = arrClick;
$('styles').onclick = async e => { const b = e.target.closest('button'), k = b?.dataset.k; if (!k || flying || k === styleId) return; shut(); pops = []; await furnishRoom(k); $('st-' + k)?.focus({ preventScroll: true }); if (styleId === k) { say(_('换好了，你的东西一样没少。')); setStyle(k); } };
$('drop').onsubmit = e => { e.preventDefault(); const t = $('text').value.trim(); if (!t) { say(_('先写点什么，或者贴一个网址。')); return $('text').focus(); } $('text').value = ''; $('text').blur(); const c = codeIn(t); if (c) { menu(false); return codeEntry(c); } drop({ text: t }); };
/* 拖进房间的东西：一张照片挂上墙，别的文件和一次好几个都进存储柜。柜子开着时，什么都进柜子 */
const isPic = f => f.type.startsWith('image/'), bringIn = l => { if (open === 'box' && l.length === 1 && isPic(l[0])) return snapIn(l[0]); if (open === 'files') return takeFiles(l); const p = l.filter(isPic), rest = l.filter(f => !isPic(f)); if (p.length) hangAll(p); if (rest.length) takeFiles(rest); };
/* 整张缩小，不裁。最长的一边 1400，存得下就行；原图请用户自己留着，或者放进存储柜 */
async function whole(f) { const b = await createImageBitmap(f), c = document.createElement('canvas'); let side = 1400, s = ''; for (; side > 500; side *= .8) { const k = Math.min(1, side / Math.max(b.width, b.height)); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); for (let q = .82; q > .5; q -= .12) { s = c.toDataURL('image/jpeg', q); if (s.length <= 29e4) { b.close(); return s; } } } throw Error('too big'); }
const offWall = off => { for (const i of S.items) if (off?.includes(i.id)) i.up = 0; };
/* 一张照旧接住、挂上。一次好几张：前 6 张上墙（用户自己摆过位置的不动，少挂几张），其余直接进存储柜的图片里 */
async function hangAll(l) {
  if (!l.length) return; if (l.length === 1) { try { drop({ photo: await whole(l[0]) }); } catch (e) { console.error(e); say(_('这张照片打不开，换一张试试。')); } return; }
  shut(); menu(false); const up = [], room = Math.max(1, WALL - at('wall').filter(i => L().photo[i.id]).length); let kept1 = 0, bad = 0; for (let i = 0; i < l.length; i++) { say(_('正在收照片，{0} / {1}', i + 1, l.length), 60000); try { const src = await whole(l[i]), r = await api.dropItem({ photo: src, day: day(), shelf: up.length >= room }); offWall(r.off); if (r.item.up) { S.items.push(r.item); await setPic(r.item.id, src); if (here === 2) hangHere(r.item.id); up.push(r.item); } else kept1++; } catch (e) { console.error(e); bad++; } }
  cab = null; const last = [up.length ? _('{0} 张挂上墙了。', up.length) : '', kept1 ? _('另外 {0} 张收进了存储柜的图片里。', kept1) : '', bad ? _('有 {0} 张打不开，没有放进来。', bad) : ''].filter(Boolean).join(LANG === 'en' ? ' ' : ''); if (!up.length) { layThings(); return say(last, 7000); } sayT = 0; up.forEach((it, i) => carry(it, null, i === up.length - 1 ? last : '')); wake();
}
let picOn = null, picFrom = ''; const openPic = it => { if (!it) return; picFrom = open; picOn = it; picOf(it.id).then(() => { if (open === 'pic') again(); }); panel('pic'); };
const picPage = () => { const i = picOn, up = i.up !== 0; return `<h2><button class="back" data-a="picback" aria-label="${_('返回')}">‹</button>${esc(i.title || i.text || _('照片'))}</h2>${pics.get(i.id)?.src ? `<img class="found" alt="${esc(i.title || i.text || _('照片'))}" src="${esc(pics.get(i.id).src)}">` : `<p class="sheet">${_('正在打开…')}</p>`}<p><small>${esc(_('{0}放进来的', new Date(i.at + 'T00:00:00').toLocaleDateString(TAG[LANG], { year: 'numeric', month: 'long', day: 'numeric' })))}</small></p>${up ? btn('shelve', _('收进存储柜'), `data-i="${i.id}"`) : btn('hang', _('挂上墙'), `data-i="${i.id}"`, 'big')}${btn('view', L().view === i.id ? _('窗外换回来') : _('放到窗外'), `data-i="${i.id}"`)}${btn('del', _('拿掉'), `data-i="${i.id}"`)}`; };
/* 从存储柜挂上墙，或者从墙上收进存储柜 */
async function hang(it, on) { const r = await tell(api.hangPhoto({ id: it.id, on })); if (!r) return; offWall(r.off); const own = S.items.find(x => x.id === it.id) || it; own.up = it.up = on ? 1 : 0; if (!S.items.includes(own)) { S.items.push(own); S.items.sort((a, b) => a.id - b.id); } cab = null; if (!on) { layThings(); if (open === 'pic') { picOn = own; panel('pic', true); } else again(); return say(_('收进存储柜的图片里了。'), 3500); } shut(); await picOf(own.id); if (here === 2) hangHere(own.id); carry(own, null, wordsFor(own, r.off)); }
// 选文件的框放在面板外面：从相机回来时面板可能重画过
$('infile').onchange = e => { const l = [...e.target.files]; e.target.value = ''; takeFiles(l); }; $('paperfile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; snapIn(f); };
$('photo').onclick = () => $('file').click(); $('file').onchange = e => { const l = [...e.target.files]; e.target.value = ''; hangAll(l.filter(isPic)); }; $('onefile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) onePic?.(f); };
addEventListener('paste', e => { const f = [...e.clipboardData.files][0]; if (f) { e.preventDefault(); bringIn([...e.clipboardData.files]); } }); addEventListener('dragover', e => { e.preventDefault(); document.body.classList.add('over'); }); addEventListener('dragleave', () => document.body.classList.remove('over'));
addEventListener('drop', e => { e.preventDefault(); document.body.classList.remove('over'); const f = [...e.dataTransfer.files], t = e.dataTransfer.getData('text').trim(); f.length ? bringIn(f) : t && drop({ text: t.slice(0, 2000) }); }); addEventListener('keydown', e => { if (e.key === 'Escape') { document.body.classList.remove('rest'); shut(); if (skipCard) skipCard(); else if (S.room.roomName) $('hello').hidden = true; } });
$('tray').addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'redeem') redeem(e.target); });
$('panel').addEventListener('input', e => { if (e.target.id === 'fq') { fq = e.target.value; fillFiles(); } });
$('petfile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; coatFrom(f); };
$('panel').addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'upload') { if (!$('myown').checked) { say(_('先勾一下：这是你自己做的。')); return $('myown').focus(); } return shareDo('send', { open: shareOpen, by: $('by').value.trim() }); } if (e.target.id === 'kin') { const id = e.target.dataset.k, name = $('kname').value.trim(), kind = $('kkind').value.trim(), was = kinOf(oneMade(id)), more = { ...(name ? { name } : {}), ...(kind && kind !== kinName(was) ? { animal: kind } : {}) }; const deep = !!zooAt; dip = ''; return changeMade({ id, ...more }).then(r => { if (!r) return; if (deep) { zooAt = kinOf(oneMade(id)).key; one = 'm:' + id; again(); } say(_('存好了。')); }); } if (e.target.id === 'make') { const t = $('idea').value.trim(); return t ? askMade(t) : $('idea').focus(); } if (e.target.id === 'keep') return keepPaper(); if (e.target.id === 'wishes') { const t = $('wish').value.trim(); return t ? sendWish(t, $('reply').value.trim(), 0, e.target.querySelector('.big')) : $('wish').focus(); } if (e.target.id === 'city') { const t = $('where').value.trim(); return t ? skySet(t) : $('where').focus(); } if (e.target.id === 'fname') renameFile($('fn').value.trim()); if (e.target.id === 'add') { const t = $('what').value.trim(); if (t) drop({ text: t, place: 'box', due: $('when').value ? $('when').value + ($('time').value ? ' ' + $('time').value : '') : '' }); else $('what').focus(); } if (e.target.id === 'stick') { const t = $('line').value.trim(); if (t) drop({ text: t, place: 'board' }); else $('line').focus(); } });
$('panel').addEventListener('change', e => {  if (e.target.id === 'remindat') { if (e.target.value) { S.room.remindAt = e.target.value; tell(api.setRoom({ remindAt: e.target.value })); again(); } return; } if (e.target.id === 'fsort') { moveFile(e.target.value); return; } const v = +e.target.dataset.v; if (v) { e.target.checked ? picked.add(v) : picked.delete(v); takeShot(); } const { s, f, on: sw } = e.target.dataset; if (sw) { keepSkill(sw, { on: e.target.checked ? 1 : 0 }).then(again); } if (s) { const v = e.target.type === 'checkbox' ? e.target.checked ? '1' : '0' : e.target.value; if (v || f !== 'time') keepSkill(s, { set: { [f]: v } }); } if (e.target.id === 'allskills') { S.room.skills = e.target.checked ? '1' : '0'; tell(api.setRoom({ skills: S.room.skills })); } if (e.target.id === 'roam') { S.room.roam = e.target.checked ? '1' : '0'; tell(api.setRoom({ roam: S.room.roam })); } if (e.target.id === 'auto') { S.room.auto = e.target.checked ? '1' : '0'; tell(api.setRoom({ auto: S.room.auto })); } });
$('panel').onclick = async e => {
  if (e.target.id === 'ver' && ++taps === 5) return panel('about', true);
  const b = e.target.closest('button'); if (!b) return; if (b.id === 'x') return shut(); if (b.dataset.a === 'keep-name' && open === 'news') { copied = 0; shut(); if (news.sample) setTimeout(() => { news = { at: 0, state: '', version: '', say: {} }; if (!open) thanks(true); }, 1200); return; } const { a, i, k } = b.dataset, it = S.items.find(x => x.id === +i) || cab?.shots?.find(x => x.id === +i); if (a === 'pic') return openPic(it); if (a === 'hang') return hang(it, true); if (a === 'shelve') return hang(it, false); if (a === 'hangfile') { const e = seenFile.get(k); shut(); return hangAll([e.blob]); } if (a === 'oldpics') { panel('files'); fsort = 'pic'; fmost = 200; return panel('files', true); } if (a === 'picback') { if (picFrom === 'files') { panel('files'); fsort = 'pic'; return panel('files', true); } return panel('wall'); }
  if (a === 'book') { list = false; book = k; page = null; panel('shelf'); } if (a === 'prev') flipTo(-1); if (a === 'next') flipTo(1); if (a === 'kept') { list = true; panel('shelf'); } if (a === 'see') { list = false; book = k; panel('shelf'); page = +b.dataset.n; panel('shelf', true); $('panel').scrollTop = 0; } if (a === 'backup') { saved = !saved; panel('cat', true); }
  if (a === 'fav') { const on = !favs().includes(k); S.favs = on ? [...favs(), k] : favs().filter(f => f !== k); panel('shelf', true); tell(api.setFav({ key: k, on })); } if (a === 'today') { page = null; panel('shelf'); } if (a === 'ding') { snd.trial(+k).catch(e => String(e.name || e)).then(async e => { heardAs = await snd.state() + (e ? ' · ' + k + ': ' + e : ''); const o = $('heard'); if (o) o.textContent = heardAs; }); return; } if (a === 'go') panel(k); if (a === 'pat' || a === 'feed' || a === 'play') pet(a); if (a === 'copy') { const q = b.parentNode.querySelector('q'); try { await navigator.clipboard.writeText(q.textContent); b.textContent = _('复制好了'); } catch { getSelection().selectAllChildren(q); b.textContent = _('已选中，请长按复制'); } } if (a === 'tocode') return codeEntry(); if (a === 'callhome') { shut(); callHome(); } if (a === 'sendout') sendOut(); if (a === 'tour') { if (here === 2) await goRoom(1); return tour(); } if (a === 'place') { shut(); const o = placePiece(k); if (o) { sparks(new T3.Vector3(o.x, .5, o.z)); say(_('放好了。按住它就能挪地方。'), 5000); } } if (a === 'more') { more = !more; panel('cat', true); } if (a === 'claim') { b.disabled = true; claim(+k); } if (a === 'prize') { b.disabled = true; await prizeClick(k); b.disabled = false; } if (a === 'keep-name') shut(); if (a === 'names') return k === 'pet' ? openPets().then(() => panel('make')) : hello(false); if (a === 'photo') $('file').click();

  if (a === 'do') { b.disabled = true; await runSkill(k, 'tap'); if (b.isConnected && !stateOf(k).busy) b.disabled = false; } if (a === 'skill') { act1 = k; peek = false; panel('skill'); sawSkill(k); } if (a === 'peek') { peek = true; panel('skill', true); } if (a === 'gone' || a === 'ungone') { await keepSkill(k, { gone: a === 'gone' ? 1 : 0 }); again(); }
  if (a === 'shoot') { panel('shot'); takeShot(); } if (a === 'shape') { shape = k; takeShot(); } if (a === 'share') navigator.share({ files: [file] }).catch(() => {});
  if (a === 'view') { L().view = L().view === +i ? 0 : +i; if (it && !S.items.includes(it)) S.items.push(it); windowView(); keepLayout(); panel(open === 'pic' ? 'pic' : 'wall', true); say(L().view ? _('窗外换成你的风景了。') : _('窗外换回来了。'), 2600); }
  if (a === 'hanghere') { hangHere(+i); layThings(); panel('wall', true); say(_('挂到{0}了。', homeName(here)), 2600); }
  if (a === 'read') { const r = await tell(api.readBook({ book, day: day() })); if (r) { S.books[book] = r.at; proud(r); cat.joy = 1.4; hearts(4); say(_('读完了。我也听到了。'), 3500); } }
  if (a === 'talk') { b.disabled = true; const cut = k.lastIndexOf('-'), en = bookIn(k.slice(0, cut)).e[+k.slice(cut + 1)]; if (await tell(api.explain({ key: k, title: en[0], who: en[1], text: en[2].join('\n').slice(0, 1800) }))) { S.talks[k] = { busy: 1, text: '' }; again(); wake(); } }
  if (a === 'done' || a === 'undone') { it.done = a === 'done' ? 1 : 0; tell(api.editItem({ id: it.id, done: it.done })); layThings(); again(); if (it.done) { say(_('好，这件办完了。'), 2500); cat.joy = 1.2; } }
  if (a === 'del') { undo = it; S.items = S.items.filter(x => x !== it); tell(api.removeItem({ id: it.id })); if (cab?.shots) cab.shots = cab.shots.filter(x => x.id !== it.id); if (open === 'pic') panel('wall'); layThings(); again(); } if (a === 'undo' && undo) { const u = undo; undo = null; S.items.push(u); S.items.sort((x, y) => x.id - y.id); tell(api.removeItem({ id: u.id, back: true })); layThings(); again(); }
  if (a === 'box') { const was = spots().get(it.id); it.to = 'box'; it.due = findDue(it.text, day()); tell(api.editItem({ id: it.id, to: 'box', due: it.due })); shut(); carry(it, was ? new T3.Vector3(...was.p) : null, wordsFor(it)); }
  if (a === 'help') { if (await tell(api.askButler({ id: it.id, day: day() }))) { it.busy = 'help'; again(); say(_('交给我。'), 2200); wake(); } }
  if (a === 'paper') return $('paperfile').click(); if (a === 'nopaper') { sheet = null; return panel('box'); } if (a?.startsWith('letter-')) return letterSet(a === 'letter-on'); if (a?.startsWith('news-')) return newsSet(a.slice(5)); if (a === 'leaf') { book = k; list = false; return panel('shelf'); } if (a?.startsWith('remind-')) return remind(a === 'remind-on');
  if (a === 'seepaper') { if (papers.has(it.id)) papers.delete(it.id); else { b.disabled = true; const r = await tell(api.getPhoto({ id: it.id })); if (r?.src) papers.set(it.id, r.src); } return again(); }
  if (a === 'reload') return location.reload();
  if (['sgo', 'sback', 'sopen', 'sdo', 'mtab', 'dip', 'idea', 'cphoto', 'coat', 'clook', 'ctone', 'zoo', 'one', 'newone', 'voice', 'cdrop', 'csave', 'wear', 'cedit', 'cgone', 'mkeep', 'medit', 'mtone', 'mback', 'mundo', 'mgone', 'mput'].includes(a)) return makeClick(a, k);
  if (a?.startsWith('cal-')) return calClick(a.slice(4), b);
  if (a?.startsWith('work-')) return workClick(a.slice(5), b); if (a === 'sky-off') return skySet(''); if (a === 'wish-again') { const w = wishes[+i]; return w && sendWish(w.text, '', w.at, b); }
  if (a?.startsWith('f-')) return fileClick(a.slice(2), k, b);
  if (a === 'wipe') { faces = null; api.wipe(); if (opts.seed) api.seed(opts.seed); S = await api.getRoom({}); giftLv = -1; shut(); layThings(true); ui(); hello(true); }
};
addEventListener('resize', () => frame()); document.addEventListener('visibilitychange', () => { snd.sleep(document.hidden); if (document.hidden) $('panel').querySelector('video')?.pause(); aside('away', document.hidden); if (lost) lost = performance.now(); if (!document.hidden) sync(); });
/* 立体画面被系统收走：还回来就自己重画；一直不还，就重新打开这一页。正在放文件、正在打字时不自动打开，只给按钮 */
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = performance.now(); });
cv.addEventListener('webglcontextrestored', () => { lost = 0; $('stuck').hidden = true; sun.shadow.map?.dispose(); sun.shadow.map = null; shineOn(); frame(); stir(2000); });
$('stuck').querySelector('button').onclick = () => location.reload();
setInterval(() => {
  unstick(); const now = performance.now(); if (halted) { if (now > sayT) $('say').hidden = true; idle(now); } if (!lost || document.hidden || now - lost < 6000 || !$('stuck').hidden) return;
  $('stuck').hidden = false; let t = 0; try { t = +sessionStorage.getItem('shijian-again') || 0; if (sending.length || $('text').value || Date.now() - t < 12e4) return; sessionStorage.setItem('shijian-again', Date.now()); } catch { return; } location.reload();
}, 1000);
await openPacks(); await readMade(); await breathe();
await Promise.all([readCal(), readWork(), readSky(), freshNews(true)]); petToy(); snd.pet(petCall(kindOf())); await furnishRoom(styleNow(), true); if (S.room.kind && S.room.kind !== kindOf()) setTimeout(() => say(_('原来那只宠物的文件不见了，先由小猫看家。'), 8000), 9000); findBlocks(); frame(); await breathe(); if (R.compileAsync) await Promise.race([R.compileAsync(scene, cam), new Promise(r => setTimeout(r, 4000))]).catch(() => {}); R.render(scene, cam); stir(3000); $('load').remove(); if (!S.room.roomName) hello(true); else { const c = openBox().filter(i => i.due.startsWith(day())).length + calItems(day()).filter(e => e.due.startsWith(day())).length, t = S.pet.day === day() ? S.pet : {}; setTimeout(freshCal, 5000); setTimeout(freshSky, 1500); setTimeout(whenFree, 14000, tellRain); const up = justUpdated(); if (up) setTimeout(() => { if (!isOut() && !flying && !open) thanks(); }, 1800); else setTimeout(freshNews, 9000); say(letterNew() ? _('有你的一封信，在门口。') : c ? _('回来啦。今天盒子里有 {0} 件事。', c) : t.pat ? _('回来啦。') : _('回来啦。今天还没摸我呢。'), 8000); if (isOut()) { vanish(); say(noteSays(), 8000); } else if (S.out && !S.out.seen) { say(_('我回来了！有东西给你看，点我。'), 9000); hearts(3); } mail(); if (!up && newsDue()) bringNews(true); if (opts.letter) { news = { ...sampleNews }; bringNews(true); } }
at('wall').forEach(i => picOf(i.id)); readBooks();  { const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; if (zone && S.room.zone !== zone) { S.room.zone = zone; api.setRoom({ zone }).catch(() => {}); } } readSkills().then(() => { if (abilities.length) setTimeout(async () => { const s = unseen()[0]; if (s) announce(s); else { await autoSkills('enter'); if (!unseen().length) autoSkills('daily'); } }, 9000); }); requestAnimationFrame(loop);
if (S.room.roomName) { names(6000); const s = keep1(STEP); if (s === 'photo') setTimeout(whenFree, 2500, () => askPhoto(() => {}, () => {})); else if (s) setTimeout(whenFree, 4000, () => tour(() => {})); }
const showWork = async w => { const r = await api.tryWork({ work: w }); if (!r.ok) return r; await readMade(); const t = oneMade(r.id); await makeClick('mput', r.id); shut(); let pic = picMade(t); for (let i = 0; i < 80 && pic === BLANK; i++) { await pause(100); pic = madePics[t.id]; } return { ok: true, why: [], pic }; };
return { showWork, goRoom, hop, get here() { return here; }, get moving() { return moving; }, L, snd, V, view, zoom, pose, cam,  menu, names, glide, closer, get tall() { return tall; }, get quality() { return ql; }, get lite() { return lite; }, arrange, putPiece, scr, scene, R, step, use, pet, drop, sync, get S() { return S; }, get flying() { return flying; }, cat, panel, flip, set hold(v) { hold = v; if (!v) requestAnimationFrame(loop); } };
}
