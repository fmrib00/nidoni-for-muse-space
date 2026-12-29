// 由 tools/build.mjs 从 web/logic.js 生成，不要在这里改。
// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// 房间的规则：分类、日期、打卡、亲密度。网页和空间的服务器用同一份。
/* 亲密度的档位和礼物，要改数字只改这里。at 到几分；piece 摆进房间的东西；wear 穿在宠物身上；名字写的是猫的，狗的叫法和样子在 app.js；style 换得出来的一套房间；soon 还在准备，现在不能领 */
const GIFTS = [{ at: 10, level: '认识了', name: '猫耳小花盆', piece: 'love/pot' }, { at: 30, level: '熟悉', name: '小围巾', wear: 1 }, { at: 60, level: '亲近', name: '猫耳扶手椅', piece: 'love/chair' }, { at: 100, level: '默契', name: '任选一本新书', soon: 1 }, { at: 300, level: '一家人', name: '限定皮肤“树上猫窝”', style: 'nest' }];
/* 同一件东西最多摆几件，要改数字只改这里。小摆设 few 件；纪念品（礼物、出门捡到的、门牌）、放在地上的家具、挂墙的、和 one 里列的，各一件；整间房一共 all 件。旧房间里已经多摆的不动，只是不能再加 */
const MOST = { few: 3, all: 40, one: ['free/globe', 'free/fish', 'free/radio', 'free/horse', 'free/clock'], soft: ['free/cushion'], keep: ['love', 'finds', 'doorplate'] };
const mostOf = (piece, on) => MOST.soft.includes(piece) ? MOST.few : MOST.keep.includes(piece.split('/')[0]) || MOST.one.includes(piece) || on === 'floor' || on === 'wall' ? 1 : MOST.few;
/* 一共几间房。第一间就是原来那一间，存法不变；后面每间另存一份 */
const HOMES = 2;
const LEVELS = [[0, '初见'], ...GIFTS.map(g => [g.at, g.level])];
const PLACES = ['wall', 'board', 'box'];

