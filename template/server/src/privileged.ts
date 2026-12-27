// @ts-nocheck
// Not open source: see LICENSE-CLOSED.md or LICENSES.md. Do not change this file.
// © 2026 美好製造有限公司（WonderAgent），https://wonderagent.tw/ . All rights reserved.
import { definePrivilegedContracts, definePrivilegedHandlers, z } from "@hatch/space-sdk";
import { createDecipheriv, createHash, createPublicKey, verify } from "node:crypto";
import { readdirSync, readFileSync, statfsSync } from "node:fs";
import { join } from "node:path";
import { inflateRawSync } from "node:zlib";

export const contracts = definePrivilegedContracts({
  kitList: {
    request: z.object({}),
    response: z.object({ kits: z.array(z.object({ id: z.string(), name: z.string(), type: z.string() })), room: z.string(), shop: z.string() }),
    timeoutMs: 20_000,
  },
  kitPart: {
    request: z.object({ id: z.string().regex(/^[a-z0-9-]{1,40}$/), part: z.number().int().min(0).max(99) }),
    response: z.object({ part: z.string().nullable(), parts: z.number() }),
    timeoutMs: 20_000,
  },
  /** How large the disk is and how much of it is free, for the storage box. Two numbers, nothing else. */
  disk: {
    request: z.object({}),
    response: z.object({ total: z.number(), free: z.number() }),
    timeoutMs: 20_000,
  },
  /** The number of the newest release and a few lines about it. Sends nothing. */
  fetchNews: {
    request: z.object({}),
    response: z.object({ state: z.enum(["ok", "none", "net"]), version: z.string(), say: z.object({ hans: z.array(z.string()), hant: z.array(z.string()), en: z.array(z.string()) }) }),
    timeoutMs: 25_000,
  },
  /** Whether the program in this space is the one we released. */
  origin: {
    request: z.object({}),
    response: z.object({ state: z.enum(["original", "changed", "unsigned", "unknown"]), version: z.string(), files: z.array(z.string()) }),
    timeoutMs: 20_000,
  },
  /** What an ability pack says, after its signature is checked. kit is the pack kept in the database; "" reads the file. */
  openPack: {
    request: z.object({ id: z.string().regex(/^[a-z0-9-]{1,40}$/), kit: z.string().max(1_500_000) }),
    response: z.object({ text: z.string() }),
    timeoutMs: 20_000,
  },
  fetchPack: {
    request: z.object({ code: z.string().regex(/^SJ(-[0-9A-Z]{4}){3}$/) }),
    response: z.object({ ok: z.boolean(), why: z.string(), kit: z.string(), id: z.string(), name: z.string(), type: z.string() }),
    timeoutMs: 40_000,
  },
});

const NEWS: string = "https://github.com/fmrib00/nidoni-for-muse-space/releases/latest/download/news.json";
const SHOP: string = "https://redeem.wonderagent.tw";
const KEYS: Record<string, string> = {"shop-1":"MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAENm1sIWfjRRLOn5g0Igx3T6dMSJ8RMLf1sHGMR8aPy45har9Ca3VfVKC06znmXPFwvdwIqVoYStVR9K+nqpIXJA=="};
const RELEASE: Record<string, string> = {"release-1":"MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEmkuI8z2Af3DGLKJ45j+xwCc7WciofQYy1cLvltqy3EOOw2SFkfuwtbZQGrBiZ0mEWJYG4Tsa8xZIJiGzEzsSdQ=="};
const OLD: string[] = ["gift:cc580524ac6e49e8a7e87af107b0277e48bacafefcdc0c67b27c5e98a3a75a56"];

