// 由 tools/build.mjs 生成。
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
