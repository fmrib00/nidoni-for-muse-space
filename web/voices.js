// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// 别的动物的叫声：和音乐一样是这里现算的，没有录音，也没有别人的声音。小猫小狗用 sounds.js 里的录音。
// 每一声：secs 多长，f 音高怎么走 [几成, 赫兹]，rich 声音有多“粗”（0 像口哨，1 像号角），mouth 嘴型 [赫兹, 宽, 多响]，rough 颤得多快、多深，air 气声，at 从第几秒开始
const CALLS = {
  trumpet: [[{ secs: .95, f: [[0, 310], [.18, 560], [.7, 500], [1, 330]], rich: .95, mouth: [[950, 420, 1], [2100, 700, .7], [420, 300, .5]], rough: [38, .35], air: .06 }], [{ secs: .6, f: [[0, 340], [.3, 610], [1, 420]], rich: .95, mouth: [[1050, 420, 1], [2300, 700, .7], [450, 300, .5]], rough: [42, .3], air: .06 }]],
  chirp: [[{ secs: .09, f: [[0, 2700], [.5, 4100], [1, 3300]] }, { at: .15, secs: .09, f: [[0, 2900], [.5, 4300], [1, 3400]] }, { at: .31, secs: .16, f: [[0, 3600], [.4, 4500], [1, 2800]] }], [{ secs: .2, f: [[0, 3100], [.25, 3900], [.5, 3100], [.75, 3900], [1, 3000]] }, { at: .28, secs: .1, f: [[0, 3000], [1, 4200]] }]],
  quack: [[{ secs: .17, f: [[0, 270], [.25, 330], [1, 215]], rich: .9, mouth: [[1150, 260, 1], [2500, 500, .6]], rough: [60, .25], air: .08 }, { at: .25, secs: .15, f: [[0, 250], [.25, 300], [1, 200]], rich: .9, mouth: [[1100, 260, 1], [2400, 500, .6]], rough: [60, .25], air: .08 }], [{ secs: .22, f: [[0, 260], [.25, 335], [1, 205]], rich: .9, mouth: [[1150, 260, 1], [2500, 500, .6]], rough: [60, .25], air: .08 }]],
  squeak: [[{ secs: .13, f: [[0, 1300], [.45, 2000], [1, 1500]], rich: .12 }, { at: .2, secs: .1, f: [[0, 1500], [.5, 2150], [1, 1650]], rich: .12 }], [{ secs: .2, f: [[0, 1350], [.4, 1950], [1, 1200]], rich: .12 }]],
  bleat: [[{ secs: .75, f: [[0, 360], [.12, 440], [.75, 410], [1, 330]], rich: .8, mouth: [[780, 260, 1], [1650, 420, .7], [2700, 600, .3]], rough: [9, .6], shake: [9, .035], air: .04 }], [{ secs: .5, f: [[0, 390], [.15, 470], [1, 360]], rich: .8, mouth: [[820, 260, 1], [1750, 420, .7], [2700, 600, .3]], rough: [10, .6], shake: [10, .035], air: .04 }]],
  moo: [[{ secs: 1.25, f: [[0, 128], [.25, 165], [.7, 158], [1, 112]], rich: .75, mouth: [[330, 160, 1], [720, 260, .55], [1900, 500, .12]], soft: .22, air: .02 }], [{ secs: .85, f: [[0, 140], [.3, 178], [1, 126]], rich: .75, mouth: [[350, 160, 1], [760, 260, .55], [1900, 500, .12]], soft: .18, air: .02 }]],
  croak: [[{ secs: .2, f: [[0, 150], [1, 190]], rich: .85, mouth: [[620, 200, 1], [1500, 400, .5]], rough: [46, .9] }, { at: .27, secs: .26, f: [[0, 170], [1, 250]], rich: .85, mouth: [[720, 220, 1], [1700, 400, .6]], rough: [46, .9] }], [{ secs: .3, f: [[0, 155], [1, 235]], rich: .85, mouth: [[680, 220, 1], [1600, 400, .6]], rough: [42, .9] }]],
  roar: [[{ secs: 1.05, f: [[0, 95], [.25, 128], [1, 74]], rich: 1, mouth: [[430, 200, 1], [980, 380, .7], [2200, 700, .25]], rough: [27, .5], soft: .12, air: .3 }], [{ secs: .7, f: [[0, 105], [.3, 135], [1, 82]], rich: 1, mouth: [[460, 200, 1], [1050, 380, .7], [2200, 700, .25]], rough: [30, .5], soft: .1, air: .3 }]],
  hoot: [[{ secs: .2, f: [[0, 370], [.4, 400], [1, 360]], rich: .06, soft: .3 }, { at: .32, secs: .5, f: [[0, 365], [.25, 405], [1, 335]], rich: .06, soft: .25 }], [{ secs: .55, f: [[0, 360], [.25, 410], [1, 330]], rich: .06, soft: .25 }]],
  bubble: [[{ secs: .08, f: [[0, 420], [1, 900]] }, { at: .13, secs: .07, f: [[0, 560], [1, 1150]] }, { at: .25, secs: .09, f: [[0, 380], [1, 820]] }, { at: .4, secs: .07, f: [[0, 640], [1, 1300]] }], [{ secs: .09, f: [[0, 360], [1, 840]] }, { at: .16, secs: .07, f: [[0, 600], [1, 1250]] }]],
  soft: [[{ secs: .24, f: [[0, 430], [.5, 500], [1, 470]], rich: .16, soft: .3 }, { at: .27, secs: .36, f: [[0, 520], [.35, 620], [1, 540]], rich: .16, soft: .28 }], [{ secs: .4, f: [[0, 450], [.4, 590], [1, 500]], rich: .16, soft: .28 }]]
};
/* 算出一声，最响到 .85 */
function callWave(notes, rate) {
  const end = Math.max(...notes.map(q => (q.at || 0) + q.secs)) + .06, out = new Float32Array(Math.ceil(end * rate));
  for (const q of notes) {
    const n = Math.floor(q.secs * rate), from = Math.floor((q.at || 0) * rate), rich = q.rich || 0, most = rich < .3 ? 4 : 60, soft = q.soft || Math.min(.2, .02 / q.secs), P = new Float64Array(most + 1), G = new Float64Array(most + 1); let hiss = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n, t = i / rate, k = Math.max(1, q.f.findIndex(p => p[0] >= u)), [a, fa] = q.f[k - 1], [b, fb] = q.f[k], e = (u - a) / (b - a || 1), f = (fa + (fb - fa) * e * e * (3 - 2 * e)) * (1 + (q.shake ? q.shake[1] * Math.sin(2 * Math.PI * q.shake[0] * t) : 0)); let v = 0;
      for (let h = 1; h <= most && f * h < rate * .45; h++) { if (i % 64 === 0) { const hz = f * h; G[h] = (rich < .3 ? (h === 1 ? 1 : rich / (h - 1)) : h ** (-1.6 + rich * .7)) * (q.mouth ? q.mouth.reduce((s, [c, w, g]) => s + g * Math.exp(-(((hz - c) / w) ** 2)), .05) : 1); } P[h] += 2 * Math.PI * f * h / rate; v += G[h] * Math.sin(P[h]); }
      if (q.air) { hiss += ((Math.random() * 2 - 1) - hiss) * .35; v += hiss * q.air * 2.5; }
      if (q.rough) v *= 1 - q.rough[1] * (.5 + .5 * Math.sin(2 * Math.PI * q.rough[0] * t));
      out[from + i] += v * Math.min(1, u / soft) * Math.min(1, (1 - u) / Math.max(.12, soft * 1.4)) ** 1.5;
    }
  }
  let top = 1e-6; for (const v of out) top = Math.max(top, Math.abs(v)); for (let i = 0; i < out.length; i++) out[i] *= .85 / top; return out;
}
/* 被摸的时候：猫会打呼噜，别的动物用一段很轻的哼声，头尾接得上 */
function humWave(rate) { const n = Math.floor(rate * 2), o = new Float32Array(n), w = 2 * Math.PI / rate; for (let i = 0; i < n; i++) o[i] = (Math.sin(w * 180 * i) + .4 * Math.sin(w * 360 * i) + .2 * Math.sin(w * 270 * i)) * (.35 + .3 * Math.sin(w * 1.5 * i) ** 2) * .22; return o; }
