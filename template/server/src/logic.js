// 由 tools/build.mjs 从 web/logic.js 生成，不要在这里改。
// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// 房间的规则：分类、日期、打卡、亲密度。网页和空间的服务器用同一份。
/* 亲密度的档位和礼物，要改数字只改这里。at 到几分；piece 摆进房间的东西；wear 穿在宠物身上；名字写的是猫的，狗的叫法和样子在 app.js；style 换得出来的一套房间；soon 还在准备，现在不能领 */
const GIFTS = [{ at: 10, level: '认识了', name: '猫耳小花盆', piece: 'love/pot' }, { at: 30, level: '熟悉', name: '小围巾', wear: 1 }, { at: 60, level: '亲近', name: '猫耳扶手椅', piece: 'love/chair' }, { at: 100, level: '默契', name: '任选一本新书', soon: 1 }, { at: 300, level: '一家人', name: '限定皮肤“树上猫窝”', style: 'nest' }];
/* 同一件东西最多摆几件，要改数字只改这里。小摆设 few 件；纪念品（礼物、出门捡到的、门牌）、放在地上的家具、挂墙的、和 one 里列的，各一件；整间房一共 all 件。旧房间里已经多摆的不动，只是不能再加 */
const MOST = { few: 3, all: 40, one: ['free/globe', 'free/fish', 'free/radio', 'free/horse', 'free/clock'], soft: ['free/cushion'], keep: ['love', 'finds', 'doorplate'] };
const mostOf = (piece, on) => MOST.soft.includes(piece) ? MOST.few : MOST.keep.includes(piece.split('/')[0]) || MOST.one.includes(piece) || on === 'floor' || on === 'wall' ? 1 : MOST.few;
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

export { addDays, newPet, petAct, bookRead, sortText, cleanCode, takeGift, earned, newOut, outing, mayGo, isOld, wallNow, wallAdd, sortFile, foundIn, BOX, CAL };