// The next line opens packs and checks their signatures. It is compressed on purpose (LICENSE-CLOSED.md); it reads files in shared/kits and makes no connection.
const PART=15e4,MAX=6e6,dir=()=>join(process.cwd(),"shared","kits");function readKit(r){const o=readFileSync(join(dir(),`${r}.kit`),"utf8");if(o.length>6e6)throw new Error("kit too large");const e=JSON.parse(o);if(e.kit!==1||e.id!==r)throw new Error("not a room kit");return e}function unlock(r,o){if(!r.enc)return r;if(r.enc.alg!=="aes-256-gcm")throw new Error("unknown lock");const e=Buffer.from((o??readFileSync(join(dir(),`${r.id}.key`),"utf8")).trim(),"base64"),n=createDecipheriv("aes-256-gcm",e,Buffer.from(r.enc.iv,"base64"));n.setAAD(Buffer.from(r.id)),n.setAuthTag(Buffer.from(r.enc.tag,"base64"));const t=Buffer.concat([n.update(Buffer.from(r.data,"base64")),n.final()]);return{...r,enc:0,data:t.toString("base64")}}function number(){try{return readFileSync(join(process.cwd(),"shared","room.id"),"utf8").trim().slice(0,64)}catch{return""}}function genuine(r){const o=createHash("sha256").update(Buffer.from(r.data,"base64")).digest("hex");if(OLD.includes(`${r.id}:${o}`))return r;const e=r.sig&&Object.hasOwn(KEYS,r.sig.k)?KEYS[r.sig.k]:"";if(!e||!r.sig)throw new Error("not signed");if(!r.room)throw new Error("no room");if(r.room!=="*"&&r.room!==number())throw new Error("another room's");const n=["shijian-pack-1",r.id,r.type,r.name,r.room,o].join(`
`),t={key:createPublicKey({key:Buffer.from(e,"base64"),format:"der",type:"spki"}),dsaEncoding:"ieee-p1363"};if(!verify("sha256",Buffer.from(n),t,Buffer.from(r.sig.s,"base64")))throw new Error("wrong signature");return r}const typeOf=r=>r.type?/^[a-z]{1,16}$/.test(r.type)?r.type:"unknown":"room";function uncover(r){const o=Buffer.from(r.data,"base64");let e=[...`little-room/${r.id}`].reduce((n,t)=>Math.imul(n^t.charCodeAt(0),16777619)>>>0,2166136261);for(let n=0;n<o.length;n++){e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);t=t+Math.imul(t^t>>>7,61|t)^t,o[n]=o[n]^(t^t>>>14)&255}return inflateRawSync(o,{maxOutputLength:2e6}).toString("utf8")}

