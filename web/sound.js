// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . SPDX-License-Identifier: Apache-2.0
// 声音：音乐是这里现算出来的，没有音频文件，也没有别人的曲子；猫和狗的声音来自 sounds.js。
// 手机要先点一下屏幕才能出声，所以 wake() 放在用户的第一次点按里。
function makeSound(make = () => new (globalThis.AudioContext || globalThis.webkitAudioContext)()) {
  let ctx = null, out, music, fx, verb, room, style = '', night = false, on = { music: true, fx: true }, timer = 0, at = 0, bar = 0, voice = CAT_SOUND, purrBuf = null, meows = [], purring = null, hushed = 1;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], hz = m => 440 * 2 ** ((m - 69) / 12), strings = new Map();
  /* iPhone：网页里算出来的声音默认跟着静音开关走，静音时一点也听不到。开着音乐时说明这是在放音乐，静音就关不掉它；只留叫声时照旧，不打断别的应用正在放的歌。
     光说明一声，在应用内嵌的网页里不一定管用，所以同时循环放一段空白录音，占住放音乐的通道。要在用户点按的当下、别的声音开始之前放 */
  const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1; let still = null, asked = 0, stale = false, bad = 0, got = 0, quiet = '';
  function wav(sec, f) { const r = 8000, n = Math.floor(sec * r), b = new Uint8Array(44 + n * 2), v = new DataView(b.buffer), w = (o, x) => [...x].forEach((c, i) => { b[o + i] = c.charCodeAt(0); }); w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, r, true); v.setUint32(28, r * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true); for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, f(i / r) * 32767, true); let t = ''; for (const c of b) t += String.fromCharCode(c); return 'data:audio/wav;base64,' + btoa(t); }
  function channel(away) {
    const loud = on.music && !away; try { if (navigator.audioSession) navigator.audioSession.type = loud ? 'playback' : 'ambient'; } catch (e) { quiet = String(e.name || e); }
    if (!apple) return; if (!loud) return still?.pause();
    if (!still) { still = new Audio(wav(1, () => 0)); still.loop = true; still.setAttribute('playsinline', ''); }
    if (still.paused) still.play().then(() => { quiet = 'ok'; }, e => { quiet = String(e.name || e); });
  }
  // 来过电话或从后台回来，有时怎么叫都叫不醒：点了几次还不出声，就换一个新的
  function renew() { try { ctx.close().catch(() => {}); } catch {} ctx = null; purring = null; at = 0; asked = 0; stale = false; }
  const node = (g, to) => { const n = ctx.createGain(); n.gain.value = g; n.connect(to); return n; };
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  // 前后各取一小段叠在一起，循环时听不出接头
  function loop(b) { const f = Math.floor(b.sampleRate * .35), s = Math.floor(b.sampleRate * .08), n = b.length - f - 2 * s, o = ctx.createBuffer(1, n, b.sampleRate), x = b.getChannelData(0), y = o.getChannelData(0); for (let i = 0; i < n; i++) y[i] = i < f ? x[s + i] * Math.sqrt(i / f) + x[s + n + i] * Math.sqrt(1 - i / f) : x[s + i]; return o; }
  function setup() {
    ctx = make(); const c = ctx.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 4; c.connect(ctx.destination); out = node(.9, c); music = node(0, out); fx = node(1, out);
    const len = Math.floor(ctx.sampleRate * 2.4), ir = ctx.createBuffer(2, len, ctx.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < len; i++) { y += ((Math.random() * 2 - 1) - y) * .45; d[i] = y * (1 - i / len) ** 3.2; } }
    verb = ctx.createConvolver(); verb.buffer = ir; verb.connect(node(.5, music)); room = node(.5, verb);
    load();
  }
  let trickBuf = null; const play = b => { if (!b || !on.fx || !ctx) return; const s = ctx.createBufferSource(); s.buffer = b; s.connect(node(.8, fx)); s.start(); };
  const wave = (d, r = ctx.sampleRate) => { const b = ctx.createBuffer(1, d.length, r); b.getChannelData(0).set(d); return b; }, hasCall = v => v.call && Object.hasOwn(CALLS, v.call);
  function load() { const v = voice, lost = () => { bad++; }; purrBuf = trickBuf = null; meows = []; bad = got = 0; if (v.call) { if (hasCall(v)) { meows = CALLS[v.call].map(q => wave(callWave(q, 32000), 32000)); purrBuf = wave(humWave(32000), 32000); if (want) purr(want); } return; } if (v.trick) ctx.decodeAudioData(bytes(v.trick)).then(b => { got++; if (v === voice) trickBuf = b; }).catch(lost); ctx.decodeAudioData(bytes(v.purr)).then(b => { got++; if (v !== voice) return; purrBuf = loop(b); if (want) purr(want); }).catch(lost); v.meow.forEach((m, i) => ctx.decodeAudioData(bytes(m)).then(b => { got++; if (v === voice) meows[i] = b; }).catch(lost)); }
  /* 乐器 */
  function pluck(m) { // 拨弦：Karplus-Strong
    if (strings.has(m)) return strings.get(m); const r = ctx.sampleRate, p = r / hz(m), n = Math.floor(r * 3.2), b = ctx.createBuffer(1, n, r), d = b.getChannelData(0), N = Math.floor(p), line = new Float32Array(N); let y = 0; for (let i = 0; i < N; i++) { y += ((Math.random() * 2 - 1) - y) * .38; line[i] = y; } const q = line.reduce((a, v) => a + v, 0) / N; for (let i = 0; i < N; i++) line[i] -= q;
    for (let i = 0, k = 0, last = 0; i < n; i++) { const v = line[k]; d[i] = v * Math.min(1, i / 60) * Math.min(1, (n - i) / 4000); line[k] = (v * .56 + last * .44) * .9975; last = v; k = (k + 1) % N; } let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); for (let i = 0; i < n; i++) d[i] *= .8 / top; b.rate = N / p; strings.set(m, b); return b;
  }
  function string(m, t, g, slide) { const s = ctx.createBufferSource(), b = pluck(m), f = ctx.createBiquadFilter(), a = node(g, music); a.connect(room); f.type = 'lowpass'; f.frequency.value = 2600; s.buffer = b; s.playbackRate.value = b.rate; if (slide) { s.playbackRate.setValueAtTime(b.rate * 2 ** (-slide / 12), t); s.playbackRate.setTargetAtTime(b.rate, t + .1, .05); } s.connect(f).connect(a); s.start(t); }
  function tone(type, m, t, d, g, to, attack = .01, detune = 0) { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.value = hz(m); o.detune.value = detune; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + attack); if (attack > 1) a.gain.setValueAtTime(g, t + d - attack); a.gain[attack > 1 ? 'linearRampToValueAtTime' : 'exponentialRampToValueAtTime'](attack > 1 ? 0 : .0001, t + d); o.connect(a); for (const x of to) a.connect(x); o.start(t); o.stop(t + d + .05); }
  const keys = (m, t, d, g) => { tone('sine', m, t, d, g, [music, room]); tone('sine', m + 12, t, d * .4, g * .22, [music]); tone('triangle', m, t, d * .7, g * .16, [music]); };
  const bell = (m, t, g) => { tone('sine', m, t, 3.4, g, [music, room]); tone('sine', m + 19.02, t, .9, g * .25, [room]); };
  function pad(ms, t, d, g) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .6; f.frequency.setValueAtTime(320, t); f.frequency.linearRampToValueAtTime(950, t + d * .5); f.frequency.linearRampToValueAtTime(320, t + d); f.connect(music); f.connect(room); for (const m of ms) for (const x of [-6, 6]) tone('sawtooth', m, t, d, g, [f], d * .35, x); }
  /* 三首曲子：每次写一小段，写完再接下一段。at 是下一段开始的时刻 */
  const JADE = [38, 40, 42, 45, 47, 50, 52, 54, 57, 59, 62, 64, 66, 69, 71, 74], TUNE = [[[10, 1.5], [11, .5], [12, 2]], [[13, 1], [12, .5], [11, .5], [10, 2]], [[8, 1], [10, 1], [11, 2.5]], [[12, .75], [13, .25], [14, 1], [13, 2]], [[11, 1], [10, .5], [8, .5], [7, 2.5]], [[13, 2], [15, 2]], [[10, .5], [8, .5], [9, 1], [8, 2.5]]], END = [[[9, 1], [8, 1], [10, 3]], [[11, .5], [12, .5], [11, 1], [10, 3]]];
  const WARM = [[41, 57, 60, 64, 67], [40, 55, 59, 62, 67], [38, 57, 60, 65, 69], [43, 59, 62, 65, 69], [36, 55, 59, 64, 67], [45, 55, 60, 64, 67], [38, 57, 60, 65, 69], [43, 57, 59, 65, 67]], SUN = [72, 74, 76, 79, 81, 84];
  const SKY = [[36, 55, 59, 62, 66], [41, 57, 60, 64, 67], [33, 55, 60, 64, 71], [38, 57, 61, 64, 66]], STAR = [[74, 78, 79, 83, 86], [76, 79, 81, 84, 88], [76, 79, 83, 84, 88], [73, 76, 78, 81, 85]];
  const PLAY = {
    jiangnan() { const beat = night ? 1.12 : .92, line = bar % 4 === 3 ? pick(END) : pick(TUNE); let t = at; if (bar % 2 === 0) { string(JADE[0], t, .30); string(JADE[3], t + .06, .20); } for (const [k, d] of line) { string(JADE[k], t + rnd(0, .02), rnd(.34, .44), Math.random() < .3 ? 2 : 0); if (d >= 2 && Math.random() < .5) string(JADE[k - 5], t + beat, .16); t += d * beat; } return t - at + (bar % 4 === 3 ? rnd(2.5, 4.5) : rnd(.4, 1.4)); },
    butter() { const beat = night ? .92 : .8, c = WARM[bar % 8], t = at; keys(c[0], t, 3, .17); c.slice(1).forEach((m, i) => { keys(m, t + .03 * i + rnd(0, .015), 2.8, .06); if (i % 2) keys(m, t + beat * 2.5 + .02 * i, 1.4, .04); }); if (Math.random() < .75) { let x = pick([0, .5, 1]); for (let i = 0; i < pick([2, 3, 4]); i++) { keys(pick(SUN), t + beat * x, 1.5, rnd(.05, .08)); x += pick([.5, .5, 1]); } } return beat * 4; },
    capsule() { const i = bar % 4, d = 13, t = at; pad(SKY[i], t, d + 4, .016); tone('sine', SKY[i][0], t, d + 3, .09, [music], 3); let x = rnd(1, 3); while (x < d) { const m = pick(STAR[i]), g = rnd(.03, .055); bell(m, t + x, g); if (Math.random() < .5) bell(m, t + x + .75, g * .45); x += rnd(1.6, 4.2); } return d; }
  };
  function write() { if (ctx?.state === 'interrupted' && !document.hidden) ctx.resume().catch(() => {}); if (!ctx || !on.music || ctx.state !== 'running') return; if (at < ctx.currentTime) at = ctx.currentTime + .15; while (at < ctx.currentTime + 2) { at += (PLAY[style] || PLAY.butter)(); bar++; } }
  const level = (t = .8) => { if (ctx) music.gain.setTargetAtTime(on.music ? (night ? .72 : .86) * hushed : 0, ctx.currentTime, t); };
  let want = 0;
  function purr(sec) { want = 0; if (!on.fx || !ctx) return; if (!purrBuf) { want = sec; return; } const t = ctx.currentTime; if (!purring) { const s = ctx.createBufferSource(), g = node(0, fx); s.buffer = purrBuf; s.loop = true; s.playbackRate.value = rnd(.94, 1.04); s.connect(g); s.start(); purring = { s, g }; s.onended = () => { g.disconnect(); if (purring?.s === s) purring = null; }; } const { s, g } = purring; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(.75, t, .18); g.gain.setTargetAtTime(0, t + sec, .5); s.stop(t + sec + 2.5); }
  return {
    /* 关于页里的一行，没有声音时截图给我们看：状态、时钟走没走、放音乐的通道、解码成了几个、是不是嵌在别的页面里 */
    get apple() { return apple; },
    async state() { const t = ctx?.currentTime; await new Promise(r => setTimeout(r, 400)); let top = true; try { top = globalThis.top === globalThis.self; } catch { top = false; } return [ctx ? ctx.state : 'none', ctx ? (ctx.currentTime > t ? 'clock ok' : 'clock stopped') : '', ctx ? ctx.sampleRate + ' Hz' : '', 'session ' + (navigator.audioSession ? navigator.audioSession.type + '/' + navigator.audioSession.state : 'no'), 'silent ' + (quiet || '-'), 'files ' + got + (bad ? ', failed ' + bad : ''), top ? 'top' : 'framed', (on.music ? 'music' : '') + (on.fx ? '+fx' : '')].filter(Boolean).join(' · '); },
    /* 三种出声的办法各试一声 */
    async trial(k) {
      this.wake(); const ding = (t, f = 660) => Math.sin(2 * Math.PI * f * t) * Math.exp(-3 * t) * .6;
      if (k === 2) { await new Audio(wav(1.2, t => ding(t, 880))).play(); return; } if (!ctx) setup(); if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 1500))]);
      let to = ctx.destination; if (k === 3) { const d = ctx.createMediaStreamDestination(), el = new Audio(); el.srcObject = d.stream; to = d; await el.play(); setTimeout(() => { el.pause(); el.srcObject = null; }, 2500); }
      const n = Math.floor(ctx.sampleRate * 1.2), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = ding(i / ctx.sampleRate, k === 3 ? 1100 : 660); const x = ctx.createBufferSource(); x.buffer = b; x.connect(to); x.start();
    },
    get ready() { return !!ctx && ctx.state === 'running'; }, get ctx() { return ctx; }, get cats() { return meows.filter(Boolean).length + (purrBuf ? 1 : 0); },
    wake() { try { channel(); if (ctx && (stale || asked && ctx.state !== 'running' && performance.now() - asked > 1500)) renew(); if (!ctx) { if (!on.music && !on.fx) return; setup(); level(1.5); } if (ctx.state === 'running') asked = 0; else if (!document.hidden) { asked ||= performance.now(); ctx.resume()?.catch?.(() => {}); } if (!timer) timer = setInterval(write, 600); } catch (e) { console.error(e); } },
    set(o) { const was = on.music; Object.assign(on, o); if (on.music && !was) { at = 0; stale = apple && !!ctx; } if (ctx) channel(); level(.25); if (!on.fx && purring) { try { purring.s.stop(); } catch {} purring = null; } },
    /* 专属动作的声音；没有另录的就叫两声 */
    trick() { if (trickBuf) return play(trickBuf); this.meow(); setTimeout(() => this.meow(), 420); },
    /* 试听一声，不改现在的 */
    async hear(v) { this.wake(); if (!ctx) { setup(); level(1.5); } if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 1500))]); if (v.call && !hasCall(v)) return; const s = ctx.createBufferSource(); s.buffer = v.call ? wave(callWave(CALLS[v.call][0], 32000), 32000) : await ctx.decodeAudioData(bytes(v.meow[0])); s.connect(node(.8, out)); s.start(); },
    pet(v) { if (v === voice) return; voice = v; if (purring) { try { purring.s.stop(); } catch {} purring = null; } if (ctx) load(); },
    scene(s, n) { night = n; if (s !== style) { style = s; bar = 0; if (ctx) { hushed = 0; level(.25); setTimeout(() => { const old = music, v = verb; music = node(0, out); verb = ctx.createConvolver(); verb.buffer = v.buffer; verb.connect(node(.5, music)); room = node(.5, verb); old.disconnect(); at = 0; hushed = 1; level(1); }, 700); } } else level(1.5); },
    sleep(off) { if (!ctx) return; channel(off); asked = 0; (off ? ctx.suspend() : ctx.resume())?.catch?.(() => {}); },
    meow() { const b = pick(meows.filter(Boolean)); if (!b || !on.fx) return; const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rnd(.96, 1.12); s.connect(node(rnd(.7, .9), fx)); s.start(); },
    purr,
    page() { if (!ctx || !on.fx) return; const n = Math.floor(ctx.sampleRate * .34), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const x = i / n; d[i] = (Math.random() * 2 - 1) * (Math.sin(Math.PI * x) ** 2 * .5 + (x > .78 ? (1 - x) * 2.4 : 0)) * (.6 + .4 * Math.random()); } const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), t = ctx.currentTime; f.type = 'bandpass'; f.Q.value = .7; f.frequency.setValueAtTime(1400, t); f.frequency.linearRampToValueAtTime(4200, t + .3); s.buffer = b; s.connect(f).connect(node(.38, fx)); s.start(); },

    drop() { if (!ctx || !on.fx) return; const t = ctx.currentTime; tone('sine', 79, t, .5, .07, [fx]); tone('sine', 84, t + .09, .7, .06, [fx]); }
  };
}