/* 存储箱：按文件的种类和扩展名分成五类，不用问 Muse。大小的上限也只写在这里：step 是一次传多少（在真的 Muse 里一次 8 MB 能过，16 MB 不行），most 是一个文件最大多少，play 是在页面里打开的上限，再大的只给下载 */
const BOX = { step: 4 * 1048576, most: 500 * 1048576, play: 60 * 1048576, days: 30 };
const SORTS = { pic: /\.(jpe?g|png|gif|webp|heic|heif|bmp|svg|avif|tiff?|raw|dng)$/i, video: /\.(mp4|mov|m4v|webm|mkv|avi|3gp|wmv|mpe?g|ts)$/i, audio: /\.(mp3|m4a|aac|wav|flac|ogg|oga|opus|amr|aiff?|wma|midi?)$/i, doc: /\.(pdf|docx?|xlsx?|pptx?|txt|md|rtf|csv|tsv|epub|mobi|pages|numbers|key|odt|ods|odp|json|xml|html?|ics|vcf|log)$/i };
function sortFile(name, type) {
  for (const k in SORTS) if (SORTS[k].test(name)) return k;
  const t = String(type || ''); return t.startsWith('image/') ? 'pic' : t.startsWith('video/') ? 'video' : t.startsWith('audio/') ? 'audio' : /^text\/|pdf|word|excel|sheet|powerpoint|presentation|document|json|xml|epub/.test(t) ? 'doc' : 'other';
}
/* 日历：往后看几天，隔多久才自己再读一次（毫秒），一次最多记多少件 */
const CAL = { days: 14, every: 8 * 36e5, most: 60 };
/* 找文件：几个词都要有，大小写和全角半角不计较 */
const flat1 = s => String(s).normalize('NFKC').toLowerCase(), foundIn = (name, q) => flat1(q).split(/\s+/).filter(Boolean).every(w => flat1(name).includes(w));
const pad = n => String(n).padStart(2, '0');
const dayOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (day, n) => { const [y, m, d] = day.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d + n)); return t.toISOString().slice(0, 10); };
const weekday = day => (new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7; // 周一是 0
const levelOf = love => { let i = 0; while (i + 1 < LEVELS.length && love >= LEVELS[i + 1][0]) i++; return i; };
const newPet = () => ({ love: 0, streak: 0, total: 0, last: '', day: '', pat: 0, feed: 0, play: 0, read: 0, got: [] });

// 摸头、喂食、玩球，每样每天加 1，一天最多 3。重复做照样有反应，只是不再加。摸过头又喂过食就算打卡。
// 断了几天，天数从 1 重新算，亲密度不扣。
function petAct(p, kind, day) {
  p = { ...newPet(), ...p }; if (day > p.day) Object.assign(p, { day, pat: 0, feed: 0, play: 0, read: 0 });
  let gain = 0, checked = false;
  if (kind === 'read') p.read = 1; else { if (!p[kind]) gain = 1; p[kind]++; }
  if (p.pat && p.feed && p.last !== p.day) { p.streak = p.last === addDays(p.day, -1) ? p.streak + 1 : 1; p.last = p.day; p.total++; checked = true; }
  const before = levelOf(p.love); p.love += gain;
  return { pet: p, gain, checked, up: levelOf(p.love) > before };
}
const ready = p => GIFTS.filter(g => !g.soon && p.love >= g.at && !(p.got || []).includes(g.at));
/* 领礼物：分数够、准备好了、没领过，才记下来 */
// 养出来的皮肤，领到以前不出现，也换不上
const earned = (p, id) => { const g = GIFTS.find(x => x.style === id); return !g || (p?.got || []).includes(g.at); };
function takeGift(p, at) { p = { ...newPet(), ...p }; if (!ready(p).some(g => g.at === at)) throw new Error('This present cannot be taken yet.'); return { ...p, got: [...p.got, at] }; }
const streakNow = (p, day) => p.last === day || p.last === addDays(day, -1) ? p.streak : 0;

// 每本书有自己的进度：今天读过就停在这一则，明天才翻到下一则；没读就一直等着。
const bookRead = (b, day) => { b = b || { n: 0, last: '' }; return b.last === day ? b : { n: b.n + 1, last: day }; };

const NUM = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
function num(s) { if (/^\d+$/.test(s)) return +s; if (s === '十') return 10; const m = s.match(/^([二两三]?)十([一二三四五六七八九]?)$/); if (m) return (m[1] ? NUM[m[1]] : 1) * 10 + (m[2] ? NUM[m[2]] : 0); return NUM[s] ?? NaN; }
const N = '(\\d{1,2}|[一二两三四五六七八九十]{1,3})';
// 从一句话里找日期和时间；找不到就是空的
// 繁体先换成规则里用的简体字，长度不变
const SAME = Object.fromEntries('點点後后號号週周禮礼這这個个兩两過过開开線线樓楼關关會会見见還还買买約约記记別别醒醒預预飯饭餐餐復复診诊複复辦办訂订續续費费繳缴歸归單单聚聚園园'.match(/../g).map(x => [x[0], x[1]]));
const plain = t => t.replace(/[\u4e00-\u9fff]/g, c => SAME[c] || c);
/* 英文的日期：today, tomorrow, Friday, next Monday, in 3 days, Jan 5, 5 January, 7pm, 7:30 */
const WD = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], MO = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], MONTH = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?', COUNT = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, ten: 10 };
function findDueEn(t, day) {
  t = t.toLowerCase(); let d = '', m; const [Y] = day.split('-').map(Number), on = (mo, dd) => { for (const y of [Y, Y + 1]) { const x = new Date(Date.UTC(y, mo, dd)), s = x.toISOString().slice(0, 10); if (x.getUTCMonth() !== mo) return ''; if (s >= day) return s; } return ''; };
  if (/\bday after tomorrow\b/.test(t)) d = addDays(day, 2); else if (/\b(tomorrow|tmrw)\b/.test(t)) d = addDays(day, 1); else if (/\b(today|tonight|this (morning|afternoon|evening))\b/.test(t)) d = day;
  else if ((m = t.match(/\bin (\d{1,2}|an?|one|two|three|four|five|six|seven|ten) (day|week)s?\b/))) d = addDays(day, (COUNT[m[1]] || +m[1]) * (m[2] === 'week' ? 7 : 1));
  else if ((m = t.match(new RegExp('\\b' + MONTH + ' (\\d{1,2})(?:st|nd|rd|th)?\\b(?!:)')))) d = on(MO.indexOf(m[1].slice(0, 3)), +m[2]); else if ((m = t.match(new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)?(?: of)? ' + MONTH + '\\b')))) d = on(MO.indexOf(m[2].slice(0, 3)), +m[1]);
  else if ((m = t.match(/\b(next |this |on |by |every )?(mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(day)?\b/)) && (m[1] || m[3])) { const now = weekday(day), w = WD.indexOf(m[2].slice(0, 3)); d = addDays(day, m[1] === 'next ' ? w - now + 7 : (w - now + 7) % 7); }
  let time = ''; if ((m = t.match(/\b(\d{1,2})(?::(\d{2}))? ?([ap])\.?m\b|\b(\d{1,2}):(\d{2})\b|\b(noon|midnight)\b/))) { let h = m[6] === 'noon' ? 12 : m[6] ? 0 : +(m[1] ?? m[4]), mi = +(m[2] ?? m[5] ?? 0); if (m[3]) h = h % 12 + (m[3] === 'p' ? 12 : 0); else if (m[4] && h < 12 && /tonight|evening|dinner/.test(t)) h += 12; if (h < 24 && mi < 60 && m[6] !== 'midnight') { time = pad(h) + ':' + pad(mi); d = d || day; } }
  return d ? d + (time ? ' ' + time : '') : '';
}
function findDue(t, day) {
  if (!/[\u4e00-\u9fff]/.test(t)) return findDueEn(t, day); t = plain(t);
  let d = '', m; const [Y, M, D] = day.split('-').map(Number), ok = (y, mo, dd) => { const x = new Date(Date.UTC(y, mo - 1, dd)); return x.getUTCMonth() === mo - 1 && x.getUTCDate() === dd ? x.toISOString().slice(0, 10) : ''; };
  if ((m = t.match(new RegExp(N + '月' + N + '[日号]?')))) { d = ok(Y, num(m[1]), num(m[2])); if (d && d < day) d = ok(Y + 1, num(m[1]), num(m[2])); }
  else if ((m = t.match(/(大后天|后天|明天|明晚|明早|今天|今晚|今早)/))) d = addDays(day, { 大: 3, 后: 2, 明: 1, 今: 0 }[m[1][0]]);
  else if ((m = t.match(new RegExp('过?' + N + '天[后之以]')))) d = addDays(day, num(m[1]));
  else if ((m = t.match(/(下下|下|这|本)?个?(?:周|星期|礼拜)([一二三四五六日天末])/))) {
    const w = { 日: 6, 天: 6, 末: 5 }[m[2]] ?? NUM[m[2]] - 1, now = weekday(day), k = { 下: 7, 下下: 14 }[m[1]] || 0; let n = w - now + k; if (!m[1] && n < 0) n += 7; d = addDays(day, n);
  } else if ((m = t.match(new RegExp('(?:^|[^\\d月])' + N + '[号日](?![线楼院])')))) { d = ok(Y, M, num(m[1])); if (d && d < day) { const y = M === 12 ? Y + 1 : Y; d = ok(y, M % 12 + 1, num(m[1])); } }
  let time = '';
  if ((m = t.match(new RegExp('(凌晨|早上|上午|中午|下午|傍晚|晚上|今晚|明晚|今早|明早|早|晚)?' + N + '(?:点(半|一刻|三刻)?(\\d{1,2})?|[:：](\\d{2}))')))) {
    let h = num(m[2]); const mi = m[5] ? +m[5] : m[4] ? +m[4] : { 半: 30, 一刻: 15, 三刻: 45 }[m[3]] || 0; if (/下午|傍晚|晚/.test(m[1] || '') && h < 12) h += 12; if (m[1] === '中午' && h < 6) h += 12;
    const vague = !d && !m[1] && /^[一两]$/.test(m[2]); // “慢一点”不是一点钟
    if (h < 24 && mi < 60 && !vague) { time = pad(h) + ':' + pad(mi); d = d || day; }
  }
  return d ? d + (time ? ' ' + time : '') : '';
}
const TASK_EN = /\b(remember|remind|don.?t forget|appointment|meet(ing)?|call|pay|buy|pick up|return|book|due|deadline|dentist|doctor|dinner|lunch|breakfast|renew|submit|send|visit|flight|train)\b/i;
const TASK = /(记得|别忘|提醒|预约|约了|约好|要去|要交|要买|去买|缴费|交.{0,6}费|还给|归还|截止|到期|之前|开会|聚餐|饭局|复诊|取件|办理|订(票|位|餐|酒店)|续费)/;
// 先用规则摆好，不让人等；正式空间里 Muse 随后再看一眼，不对就改
function sortText(text, day) {
  const t = String(text).trim(), p = plain(t), en = !/[\u4e00-\u9fff]/.test(t), url = (t.match(/https?:\/\/[^\s<>"'，。]+/i) || [''])[0], due = url ? '' : findDue(t, day);
  if (!url && t.length <= 80 && (en ? due && (TASK_EN.test(t) || t.length < 60) || /^(remember to|don.?t forget|remind me|buy|call|pay|book|renew|return)\b/i.test(t) : TASK.test(p) || due && /[点:：前]|见|吃|会|到|交|还|去|买|看|约/.test(p))) return { to: 'box', due, url: '' };
  return { to: 'board', due: '', url };
}
function dueText(due, day, lang) {
  if (due && lang === 'en') { const [d, h] = due.split(' '), n = Math.round((Date.parse(d) - Date.parse(day)) / 864e5); return ({ '-1': 'yesterday', 0: 'today', 1: 'tomorrow' }[n] || new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })) + (h ? ', ' + h : ''); }
  if (!due) return ''; const [d, h] = due.split(' '), [, m, dd] = d.split('-').map(Number), n = Math.round((Date.parse(d) - Date.parse(day)) / 864e5);
  return ({ '-1': '昨天', 0: '今天', 1: '明天', 2: lang === 'hant' ? '後天' : '后天' }[n] || `${m} 月 ${dd} 日 ${lang === 'hant' ? '週' : '周'}${'一二三四五六日'[weekday(d)]}`) + (h ? ' ' + h : '');
}
/* 版本号比大小：0.16.0 比 0.15.9 新。认不出的都算不新 */
const newer = (a, b) => { const n = v => /^\d+(\.\d+){1,2}/.exec(String(v || ''))?.[0].split('.').map(Number), x = n(a), y = n(b); if (!x || !y) return false; for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
/* 兑换码 SJ-XXXX-XXXX-XXXX：抄错了返回空。最后一位用来检查前面 11 位 */
function cleanCode(v) {
  const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', m = String(v).toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, ''), t = m.length > 12 && m.startsWith('SJ') ? m.slice(2) : m;
  if (t.length !== 12 || [...t].some(c => !A.includes(c)) || A[[...t.slice(0, 11)].reduce((a, c, i) => a + A.indexOf(c) * (2 * i + 3), 0) % 32] !== t[11]) return '';
  return `SJ-${t.slice(0, 4)}-${t.slice(4, 8)}-${t.slice(8)}`;
}
/* “丢进来”的框里，整段话就是一个兑换码才算：SJ 开头加 12 个字，大小写、空格、横线、全角都不计较。返回照原样写的码，不是码就返回空 */
const codeIn = v => { const t = String(v).normalize('NFKC').trim(); return /^SJ(?:[\s\-\u2010-\u2015_.]*[0-9A-Z]){12}$/i.test(t) ? t : ''; };
const OWN = ['jiangnan', 'butter', 'capsule', 'nest'];
/* 出门：宠物一天最多出去一次。几点走、走多久由日期和房间号算出来，页面不用一直开着。
   带回来的只从房间里找：七天以前的照片或便签，没捡过的小收藏；都没有，或者被提早叫回来，就讲个故事、笑话，或背一首诗 */
const THINGS = ['leaf', 'shell', 'pinecone', 'feather', 'acorn', 'clover', 'seaglass', 'stone', 'key', 'bell', 'marble', 'star'];
const newOut = () => ({ day: '', from: 0, back: 0, home: 1, seen: 1, early: 0, kind: '', ref: '', told: 0, have: [] });
const dice = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h ^ h >>> 13) >>> 0; };
/* 今天翻到哪一篇：每间房、每本书各有一副洗好的牌，一天一张，翻完一轮才重新洗。同一天在哪台设备上看都一样 */
function deal(seed, book, len, round) { const p = Array.from({ length: len }, (_, i) => i); for (let i = len - 1; i > 0; i--) { const j = dice([seed, book, round, i].join('/')) % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } return p; }
function pageOn(seed, book, len, day) {
  if (len < 2) return 0; const d = Math.round(Date.parse(day) / 864e5), round = Math.floor(d / len), p = deal(seed, book, len, round);
  if (len > 2 && p[0] === deal(seed, book, len, round - 1)[len - 1]) [p[0], p[1]] = [p[1], p[0]]; return p[d - round * len];
}
const tripOf = (day, seed) => { const from = 570 + dice(day + seed) % 300; return { from, back: from + 60 + dice(seed + day) % 121 }; };
function comeHome(o, early, seed, olds) {
  const r = dice(o.day + seed + 'find') % 100, left = THINGS.filter(t => !o.have.includes(t) && (t !== 'star' || o.have.length > 5)), old = olds.filter(i => o.kind !== 'old' || String(i) !== o.ref), base = { ...o, home: 1, seen: 0, early: early ? 1 : 0 };
  if (!early && old.length && (r < 40 || !left.length && r < 60)) return { ...base, kind: 'old', ref: String(old[dice(seed + o.day + 'old') % old.length]) };
  if (!early && left.length && r < 80) { const t = left[dice(seed + o.day + 'thing') % left.length]; return { ...base, kind: 'thing', ref: t, have: [...o.have, t] }; }
  return { ...base, kind: ['story', 'joke', 'poem'][o.told % 3], ref: String(Math.floor(o.told / 3)), told: o.told + 1 };
}
/* act：look 看看该走还是该回了，go 现在就去，call 叫回来，seen 看过了。may 是不是可以自己出门，olds 七天以前的照片和便签的编号 */
function outing(o, act, day, min, seed, may, olds) {
  o = { ...newOut(), ...o };
  if (act === 'seen') return o.seen ? o : { ...o, seen: 1 };
  if (act === 'call') return o.home ? o : comeHome(o, true, seed, olds);
  if (!o.home) return day > o.day || min >= o.back ? comeHome(o, false, seed, olds) : o;
  if (day <= o.day) return o; const t = tripOf(day, seed);
  if (act === 'go') return { ...o, day, from: min, back: min + t.back - t.from, home: 0 };
  if (!may || min < t.from) return o; const gone = { ...o, day, ...t, home: 0 }; return min >= t.back ? comeHome(gone, false, seed, olds) : gone;
}
/* 会不会自己出门：搬进来的第一天先陪着，关掉了就不去 */
const mayGo = (roam, p, day) => roam !== '0' && !!p?.last && (p.total > 1 || p.last < day);
/* 照片墙最多挂几张。新的把老的换下来，换下来的收进存储柜的图片里，不删。ids：所有没拿掉的照片，旧的在前；pinned：用户自己摆过位置的；hung：现在挂着的，先挂的在前，null 是还没记过的旧房间 */
const WALL = 6;
function wallNow(ids, pinned, hung) {
  if (hung) return hung.filter(i => ids.includes(i)).slice(-WALL);
  const own = ids.filter(i => pinned.includes(i)).slice(-WALL), room = WALL - own.length, rest = room > 0 ? ids.filter(i => !pinned.includes(i)).slice(-room) : []; return [...own, ...rest].sort((a, b) => a - b);
}
function wallAdd(now, id, pinned) {
  const l = [...now.filter(i => i !== id), id]; while (l.length > WALL) { const k = l.findIndex(i => i !== id && !pinned.includes(i)); l.splice(k < 0 ? 0 : k, 1); } return l;
}
const isOld = (i, day) => !i.gone && !i.done && !i.url && i.to !== 'box' && !!i.at && i.at <= addDays(day, -7);
/* 用户自己做的东西：一张零件单，只有数字、颜色和名字，没有程序。服务器收的时候检查一次，页面照着搭。
   尺寸不合适的自己缩小、放正，用户不用管；写错的、散开的才退回去，说明哪里要改 */
const MADE = { most: 40, parts: 60, tries: 2, shapes: ['box', 'round', 'ball', 'stick', 'dome', 'cone', 'ring'], big: { floor: [3.2, 3.6, 2.6], top: [1.1, 1.3, 1.1], wall: [2.6, 2, .7] } };
const boxOf = p => {
  const [a, b, c] = (p.tilt || [0, 0, 0]).map(t => t * Math.PI / 180), [A, B, C, D, E, F] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)], s = p.shape === 'stick' ? [Math.max(p.size[0], p.size[2]) * 2, p.size[1], Math.max(p.size[0], p.size[2]) * 2] : p.size, h = s.map(x => x / 2), up = p.shape === 'dome' ? h[1] : 0;
  const m = [[C * E, -C * F, D], [A * F + B * E * D, A * E - B * F * D, -B * C], [B * F - A * E * D, B * E + A * F * D, A * C]], mid = m.map((r, i) => p.at[i] + r[1] * up), ext = m.map(r => Math.abs(r[0]) * h[0] + Math.abs(r[1]) * h[1] + Math.abs(r[2]) * h[2]);
  return [mid.map((x, i) => x - ext[i]), mid.map((x, i) => x + ext[i])];
};
function checkMade(r, last) {
  const why = [], num = (x, lo, hi) => Number.isFinite(x) && x >= lo && x <= hi, name = String(r?.name ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, 24), on = ['floor', 'top', 'wall'].includes(r?.on) ? r.on : '', list = Array.isArray(r?.parts) ? r.parts : [];
  if (!name) why.push('name is empty'); if (!on) why.push('on must be "floor", "top" or "wall"'); if (!list.length || list.length > MADE.parts) why.push(`parts must hold 1 to ${MADE.parts} parts`);
  const parts = list.slice(0, MADE.parts).map((p, i) => {
    const bad = t => { why.push(`part ${i}: ${t}`); }, three = (v, lo, hi) => Array.isArray(v) && v.length === 3 && v.every(x => num(x, lo, hi)); if (!MADE.shapes.includes(p?.shape)) bad('shape must be one of ' + MADE.shapes.join(', ')); if (!three(p?.size, .005, 8)) bad('size must be three numbers from 0.005 to 8'); if (!three(p?.at, -8, 8)) bad('at must be three numbers from -8 to 8'); if (!/^#[0-9a-f]{6}$/i.test(p?.color)) bad('color must look like "#aabbcc"'); if (p?.tilt !== undefined && !three(p.tilt, -360, 360)) bad('tilt must be three angles in degrees');
    return { shape: p?.shape, size: p?.size, at: p?.at, color: String(p?.color).toLowerCase(), ...(p?.tilt?.some(x => x) ? { tilt: p.tilt } : {}), ...(num(p?.round, .001, 1) ? { round: p.round } : {}), ...(num(p?.glow, .01, 1) ? { glow: p.glow } : {}) };
  });
  if (why.length) return { why: why.slice(0, 8), made: null };
  const B = parts.map(boxOf), seen = new Set([0]), todo = [0], gap = .05; while (todo.length) { const a = B[todo.pop()]; B.forEach((b, i) => { if (!seen.has(i) && [0, 1, 2].every(k => a[0][k] <= b[1][k] + gap && b[0][k] <= a[1][k] + gap)) { seen.add(i); todo.push(i); } }); }
  if (seen.size < parts.length && !last) return { why: [`these parts touch nothing else and would float in the air: ${parts.map((p, i) => i).filter(i => !seen.has(i)).slice(0, 12).join(', ')}. Move them until every part touches another one`], made: null };
  const lo = [0, 1, 2].map(k => Math.min(...B.map(b => b[0][k]))), hi = [0, 1, 2].map(k => Math.max(...B.map(b => b[1][k]))), size = hi.map((x, k) => x - lo[k]), k = Math.min(1, ...size.map((x, i) => MADE.big[on][i] / x)), mid = [(lo[0] + hi[0]) / 2, on === 'wall' ? (lo[1] + hi[1]) / 2 : lo[1], on === 'wall' ? lo[2] : (lo[2] + hi[2]) / 2], cut = x => Math.round(x * 1e4) / 1e4;
  for (const p of parts) { p.at = p.at.map((x, i) => cut((x - mid[i]) * k)); p.size = p.size.map(x => cut(Math.max(.004, x * k))); if (p.round) p.round = cut(p.round * k); }
  return { why: [], made: { name, on, parts } };
}
/* 换颜色：把零件单里的一种颜色全换成另一种 */
const recolor = (parts, from, to) => parts.map(p => p.color === from ? { ...p, color: to } : p), HEX = /^#[0-9a-f]{6}$/;

// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
/* 谁都能做的作品：家具和摆件（thing）、宠物（pet）、房间的风格（style）。写法公开，见 MAKING.md。
   作品只是一份 JSON，里面是数字、颜色和文字，没有程序。这里检查一次，房间和商店用的是同一份规则。 */
const WORK = { version: 1, kinds: ['thing', 'pet', 'style'], size: 200000, bones: 40, petParts: 120, sway: 40, keys: 60, poses: ['sit', 'walk', 'nap', 'eat', 'joy'], moves: ['moveX', 'moveY', 'moveZ', 'turnX', 'turnY', 'turnZ', 'sizeX', 'sizeY', 'sizeZ'], bases: ['jiangnan', 'butter', 'capsule'], paint: ['shelf', 'sofa', 'desk', 'lamp', 'plant', 'rug', 'cabinet', 'table', 'ledge'], names: ['shelf', 'desk', 'wall', 'board', 'box', 'sofa'], patterns: ['plain', 'wood', 'tiles', 'check', 'carpet'],
  // 每件的大小：宽、高、深；最后一个是 1 的，高度一定要刚好，用户放在上面的东西才不会悬空
  pieces: { sofa: [3.3, 1.5, 1.35, 0], lamp: [1.1, 3.7, 1.1, 0], plant: [1.3, 2.6, 1.2, 0], rug: [3.6, .06, 3.6, 0], table: [1.17, .66, 1.17, 1], cabinet: [1.36, .96, .66, 1] } };
/* 叫声。cat 和 dog 是录音，none 不出声，其余在 voices.js 里现算 */
const VOICES = { cat: '喵喵', dog: '汪汪', trumpet: '大象', chirp: '小鸟', quack: '鸭子', squeak: '吱吱', bleat: '小羊', moo: '小牛', croak: '青蛙', roar: '低吼', hoot: '猫头鹰', bubble: '泡泡', soft: '轻轻哼', none: '不出声' };
/* 以前做的宠物没写是什么动物：照名字和用户说过的话猜。前面的先对，猫头鹰、熊猫要排在猫前面 */
const ANIMALS = [['panda', /熊[猫貓]|[猫貓]熊|\bpanda/i, ['熊猫', '熊貓', 'Panda'], 'soft'], ['owl', /[猫貓][头頭][鹰鷹]|\bowl/i, ['猫头鹰', '貓頭鷹', 'Owl'], 'hoot'], ['penguin', /企[鹅鵝]|\bpenguin/i, ['企鹅', '企鵝', 'Penguin'], 'quack'], ['capybara', /水豚|卡皮巴拉|\bcapybara/i, ['水豚', '水豚', 'Capybara'], 'soft'], ['elephant', /大象|小象|[猛长毛]象|象[鼻宝]|\belephant/i, ['大象', '大象', 'Elephant'], 'trumpet'],
  ['rabbit', /兔|\b(rabbit|bunny)/i, ['兔子', '兔子', 'Rabbit'], 'squeak'], ['mouse', /鼠|\b(mouse|hamster|squirrel)/i, ['小鼠', '小鼠', 'Mouse'], 'squeak'], ['hedgehog', /刺[猬蝟]|\bhedgehog/i, ['刺猬', '刺蝟', 'Hedgehog'], 'squeak'], ['duck', /[鸭鴨鹅鵝]|\b(duck|goose)/i, ['鸭子', '鴨子', 'Duck'], 'quack'], ['chicken', /[鸡雞]|\b(chick|hen)/i, ['小鸡', '小雞', 'Chick'], 'chirp'], ['bird', /[鸟鳥雀]|鹦鹉|鸚鵡|\b(bird|parrot)/i, ['小鸟', '小鳥', 'Bird'], 'chirp'],
  ['fox', /狐|\bfox/i, ['狐狸', '狐狸', 'Fox'], 'soft'], ['bear', /熊|\bbear/i, ['小熊', '小熊', 'Bear'], 'roar'], ['tiger', /虎|\btiger/i, ['老虎', '老虎', 'Tiger'], 'roar'], ['lion', /[狮獅]|\blion/i, ['狮子', '獅子', 'Lion'], 'roar'], ['dragon', /[龙龍]|\b(dragon|dino)/i, ['龙', '龍', 'Dragon'], 'roar'], ['sheep', /羊|\b(sheep|lamb|goat|alpaca)/i, ['小羊', '小羊', 'Sheep'], 'bleat'], ['cow', /牛|\b(cow|bull)\b/i, ['小牛', '小牛', 'Cow'], 'moo'], ['pig', /[猪豬]|\bpig/i, ['小猪', '小豬', 'Pig'], 'soft'], ['frog', /[蛙]|\bfrog/i, ['青蛙', '青蛙', 'Frog'], 'croak'],
  ['turtle', /[龟龜]|\b(turtle|tortoise)/i, ['乌龟', '烏龜', 'Turtle'], 'soft'], ['fish', /[鱼魚鲸鯨]|\b(fish|whale|octopus|shark)/i, ['鱼', '魚', 'Fish'], 'bubble'], ['horse', /[马馬]|\b(horse|pony|unicorn)/i, ['小马', '小馬', 'Horse'], 'soft'], ['deer', /鹿|\bdeer/i, ['小鹿', '小鹿', 'Deer'], 'soft'], ['monkey', /猴|\bmonkey/i, ['猴子', '猴子', 'Monkey'], 'squeak'], ['dog', /[狗犬]|\b(dog|puppy|corgi)/i, ['小狗', '小狗', 'Puppy'], 'dog'], ['cat', /[猫貓]|\b(cat|kitten|kitty)\b/i, ['小猫', '小貓', 'Kitten'], 'cat']];
/* → { key 分在哪一类, animal 这一类叫什么, voice 怎么叫 } */
function animalOf(w, ask = '') {
  const a = w.animal, names = o => Object.values(o || {}).join(' '), row = (a ? [names(a)] : [[w.name, names(w.names)].join(' '), ask, Object.keys(w.bones || {}).some(n => /^trunk/i.test(n)) ? 'elephant' : '']).map(t => ANIMALS.find(r => r[1].test(t))).find(Boolean), voice = Object.hasOwn(VOICES, w.voice || '') ? w.voice : row ? row[3] : 'soft';
  if (row) return { key: row[0], animal: { hans: row[2][0], hant: row[2][1], en: row[2][2] }, voice }; return a ? { key: 'own-' + (a.hans || a.hant || a.en).toLowerCase(), animal: allTongues(a), voice } : { key: 'other', animal: null, voice };
}
const plainText = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, n), numIn = (x, lo, hi) => typeof x === 'number' && Number.isFinite(x) && x >= lo && x <= hi, three = (v, lo, hi) => Array.isArray(v) && v.length === 3 && v.every(x => numIn(x, lo, hi)), four = x => Math.round(x * 1e4) / 1e4, bag = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const tongues = (o, n) => { const v = bag(o), r = {}; for (const k of ['hans', 'hant', 'en']) { const t = plainText(v[k], k === 'en' ? n * 2 : n); if (t) r[k] = t; } return Object.keys(r).length ? r : null; };
/* 零件单本身的检查：形状、大小、位置、颜色 */
function readParts(list, where, why, most) {
  if (!Array.isArray(list) || !list.length || list.length > most) { why.push(`${where}: parts must hold 1 to ${most} parts`); return []; }
  return list.map((p, i) => {
    const bad = t => why.push(`${where} part ${i}: ${t}`); if (!MADE.shapes.includes(p?.shape)) bad('shape must be one of ' + MADE.shapes.join(', ')); if (!three(p?.size, .005, 8)) bad('size must be three numbers from 0.005 to 8'); if (!three(p?.at, -8, 8)) bad('at must be three numbers from -8 to 8'); if (!HEX.test(String(p?.color).toLowerCase())) bad('color must look like "#aabbcc"'); if (p?.tilt !== undefined && !three(p.tilt, -360, 360)) bad('tilt must be three angles in degrees');
    return { shape: p?.shape, size: p?.size, at: p?.at, color: String(p?.color).toLowerCase(), ...(p?.tilt?.some?.(x => x) ? { tilt: p.tilt } : {}), ...(numIn(p?.round, .001, 1) ? { round: p.round } : {}), ...(numIn(p?.glow, .01, 1) ? { glow: p.glow } : {}) };
  });
}
/* 缩放、放正。exact：高度一定要刚好 */
function fitParts(parts, [w, h, d, exact]) {
  const B = parts.map(boxOf), lo = [0, 1, 2].map(k => Math.min(...B.map(b => b[0][k]))), hi = [0, 1, 2].map(k => Math.max(...B.map(b => b[1][k]))), s = hi.map((x, k) => Math.max(1e-6, x - lo[k])), k = exact ? h / s[1] : Math.min(1, w / s[0], h / s[1], d / s[2]), mid = [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2];
  return { parts: parts.map(p => ({ ...p, at: p.at.map((x, i) => four((x - mid[i]) * k)), size: p.size.map(x => four(Math.max(.004, x * k))), ...(p.round ? { round: four(p.round * k) } : {}) })), over: exact && (s[0] * k > w * 1.05 || s[2] * k > d * 1.05) };
}
const lumOf = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, apart = (a, b) => { const [x, y] = [lumOf(a), lumOf(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
function checkPet(r, why) {
  const out = {}, animal = tongues(typeof r.animal === 'string' ? { hans: r.animal } : r.animal, 8); if (animal) out.animal = animal; if (r.voice !== undefined) { if (typeof r.voice === 'string' && Object.hasOwn(VOICES, r.voice)) out.voice = r.voice; else why.push('voice must be one of ' + Object.keys(VOICES).join(', ')); }
  const names = Object.keys(bag(r.bones)), nameOk = n => /^[A-Za-z][A-Za-z0-9]{0,19}$/.test(n) && !['constructor', 'prototype', 'toString', 'valueOf'].includes(n); if (!names.length || names.length > WORK.bones) why.push(`bones must hold 1 to ${WORK.bones} named bones`); let count = 0; const has = n => typeof n === 'string' && Object.hasOwn(bag(r.bones), n);
  out.bones = {}; for (const n of names.slice(0, WORK.bones)) {
    const b = bag(r.bones[n]); if (!nameOk(n)) { why.push('a bone name may only have letters and digits: ' + plainText(n, 20)); continue; } if (b.on !== undefined && (!has(b.on) || b.on === n)) why.push(`bone ${n}: on must name another bone`); if (b.at !== undefined && !three(b.at, -8, 8)) why.push(`bone ${n}: at must be three numbers`); if (b.tilt !== undefined && !three(b.tilt, -360, 360)) why.push(`bone ${n}: tilt must be three angles in degrees`);
    const parts = b.parts === undefined ? [] : readParts(b.parts, 'bone ' + n, why, 40); count += parts.length; out.bones[n] = { ...(b.on ? { on: b.on } : {}), at: b.at || [0, 0, 0], ...(b.tilt ? { tilt: b.tilt } : {}), parts };
  }
  for (const n of names) { let at = n, i = 0; while (at && i++ <= names.length) at = bag(r.bones[at]).on; if (i > names.length) { why.push(`bone ${n} hangs on itself in a circle`); break; } }
  if (!count || count > WORK.petParts) why.push(`a pet needs 1 to ${WORK.petParts} parts in all, this one has ${count}`);
  out.eyes = (Array.isArray(r.eyes) ? r.eyes : []).filter(has).slice(0, 4); if (Array.isArray(r.eyes) && r.eyes.some(n => !has(n))) why.push('eyes must be a list of bones that blink');
  out.poses = {}; for (const [p, set] of Object.entries(bag(r.poses))) { if (!WORK.poses.includes(p)) { why.push('poses may be ' + WORK.poses.join(', ')); continue; } out.poses[p] = {}; for (const [n, v] of Object.entries(bag(set))) { if (!has(n)) { why.push(`pose ${p}: there is no bone ${plainText(n, 20)}`); continue; } const q = {}; for (const [k, lo, hi] of [['move', -4, 4], ['turn', -360, 360], ['size', .05, 5]]) if (v?.[k] !== undefined) three(v[k], lo, hi) ? q[k] = v[k] : why.push(`pose ${p}, bone ${n}: ${k} must be three numbers from ${lo} to ${hi}`); out.poses[p][n] = q; } }
  out.sway = []; for (const [i, q] of (Array.isArray(r.sway) ? r.sway : []).slice(0, WORK.sway).entries()) { if (!has(q?.bone) || !WORK.moves.includes(q.what) || !numIn(q.by, -360, 360) || !numIn(q.speed, 0, 40)) { why.push(`sway ${i}: needs bone, what (${WORK.moves.join(', ')}), by and speed (0 to 40)`); continue; } if (q.when !== undefined && !WORK.poses.includes(q.when)) why.push(`sway ${i}: when must be a pose`); out.sway.push({ bone: q.bone, what: q.what, by: q.by, speed: q.speed, ...(numIn(q.late, -10, 10) ? { late: q.late } : {}), ...(['up', 'both'].includes(q.only) ? { only: q.only } : {}), ...(q.when ? { when: q.when } : {}) }); }
  if (r.trick !== undefined) { const t = bag(r.trick); out.trick = { secs: numIn(t.secs, 1, 8) ? t.secs : 3, keys: [] }; const say = tongues(t.say, 60); if (say) out.trick.say = say; for (const [i, q] of (Array.isArray(t.keys) ? t.keys : []).slice(0, WORK.keys).entries()) { const c = Array.isArray(q?.at) ? q.at : []; if (!has(q?.bone) || !WORK.moves.includes(q.what) || !c.length || c.length > 30 || !c.every((x, j) => Array.isArray(x) && numIn(x[0], 0, 8) && numIn(x[1], -360, 360) && (!j || x[0] > c[j - 1][0]))) { why.push(`trick key ${i}: needs bone, what and at = [[second, value], ...] with rising seconds`); continue; } out.trick.keys.push({ bone: q.bone, what: q.what, at: c.map(x => [x[0], x[1]]) }); } }
  for (const k of ['neck', 'crown']) if (r[k] !== undefined) { const v = bag(r[k]); if (!has(v.on) || !three(v.at, -8, 8)) why.push(`${k}: needs on (a bone) and at`); else out[k] = { on: v.on, at: v.at, ...(numIn(v.size, .2, 4) ? { size: v.size } : {}) }; }
  const like = bag(r.likes); out.likes = { ball: ['pounce', 'fetch', 'trick'].includes(like.ball) ? like.ball : 'pounce', bowl: like.bowl === 'trick' ? 'trick' : 'eat', stroke: like.stroke === 'trick' ? 'trick' : 'joy' };
  const w = bag(r.words), W = {}; for (const [k, n] of [['eg', 8], ['toy', 10], ['got', 40]]) { const t = tongues(w[k], n); if (t) W[k] = t; } for (const [k, n] of [['pat', 40], ['out', 300], ['jokes', 200]]) { const l = (Array.isArray(w[k]) ? w[k] : []).slice(0, 12).map(x => tongues(x, n)).filter(Boolean); if (l.length) W[k] = l; } out.words = W; return out;
}
function checkStyle(r, why) {
  const out = {}, color = v => HEX.test(String(v ?? '').toLowerCase()) ? String(v).toLowerCase() : ''; if (!WORK.bases.includes(r.base)) why.push('base must be one of ' + WORK.bases.join(', ')); out.base = r.base;
  out.colors = {}; for (const t of ['day', 'night']) { const c = bag(bag(r.colors)[t]), q = {}; for (const k of ['back', 'text', 'panel', 'button']) { q[k] = color(c[k]); if (!q[k]) why.push(`colors.${t}.${k} must look like "#aabbcc"`); } if (Object.values(q).every(Boolean)) { if (apart(q.text, q.panel) < 7) why.push(`colors.${t}: text is hard to read on panel (contrast ${apart(q.text, q.panel).toFixed(1)}, needs 7)`); if (apart(q.button, q.panel) < 4.5) why.push(`colors.${t}: button is hard to tell from panel (contrast ${apart(q.button, q.panel).toFixed(1)}, needs 4.5)`); } out.colors[t] = q; }
  for (const k of ['wall', 'trim']) if (r[k] !== undefined) { out[k] = color(r[k]); if (!out[k]) why.push(`${k} must look like "#aabbcc"`); }
  if (r.floor !== undefined) { const f = bag(r.floor); out.floor = { pattern: f.pattern, color: color(f.color), ...(f.second === undefined ? {} : { second: color(f.second) }) }; if (!WORK.patterns.includes(f.pattern)) why.push('floor.pattern must be one of ' + WORK.patterns.join(', ')); if (!out.floor.color || out.floor.second === '') why.push('floor.color and floor.second must look like "#aabbcc"'); }
  out.paint = {}; for (const [k, v] of Object.entries(bag(r.paint))) { if (!WORK.paint.includes(k)) why.push('paint may name ' + WORK.paint.join(', ')); else if (!color(v)) why.push(`paint.${k} must look like "#aabbcc"`); else out.paint[k] = color(v); }
  out.pieces = {}; for (const [k, v] of Object.entries(bag(r.pieces))) { if (!Object.hasOwn(WORK.pieces, k)) { why.push('pieces may be ' + Object.keys(WORK.pieces).join(', ')); continue; } const n = why.length, parts = readParts(v?.parts, 'piece ' + k, why, MADE.parts); if (why.length > n) continue; const loose = drift(parts); if (loose.length) { why.push(`piece ${k}: these parts touch nothing else and would float: ${loose.join(', ')}`); continue; } const f = fitParts(parts, WORK.pieces[k]); if (f.over) why.push(`piece ${k}: it is too wide or deep for its height; it must be ${WORK.pieces[k][1]} high and at most ${WORK.pieces[k][0]} by ${WORK.pieces[k][2]}`); out.pieces[k] = { parts: f.parts }; }
  out.labels = {}; for (const [k, v] of Object.entries(bag(r.labels))) { if (!WORK.names.includes(k)) continue; const t = tongues(typeof v === 'string' ? { hans: v } : v, 6); if (t) out.labels[k] = t; } return out;
}
/* 有没有零件谁也不挨着 */
function drift(parts) { const B = parts.map(boxOf), seen = new Set([0]), todo = [0], gap = .05; while (todo.length) { const a = B[todo.pop()]; B.forEach((b, i) => { if (!seen.has(i) && [0, 1, 2].every(k => a[0][k] <= b[1][k] + gap && b[0][k] <= a[1][k] + gap)) { seen.add(i); todo.push(i); } }); } return parts.map((p, i) => i).filter(i => !seen.has(i)).slice(0, 12); }
/* 一份作品 → { why: 要改的地方, work: 整理好的作品 }。why 是空的才收 */
function checkWork(r) {
  const why = [], v = bag(r); let size = 0; try { size = JSON.stringify(v).length; } catch { return { why: ['this is not plain data'], work: null }; } if (size > WORK.size) return { why: [`the work is too big: ${size} characters, at most ${WORK.size}`], work: null };
  if (v.nidoni !== WORK.version) why.push('nidoni must be ' + WORK.version); if (!WORK.kinds.includes(v.kind)) why.push('kind must be one of ' + WORK.kinds.join(', ')); const names = tongues(v.names, 12) || {}, name = plainText(v.name, 24) || names.hans || names.hant || names.en || '', by = plainText(v.by, 24), about = tongues(typeof v.about === 'string' ? { hans: v.about } : v.about, 100); if (!name) why.push('name is empty'); if (!WORK.kinds.includes(v.kind)) return { why, work: null };
  let body = {}; if (v.kind === 'thing') { const c = checkMade({ ...v, name: name || 'x' }); why.push(...c.why); body = c.made ? { on: c.made.on, parts: c.made.parts } : {}; } else body = (v.kind === 'pet' ? checkPet : checkStyle)(v, why);
  if (why.length) return { why: why.slice(0, 12), work: null }; return { why, work: { nidoni: WORK.version, kind: v.kind, name, ...(Object.keys(names).length ? { names } : {}), ...(by ? { by } : {}), ...(about ? { about } : {}), ...body } };
}
/* 作品 → 房间认得的包的内容（宠物、家具和摆件） */
const namesOf = w => ({ hans: w.names?.hans || w.name, hant: w.names?.hant || w.names?.hans || w.name, en: w.names?.en || w.name }), RAD = Math.PI / 180;
function packMats() { const mats = [], at = new Map(); return { mats, of: p => { const k = p.color + (p.glow || ''); if (!at.has(k)) { at.set(k, mats.length); mats.push([p.color, .78, 0, p.glow ? p.color : 0, 0, p.glow ? four(p.glow * 1.1) : 0, 1, -1, 0]); } return at.get(k); } }; }
function packNode({ shape, size: [a, b, c], at, tilt = [0, 0, 0], round, ...p }, M) {
  const m = M.of(p), t = tilt.map(x => x * RAD), x = (sx = 1, sy = 1, sz = 1) => [...at, ...t, sx, sy, sz].map(four);
  if (shape === 'box' || shape === 'round') return ['b', [a, b, c, shape === 'round' ? Math.min(a, b, c) / 2 : round || Math.min(.03, Math.min(a, b, c) / 3)].map(four), m, x(), 0]; if (shape === 'stick') return ['c', [a, c, b, 28], m, x(), 0]; if (shape === 'cone') return ['k', [.5, b, 28], m, x(a, 1, c), 0]; if (shape === 'ball') return ['s', [.5, 28, 20, Math.PI], m, x(a, b, c), 0];
  if (shape === 'dome') return ['g', 0, 0, x(a, b * 2, c), 0, [['s', [.5, 28, 14, Math.PI / 2], m, [0, 0, 0], 0], ['c', [.5, .5, .002, 28], m, [0, .001, 0], 0]]];
  return ['g', 0, 0, x(1, 1, c / a), 0, [['t', [Math.max(.01, a / 2 - b / 2), b / 2, 12, 36], m, [0, 0, 0, Math.PI / 2, 0, 0], 0]]];
}
const packGroup = (parts, M) => ['g', 0, 0, [0, 0, 0], 0, parts.map(p => packNode(p, M))];
function packPet(w) {
  const M = packMats(), nine = q => { const v = Array(9).fill(null); q.move?.forEach((x, i) => v[i] = x); q.turn?.forEach((x, i) => v[3 + i] = four(x * RAD)); q.size?.forEach((x, i) => v[6 + i] = x); return v; }, val = (what, x) => what.startsWith('turn') ? four(x * RAD) : x, idx = what => WORK.moves.indexOf(what), legs = Object.keys(w.bones).filter(n => /^leg/i.test(n)), roots = Object.keys(w.bones).filter(n => !w.bones[n].on);
  const nodes = Object.fromEntries(Object.entries(w.bones).map(([n, b]) => [n, { ...(b.on ? { at: b.on } : {}), x: [...b.at, ...(b.tilt || [0, 0, 0]).map(x => four(x * RAD)), 1, 1, 1], ...(b.parts.length ? { node: packGroup(b.parts, M) } : {}) }])), poses = Object.fromEntries(Object.entries(w.poses).map(([p, set]) => [p, Object.fromEntries(Object.entries(set).map(([n, q]) => [n, nine(q)]))]));
  // 没写走路和睡觉的样子，就给一套简单的：名字以 leg 开头的骨头轮流摆，睡觉时身子矮一点
  if (!poses.nap) poses.nap = Object.fromEntries(roots.map(n => [n, [null, null, null, null, null, null, 1.04, .82, 1.04]])); const sway = w.sway.map(q => [q.bone, idx(q.what), val(q.what, q.by), q.speed, q.late || 0, q.only === 'up' ? 2 : q.only === 'both' ? 1 : 0, q.when || '']); if (!w.sway.some(q => q.when === 'walk')) legs.forEach((n, i) => sway.push([n, 3, .5, 9, (i % 4 === 0 || i % 4 === 3) ? 0 : Math.PI, 0, 'walk']));
  const spot = v => v && { at: v.on, x: [...v.at, v.size || 1] }; const kin = animalOf(w); return { pet: 1, names: namesOf(w), ...(kin.animal ? { animal: kin.animal } : {}), voice: kin.voice, nodes, poses, sway, eyes: w.eyes, trick: w.trick ? { secs: w.trick.secs, say: allTongues(w.trick.say), keys: w.trick.keys.map(q => [q.bone, idx(q.what), q.at.map(([t, x]) => [t, val(q.what, x)])]) } : {}, react: w.likes, words: Object.fromEntries(Object.entries(w.words).map(([k, v]) => [k, Array.isArray(v) ? v.map(allTongues) : allTongues(v)])), ...(w.neck ? { neck: spot(w.neck) } : {}), ...(w.crown ? { crown: spot(w.crown) } : {}), mats: M.mats, tex: [], pro: {} };
}
const allTongues = t => t && { hans: t.hans || t.hant || t.en, hant: t.hant || t.hans || t.en, en: t.en || t.hans || t.hant };
const packThing = w => { const M = packMats(), node = packGroup(w.parts, M); const g = w.parts.filter(p => p.glow >= .25).sort((a, b) => b.glow - a.glow)[0]; if (g) node[5].push(['L', [g.color, 5 * g.glow, 5], 0, [g.at[0], four(g.at[1] + (w.on === 'wall' ? 0 : .15)), four(g.at[2] + (w.on === 'wall' ? .5 : 0))], 0]); return { look: { name: namesOf(w).hans }, names: namesOf(w), list: [{ id: 'it', name: namesOf(w).hans, names: namesOf(w), on: w.on }], parts: {}, pro: { it: [node] }, mats: M.mats, tex: [] }; };

export { WORK, VOICES, checkWork, HOMES, addDays, newPet, petAct, bookRead, sortText, cleanCode, takeGift, earned, newOut, outing, mayGo, isOld, wallNow, wallAdd, sortFile, foundIn, BOX, CAL, MADE, checkMade, recolor };