export const handlers = definePrivilegedHandlers(contracts, {
  async kitList() {
    let files: string[];
    try {
      files = readdirSync(dir()).filter((f) => /^[a-z0-9-]{1,40}\.kit$/.test(f)).sort().slice(0, 500);
    } catch {
      return { kits: [], room: number(), shop: SHOP };
    }
    const kits: { id: string; name: string; type: string }[] = [];
    for (const file of files) {
      try {
        const kit = genuine(unlock(readKit(file.slice(0, -4))));
        kits.push({ id: kit.id, name: String(kit.name).slice(0, 30), type: typeOf(kit) });
      } catch {
        // Left out; the room still opens.
      }
    }
    return { kits, room: number(), shop: SHOP };
  },
  /** Looks whether there is a newer release. A plain download: no room number, no user data, nothing in the address or the body. What comes back is cut to a number and a few short lines of plain text; it is only shown, never followed. */
  async fetchNews() {
    const say = { hans: [] as string[], hant: [] as string[], en: [] as string[] };
    if (!NEWS.startsWith("https://")) return { state: "none" as const, version: "", say };
    try {
      const r = await fetch(NEWS, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(20_000) });
      if (r.status === 404) return { state: "none" as const, version: "", say };
      const text = r.ok ? await r.text() : "";
      if (!text || text.length > 20_000) return { state: "net" as const, version: "", say };
      const got = JSON.parse(text) as { version?: unknown; say?: Record<string, unknown> };
      if (typeof got.version !== "string" || !/^\d{1,3}(\.\d{1,3}){1,2}$/.test(got.version)) return { state: "net" as const, version: "", say };
      for (const k of ["hans", "hant", "en"] as const) {
        const list = got.say?.[k];
        if (Array.isArray(list)) say[k] = list.filter((x): x is string => typeof x === "string").slice(0, 3).map((x) => x.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").trim().slice(0, 200)).filter(Boolean);
      }
      return { state: "ok" as const, version: got.version, say };
    } catch {
      return { state: "net" as const, version: "", say };
    }
  },
  /** Redeeming. Runs only when the user has typed a code: sends the code and the room's random number to SHOP, takes back one pack (furniture, an ornament, a book, a style) and checks its signature. Sounds have nothing to do with it. This folder may be read-only here, so the pack goes back to the action, which keeps it in the database. */
  async fetchPack({ code }) {
    const no = (why: string) => ({ ok: false, why, kit: "", id: "", name: "", type: "" });
    if (!SHOP) return no("off");
    if (!SHOP.startsWith("https://") || !number()) return no("net");
    let got: { error?: string; kit?: Kit; key?: string };
    try {
      const r = await fetch(`${SHOP}/api/redeem`, { method: "POST", redirect: "error", headers: { "Content-Type": "application/json", "User-Agent": "shijian-room" }, body: JSON.stringify({ code, room: number() }), signal: AbortSignal.timeout(30_000) });
      const text = await r.text();
      if (text.length > 2 * MAX) return no("bad");
      got = JSON.parse(text);
    } catch {
      return no("net");
    }
    if (got.error || !got.kit) return no(["used", "unknown", "refunded", "void", "over", "later", "wait"].includes(got.error ?? "") ? String(got.error) : "shop");
    try {
      const kit = got.kit;
      if (kit.kit !== 1 || !/^[a-z0-9-]{1,40}$/.test(kit.id) || ["jiangnan", "butter", "capsule", "free", "love"].includes(kit.id)) return no("bad");
      const open = genuine(unlock(kit, got.key));
      return { ok: true, why: "", kit: JSON.stringify(open), id: open.id, name: String(open.name).slice(0, 30), type: typeOf(open) };
    } catch {
      return no("bad");
    }
  },
  async disk() {
    try {
      const s = statfsSync(process.cwd());
      return { total: s.blocks * s.bsize, free: s.bavail * s.bsize };
    } catch {
      return { total: 0, free: 0 };
    }
  },
  async origin() {
    let list: { version: string; files: Record<string, string> };
    let sig = { k: "", s: "" };
    try {
      list = JSON.parse(readFileSync(join(process.cwd(), "shijian", "release.json"), "utf8"));
      sig = JSON.parse(readFileSync(join(process.cwd(), "shijian", "release.sig"), "utf8"));
    } catch {
      list ??= { version: "", files: {} };
    }
    const version = String(list.version).slice(0, 20), files: string[] = [];
    const mine = Object.entries(list.files).filter(([f]) => /^space\/(server|client)\//.test(f) && !f.includes(".."));
    if (!mine.length) return { state: "unknown" as const, version, files };
    let read = 0;
    for (const [f, sha] of mine) {
      try {
        const now = createHash("sha256").update(readFileSync(join(process.cwd(), f.slice(6)))).digest("hex");
        read++;
        if (now !== sha) files.push(f.slice(6));
      } catch {
        files.push(f.slice(6));
      }
    }
    // Where the running space cannot see its own files, nothing can be said.
    if (!read) return { state: "unknown" as const, version, files: [] };
    const key = Object.hasOwn(RELEASE, sig.k) ? RELEASE[sig.k] : "";
    const text = ["shijian-release-1", list.version, ...Object.keys(list.files).sort().map((f) => `${f} ${list.files[f]}`)].join("\n");
    const ours = !!key && verify("sha256", Buffer.from(text), { key: createPublicKey({ key: Buffer.from(key, "base64"), format: "der", type: "spki" }), dsaEncoding: "ieee-p1363" as const }, Buffer.from(sig.s, "base64"));
    return { state: files.length ? ("changed" as const) : ours ? ("original" as const) : ("unsigned" as const), version, files: files.slice(0, 40) };
  },
  async openPack({ id, kit }) {
    try {
      const pack = genuine(kit ? (JSON.parse(kit) as Kit) : unlock(readKit(id)));
      return { text: pack.kit === 1 && pack.id === id && !pack.enc && typeOf(pack) === "skill" ? uncover(pack) : "" };
    } catch {
      return { text: "" };
    }
  },
  async kitPart({ id, part }) {
    try {
      const text = JSON.stringify(genuine(unlock(readKit(id))));
      return { part: text.slice(part * PART, (part + 1) * PART), parts: Math.ceil(text.length / PART) };
    } catch {
      return { part: null, parts: 0 };
    }
  },
});
