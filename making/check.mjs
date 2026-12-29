// SPDX-License-Identifier: Apache-2.0
// node making/check.mjs work.json : checks a work with the room's own rules
import { readFileSync } from 'node:fs';
const src = ['logic.js', 'works.js'].map(f => readFileSync(new URL('../web/' + f, import.meta.url), 'utf8')).join('\n'), checkWork = new Function(src + ';return checkWork;')();
let bad = 0; for (const f of process.argv.slice(2)) { let r; try { r = checkWork(JSON.parse(readFileSync(f, 'utf8'))); } catch (e) { r = { why: [e.message] }; } console.log(f + ': ' + (r.why.length ? '\n  ' + r.why.join('\n  ') : 'ok')); bad += r.why.length; } process.exit(bad ? 1 : 0);
