// 由 tools/build.mjs 生成。
type Three = { hans: string; hant: string; en: string };
export interface Skill { id: string; names: Three; say: Three; old: number; on: string[]; from: string; show: string; needs: string[]; time: string; max: number; set: { id: string; type: string; names: Three; options: { id: string; names: Three }[]; def: string }[]; ask: string; bank: Record<string, { out: string[]; tag: string }[]> }
type Saved = Record<string, string>;
export function openSkill(k: unknown, id: string): Skill;
export function skillSet(spec: Skill, saved: Saved): Saved;
export function skillNext(spec: Skill, saved: Saved, lang: string, i: number): string[];
export function skillAsk(spec: Skill, saved: Saved): string;
export function skillTime(t: string): string;
