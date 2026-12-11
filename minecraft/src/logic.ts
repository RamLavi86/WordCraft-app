// Pure game logic (no Minecraft APIs) so it can be unit-tested in Node.
import type { LearnerState, WordItem } from '../../src/core/learning/types';

export interface McWord extends WordItem {
  heIpa: string;
  mc: string[];
}

export interface Task {
  id: string;
  chapter: number;
  kind: 'find' | 'collect' | 'make';
  word: string;
  count: number;
  targets: string[];
  en: string;
  he: string;
}

export interface Chapter {
  n: number;
  en: string;
  he: string;
  words: string[];
}

/** Match a Minecraft type id ("minecraft:oak_log") against a pattern ("*_log", "cow"). */
export function idMatches(typeId: string, pattern: string): boolean {
  const id = typeId.includes(':') ? typeId.split(':')[1] : typeId;
  if (pattern === id) return true;
  if (pattern.startsWith('*') && pattern.endsWith('*')) return id.includes(pattern.slice(1, -1));
  if (pattern.startsWith('*')) return id.endsWith(pattern.slice(1));
  if (pattern.endsWith('*')) return id.startsWith(pattern.slice(0, -1));
  return false;
}

/** Find the word a Minecraft thing is named by. kind: e = entity, b = block, i = item. */
export function wordFor(words: McWord[], kind: 'e' | 'b' | 'i', typeId: string): McWord | undefined {
  for (const w of words) {
    for (const m of w.mc) {
      if (m[0] === kind && m[1] === ':' && idMatches(typeId, m.slice(2))) return w;
    }
  }
  return undefined;
}

/** Small seeded PRNG for reproducible daily picks. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function shuffle<T>(arr: T[], rnd: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Daily tasks: up to 2 from the current chapter and the rest as review from earlier chapters,
 * never repeating yesterday's tasks when there is another choice.
 */
export function pickDailyTasks(tasks: Task[], chapter: number, seed: number, yesterday: string[], n = 3): Task[] {
  const rnd = seeded(seed);
  const pool = tasks.filter((t) => t.chapter <= chapter);
  const fresh = (list: Task[]) => {
    const f = list.filter((t) => !yesterday.includes(t.id));
    return f.length ? f : list;
  };
  const current = shuffle(fresh(pool.filter((t) => t.chapter === chapter)), rnd);
  const older = shuffle(fresh(pool.filter((t) => t.chapter < chapter)), rnd);
  const out: Task[] = [];
  const nCurrent = older.length ? Math.min(2, current.length) : n;
  for (const t of current) if (out.length < nCurrent) out.push(t);
  for (const t of older) if (out.length < n) out.push(t);
  for (const t of current) if (out.length < n && !out.includes(t)) out.push(t);
  return out;
}

/** A replacement task when the child skips one (e.g. no pandas nearby). */
export function replacementTask(tasks: Task[], chapter: number, current: string[], seed: number): Task | undefined {
  const pool = tasks.filter((t) => t.chapter <= chapter && !current.includes(t.id));
  if (!pool.length) return undefined;
  return pool[Math.floor(seeded(seed)() * pool.length)];
}

/**
 * Chapter progress: share of the chapter's words heard correctly on at least two different days
 * (Leitner box ≥ 2 for recognition). Spacing makes a chapter take several days.
 */
export function chapterProgress(state: LearnerState, chapter: Chapter): { done: number; total: number; complete: boolean } {
  let done = 0;
  for (const id of chapter.words) {
    const box = state.items[id]?.abilities.recognition?.box ?? 0;
    if (box >= 2) done++;
  }
  return { done, total: chapter.words.length, complete: done === chapter.words.length };
}

/** Plausible misspellings for "which word is spelled right?" (digraph drop, vowel swap, b/d, letter order). */
export function spellingVariants(word: string, rnd: () => number, n = 2): string[] {
  const out = new Set<string>();
  const vowels = 'aeiou';
  const add = (s: string) => {
    if (s && s !== word && /^[a-z]+$/.test(s)) out.add(s);
  };
  for (const dg of ['sh', 'ch', 'th', 'ck', 'ee', 'oo', 'oa']) {
    const i = word.indexOf(dg);
    if (i >= 0) add(word.slice(0, i) + dg[0] + word.slice(i + 2));
  }
  if (/[bd]/.test(word)) add(word.replace(/[bd]/, (c) => (c === 'b' ? 'd' : 'b')));
  const vi = [...word].map((c, i) => (vowels.includes(c) ? i : -1)).filter((i) => i >= 0);
  for (const i of shuffle(vi, rnd)) {
    const alt = shuffle([...vowels].filter((v) => v !== word[i]), rnd)[0];
    add(word.slice(0, i) + alt + word.slice(i + 1));
  }
  for (let i = 1; i < word.length - 1; i++) add(word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2));
  const dbl = word.match(/(.)\1/);
  if (dbl) add(word.replace(dbl[0], dbl[1]));
  else if (word.length > 2) add(word.slice(0, -1) + word[word.length - 1] + word[word.length - 1]);
  return shuffle([...out], rnd).slice(0, n);
}

