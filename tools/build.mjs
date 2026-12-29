// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// 把 web/ 合成两样东西：preview/index.html（浏览器里直接打开的小样）和 template/client/src/room/page.js（装进空间的页面）
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const root = new URL('..', import.meta.url).pathname, rd = f => readFileSync(root + 'web/' + f, 'utf8');
const { PRODUCT } = new Function(rd('name.js') + ';return { PRODUCT };')(), EN = PRODUCT.en;
// 写在 /*voice*/ 和 /*/voice*/ 之间是朗读包的程序，有朗读包时才放进去。reading 是 false 时整段拿掉
const cut = s => PRODUCT.reading ? s.replace(/\/\*\/?voice\*\//g, '') : s.replace(/\/\*voice\*\/[^]*?\/\*\/voice\*\//g, ''), CORE = ['name.js', 'lang.js', 'logic.js', 'works.js', 'keys.js', 'kitload.js', 'kits.js', 'books.js', 'hant.js', 'tales.js', 'cities.js', 'sounds.js', 'voices.js', 'sound.js', 'app.js'], DATA = ['kits.js', 'books.js', 'tales.js', 'sounds.js'];
const web = f => { let s = cut(rd(f)); if (f === 'lang.js' && !PRODUCT.reading) { const code = ['app.js', 'kitload.js'].map(x => cut(rd(x))).join(''); s = s.replace(/^.*(?:朗读|打开那本书就能听).*\n/gm, l => { const k = l.match(/^\s*"([^"]+)"/)?.[1]; return k && !code.includes(k) ? '' : l; }); } if (f === 'name.js' && !PRODUCT.reading) s = s.replace(/^ *reading: false,.*\n/m, ''); if (f === 'lang.js' && !PRODUCT.reading) s = s.replace(/^ *\/\/ 朗读\n/m, ''); return s; };
// 发出去的页面都压缩过。esbuild 从这个文件夹或 NODE_DEPS 指的文件夹里找
const { transformSync } = createRequire((process.env.NODE_DEPS || root) + '/')('esbuild'), squeeze = code => transformSync(code, { minify: true, charset: 'utf8', legalComments: 'none' }).code.trim().replace(/\n/g, '\\n');
const own = '// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ 。授权见 LICENSES.md，请勿删改。\n';
const css = rd('fonts.css') + cut(rd('page.css')), html = rd('page.html').trim(), core = CORE.map(web).join('\n');
mkdirSync(root + 'preview', { recursive: true }); mkdirSync(root + 'template/client/src/room', { recursive: true }); mkdirSync(root + 'template/server/src', { recursive: true });
copyFileSync(root + 'web/three.min.js', root + 'preview/three.min.js'); copyFileSync(root + 'web/three.min.js', root + 'template/client/src/room/three.min.js');
writeFileSync(root + 'preview/room.js', own + squeeze(`const makeRoom = (() => {\n${core}\n${web('api-local.js').replace('/*WORKS*/null', () => JSON.stringify({ pet: JSON.parse(readFileSync(root + 'making/rabbit.json', 'utf8')), style: JSON.parse(readFileSync(root + 'making/mint.json', 'utf8')) }))}\nreturn { room, localApi };\n})();`) + '\n');
writeFileSync(root + 'preview/index.html', `<!DOCTYPE html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<title>拾间 · ${EN} 小样</title>\n<meta name="description" content="一间立体的私人小房间。宠物管家在屋里走来走去，可以摸头、喂食、每天打卡；照片墙、便签墙、待办盒子和书架各有用处，书架上有唐诗、宋词、论语、英语和两本英文书，每天一则。界面有简体、繁体和英文。家具、照片和小饰品都能拖动。可以切换江南书房、奶油公寓、太空小舱三种风格。这是浏览器小样，东西只存在自己的浏览器里。">\n<style>${css}</style></head><body>\n${html}\n<script src="three.min.js"></script><script src="room.js"></script>\n<script>${rd('preview.js')}</script>\n</body></html>\n`);
{ // 装进空间的页面不压缩，谁都能打开来看：程序在 page.js，图、声音、书和样式各放一个文件
  const room = root + 'template/client/src/room/', out = (name, note, files) => { const code = files.map(web).join('\n'), names = [...code.matchAll(/^const (\w+) =/gm)].map(m => m[1]); writeFileSync(room + name, `${own}// ${note}\n${code}\nexport { ${names.join(', ')} };\n`); return `import { ${names.join(', ')} } from "./${name}";\n`; };
  const data = out('art.js', 'Data only: the furniture, pets and ornaments. 只有数据：家具、宠物和饰品的造型。', ['kits.js']) + out('sounds.js', 'Data only: ten short recordings of a cat and a dog, as MP3 in base64. Nothing is downloaded. 只有数据：猫和狗的十段录音，不用下载。', ['sounds.js']) + out('books.js', 'Data only: the books on the shelf and the pet\'s stories. 只有数据：书架上的书和宠物讲的小故事。', ['books.js', 'tales.js']);
  writeFileSync(room + 'style.js', `${own}// Data only: the styles and the fonts. 只有数据：样式和字体。\nexport const css = ${JSON.stringify(css)};\n`);
  writeFileSync(room + 'page.js', `${own}// The room's page. It talks only to this space's own actions (api.…) and to no other address. All sounds are in sounds.js.\n// 房间的页面。只和这个空间自己的动作说话，不连别的网址。声音全在 sounds.js 里。\nimport * as THREE_NS from "./three.min.js";\n${data}export { css } from "./style.js";\nconst NS = /** @type {any} */ (THREE_NS), THREE = NS.Scene ? NS : NS.default && NS.default.Scene ? NS.default : globalThis.THREE;\nexport const html = ${JSON.stringify(html)};\nconst ROOM = (() => {\n${CORE.filter(f => !DATA.includes(f)).map(web).join('\n')}\nreturn { room };\n})();\nexport const { room } = ROOM;\n`);
}
{ // 服务器那边验章用同一份公钥
  const f = root + 'template/server/src/privileged.ts', { KEYS, OLD, RELEASE } = new Function(rd('keys.js') + ';return { KEYS, OLD, RELEASE };')(), t = readFileSync(f, 'utf8'), n = t.replace(/^const KEYS: .*$/m, `const KEYS: Record<string, string> = ${JSON.stringify(KEYS)};`).replace(/^const RELEASE: .*$/m, `const RELEASE: Record<string, string> = ${JSON.stringify(RELEASE)};`).replace(/^const OLD: .*$/m, `const OLD: string[] = ${JSON.stringify(OLD)};`).replace(/^const SHOP: .*$/m, `const SHOP: string = ${JSON.stringify(PRODUCT.shop)};`).replace(/^const WISH: .*$/m, `const WISH: string = ${JSON.stringify(PRODUCT.wish)};`).replace(/^const NEWS: .*$/m, `const NEWS: string = ${JSON.stringify(PRODUCT.home && PRODUCT.home + '/releases/latest/download/' + PRODUCT.news)};`); if (!/^const NEWS: /m.test(t) || !/^const WISH: /m.test(t) || !/^const SHOP: /m.test(t) ||  !/^const KEYS: /m.test(t) || !/^const OLD: /m.test(t) || !/^const RELEASE: /m.test(t)) throw Error('privileged.ts'); if (n !== t) writeFileSync(f, n);
  const i = root + 'install/install.py', p = readFileSync(i, 'utf8'), q = p.replace(/^RELEASE = .*$/m, `RELEASE = ${JSON.stringify(RELEASE)}`).replace(/^SHOP = .*$/m, `SHOP = ${JSON.stringify(PRODUCT.shop)}`); if (!/^RELEASE = /m.test(p) || !/^SHOP = /m.test(p)) throw Error('install.py'); if (q !== p) writeFileSync(i, q);
}
writeFileSync(root + 'template/server/src/logic.js', '// 由 tools/build.mjs 从 web/logic.js 生成，不要在这里改。\n' + cut(rd('logic.js')) + '\n' + cut(rd('works.js')) + '\nexport { WORK, VOICES, checkWork, HOMES, addDays, newPet, petAct, bookRead, sortText, cleanCode, takeGift, earned, newOut, outing, mayGo, isOld, wallNow, wallAdd, sortFile, foundIn, BOX, CAL, MADE, checkMade, recolor };\n');
writeFileSync(root + 'template/server/src/skillpack.js', '// Not open source: see LICENSE-CLOSED.md or LICENSES.md. Do not change this file.\n' + squeeze(rd('skillpack.js') + '\nexport { openSkill, skillSet, skillNext, skillAsk, skillTime };') + '\n');
writeFileSync(root + 'template/server/src/skillpack.d.ts', `// 由 tools/build.mjs 生成。
type Three = { hans: string; hant: string; en: string };
export interface Skill { id: string; names: Three; say: Three; old: number; on: string[]; from: string; show: string; needs: string[]; time: string; max: number; set: { id: string; type: string; names: Three; options: { id: string; names: Three }[]; def: string }[]; ask: string; bank: Record<string, { out: string[]; tag: string }[]> }
type Saved = Record<string, string>;
export function openSkill(k: unknown, id: string): Skill;
export function skillSet(spec: Skill, saved: Saved): Saved;
export function skillNext(spec: Skill, saved: Saved, lang: string, i: number): string[];
export function skillAsk(spec: Skill, saved: Saved): string;
export function skillTime(t: string): string;
`);
writeFileSync(root + 'template/server/src/logic.d.ts', `// 由 tools/build.mjs 生成。
export interface Pet { love: number; streak: number; total: number; last: string; day: string; pat: number; feed: number; play: number; read: number; got: number[] }
export const HOMES: number;
export function addDays(day: string, n: number): string;
export function newPet(): Pet;
export function petAct(p: Partial<Pet>, kind: "pat" | "feed" | "play" | "read", day: string): { pet: Pet; gain: number; checked: boolean; up: boolean };
export function takeGift(p: Partial<Pet>, at: number): Pet;
export function earned(p: Partial<Pet>, id: string): boolean;
export function bookRead(b: { n: number; last: string } | undefined, day: string): { n: number; last: string };
export function cleanCode(v: string): string;
export interface Out { day: string; from: number; back: number; home: number; seen: number; early: number; kind: string; ref: string; told: number; have: string[] }
export function newOut(): Out;
export function outing(o: Partial<Out>, act: "look" | "go" | "call" | "seen", day: string, min: number, seed: string, may: boolean, olds: (number | string)[]): Out;
export const WALL: number;
export function wallNow(ids: number[], pinned: number[], hung: number[] | null): number[];
export function wallAdd(now: number[], id: number, pinned: number[]): number[];
export function mayGo(roam: string, p: Partial<Pet>, day: string): boolean;
export function isOld(i: { gone: number; done: number; url: string; to: string; at: string }, day: string): boolean;
export const CAL: { days: number; every: number; most: number };
export interface Part { shape: string; size: number[]; at: number[]; color: string; tilt?: number[]; round?: number; glow?: number }
export const MADE: { most: number; parts: number; tries: number; shapes: string[] };
export function checkMade(r: unknown, last?: boolean): { why: string[]; made: { name: string; on: string; parts: Part[] } | null };
export interface Work { nidoni: number; kind: 'thing' | 'pet' | 'style'; name: string; names?: Record<string, string>; [k: string]: unknown }
export const WORK: { kinds: string[]; size: number };
export const VOICES: Record<string, string>;
export function checkWork(r: unknown): { why: string[]; work: Work | null };
export function recolor(parts: Part[], from: string, to: string): Part[];
export const BOX: { step: number; most: number; play: number; days: number };
export type FileSort = "pic" | "doc" | "video" | "audio" | "other";
export function sortFile(name: string, type: string): FileSort;
export function foundIn(name: string, q: string): boolean;
export function sortText(text: string, day: string): { to: "board" | "box"; due: string; url: string };
`);
// 服务器从这两个文件拿的每个名字，都要有类型说明；漏了，用户那边第一次构建会失败
for (const n of ['logic', 'skillpack']) { const dir = root + 'template/server/src/', has = readFileSync(dir + n + '.d.ts', 'utf8'), js = readFileSync(dir + n + '.js', 'utf8'); for (const f of ['actions', 'butler', 'making', 'privileged', 'schema']) for (const m of readFileSync(dir + f + '.ts', 'utf8').matchAll(new RegExp(`import \\{([^}]+)\\} from "\\./${n}\\.js"`, 'g'))) for (const x of m[1].split(',').map(x => x.trim()).filter(Boolean)) { const id = x.replace(/^type /, '').split(' as ')[0]; if (!new RegExp(`export (declare )?(const|function|interface|type|class) ${id}\\b`).test(has)) throw new Error(`${n}.d.ts 少了 ${id} 的类型`); if (!x.startsWith('type ') && !new RegExp(`\\b${id}\\b`).test(js.slice(js.search(/export ?\{[^}]*\};?\s*$/)))) throw new Error(`${n}.js 没有给出 ${id}`); } }
writeFileSync(root + 'template/client/src/room/page.d.ts', '// 由 tools/build.mjs 生成。\nexport const css: string;\nexport const html: string;\nexport function room(api: unknown): Promise<unknown>;\n');
{ // 同名的函数后一个会悄悄盖掉前一个
  if (rd('app.js').match(/api\.demo/g)?.length !== 1) throw Error('真房间的 api 是代理，api.demo 永远是真的：是不是试玩版只看 DEMO');
  const seen = new Set(), twice = [...rd('app.js').matchAll(/^(?:async )?function (\w+)\(/gm)].map(m => m[1]).filter(n => seen.has(n) || !seen.add(n)); if (twice.length) throw Error('同名的函数：' + twice.join('、'));
}
{ // 界面上每一句都要有繁体和英文
  const { WORDS } = new Function(rd('lang.js') + ';return { WORDS };')(), code = web('app.js') + web('kitload.js'), miss = [...code.matchAll(/(?:_|told)\('([^']*[\u4e00-\u9fff][^']*)'/g)].map(m => m[1]).filter(k => !(WORDS[k]?.length === 2 && WORDS[k].every(Boolean))); if (miss.length) throw Error('没有译文：' + miss.join(' | '));
}
console.log('ok', (core.length / 1024 | 0) + ' KB');