export interface Loot {
  item: string;
  count: number;
}

/** Hush block treasure. Rare items are always possible, never purchasable. */
export function rollLoot(rnd: () => number): Loot[] {
  const common: Loot[] = [
    { item: 'minecraft:iron_ingot', count: 3 },
    { item: 'minecraft:bread', count: 3 },
    { item: 'minecraft:oak_log', count: 8 },
    { item: 'minecraft:apple', count: 3 },
    { item: 'minecraft:coal', count: 5 },
    { item: 'minecraft:gold_ingot', count: 2 },
    { item: 'minecraft:emerald', count: 2 },
    { item: 'minecraft:cooked_beef', count: 3 },
  ];
  const rare: Loot[] = [
    { item: 'minecraft:diamond', count: 1 },
    { item: 'minecraft:golden_apple', count: 1 },
    { item: 'minecraft:name_tag', count: 1 },
    { item: 'minecraft:saddle', count: 1 },
  ];
  const out = shuffle(common, rnd).slice(0, 2);
  if (rnd() < 0.12) out.push(rare[Math.floor(rnd() * rare.length)]);
  return out;
}

/** Wordsmith level from WordCraft XP (separate from Minecraft XP). */
export function levelFromXp(xp: number): { level: number; into: number; need: number } {
  let level = 1, need = 60, rest = xp;
  while (rest >= need) {
    rest -= need;
    level++;
    need = Math.round(need * 1.25);
  }
  return { level, into: rest, need };
}

export const TITLES = ['Apprentice', 'Explorer', 'Builder', 'Word Finder', 'Wordsmith', 'Word Wizard', 'Library Hero', 'Word Master'];

export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Week key (weeks start on Sunday, as in Israel). */
export function weekKey(ts: number): string {
  const d = new Date(ts);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay());
  return dayKey(d.getTime());
}

export function daysThisWeek(days: string[], ts: number): number {
  const wk = weekKey(ts);
  return days.filter((d) => weekKey(new Date(`${d}T12:00:00`).getTime()) === wk).length;
}

/** Split a long string into pieces that fit Minecraft's dynamic-property size limit. */
export function chunk(s: string, size = 30000): string[] {
  const out: string[] = [];
  for (let i = 0; i < s.length; i += size) out.push(s.slice(i, i + size));
  return out.length ? out : [''];
}

/** Keep the learner state small enough to store: only the most recent events are kept. */
export function compactState(state: LearnerState, maxEvents = 250): LearnerState {
  return { ...state, events: state.events.slice(-maxEvents) };
}

export type QKind = 'listen' | 'read' | 'spell' | 'type';

/**
 * Which activities a practice round uses, by age. Everyone is an English learner, so listening
 * stays in every round; reading starts at 8, spelling at 9, typing at 10.
 */
export function planQuestions(age: number, n: number, productionDifficulty: number, rnd: () => number): QKind[] {
  const weights: [QKind, number][] = [['listen', 1]];
  if (age >= 8) weights.push(['read', age === 8 ? 0.5 : 1]);
  if (age >= 9) weights.push(['spell', age === 9 ? 0.6 : 1]);
  if ((age >= 10 && productionDifficulty >= 3) || (age >= 11 && productionDifficulty >= 2)) weights.push(['type', 0.5]);
  const total = weights.reduce((a, [, w]) => a + w, 0);
  const out: QKind[] = ['listen']; // always start with an easy listening question
  while (out.length < n) {
    let r = rnd() * total;
    for (const [k, w] of weights) {
      if ((r -= w) <= 0) {
        out.push(k);
        break;
      }
    }
  }
  return out;
}

/** Text progress bar that renders in Minecraft's font: green filled, grey empty. */
export function bar(done: number, total: number, width = 10): string {
  const n = total > 0 ? Math.max(0, Math.min(width, Math.round((done / total) * width))) : 0;
  return `§a${'|'.repeat(n * 2)}§8${'|'.repeat((width - n) * 2)}§r`;
}
