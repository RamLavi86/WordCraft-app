import { Player, system, world } from '@minecraft/server';
import { LearningEngine, createLearner } from '../../src/core/learning/engine';
import type { LearnerState } from '../../src/core/learning/types';
import { WORDS } from './data';
import { chunk, compactState, dayKey } from './logic';

/** Everything WordCraft remembers about one child, saved on their player in this world. */
export interface Profile {
  v: 1;
  created: number;
  age: number | null; // 7-11, chosen by the parent: sets which activities appear and how many new words a day
  hebrew: boolean;
  hushOn: boolean;
  restMin: number; // Tiko suggests a break after this many minutes a day (0 = off)
  xp: number;
  chapter: number;
  chapterIntro: number; // last chapter whose story intro was played
  day: string;
  practiceToday: number;
  diamondsToday: number;
  restSaid: string;
  tasks: { day: string; ids: string[]; done: string[]; skips: number; yesterday: string[] };
  hush: { day: string; spawned: number; active: string | null; lastSpawn: number };
  lanternDays: string[];
  weeklyClaimed: string;
  playSeconds: Record<string, number>;
  heardHe: Record<string, number>; // how often a word's Hebrew meaning was played in the world
  log: { t: number; e: string }[]; // progress log for the parent page, newest last
}

const P_KEY = 'wc:profile';
const L_COUNT = 'wc:lc';
const L_PART = (i: number) => `wc:l${i}`;

export function newProfile(): Profile {
  return {
    v: 1, created: Date.now(), age: null, hebrew: true, hushOn: true, restMin: 45, xp: 0, chapter: 1, chapterIntro: 0,
    day: '', practiceToday: 0, diamondsToday: 0, restSaid: '',
    tasks: { day: '', ids: [], done: [], skips: 0, yesterday: [] },
    hush: { day: '', spawned: 0, active: null, lastSpawn: 0 },
    lanternDays: [], weeklyClaimed: '', playSeconds: {}, heardHe: {}, log: [],
  };
}

export interface Session {
  profile: Profile;
  engine: LearningEngine;
  busy: boolean; // a WordCraft form is open
  dirty: boolean;
  isNew: boolean;
  lastLabel: Map<string, number>;
  heldItem: string;
  engineDay: string;
}

const sessions = new Map<string, Session>();

function readJson<T>(player: Player, key: string): T | undefined {
  const s = player.getDynamicProperty(key);
  if (typeof s !== 'string' || !s) return undefined;
  try {
    return JSON.parse(s) as T;
  } catch {
    return undefined;
  }
}

function loadLearner(player: Player): LearnerState | undefined {
  const n = player.getDynamicProperty(L_COUNT);
  if (typeof n !== 'number' || n <= 0) return undefined;
  let s = '';
  for (let i = 0; i < n; i++) {
    const part = player.getDynamicProperty(L_PART(i));
    if (typeof part !== 'string') return undefined;
    s += part;
  }
  try {
    return JSON.parse(s) as LearnerState;
  } catch {
    return undefined;
  }
}

function ageFor(age: Profile['age']) {
  return age ?? 7;
}

export function session(player: Player): Session {
  let s = sessions.get(player.id);
  if (s) return s;
  const stored = readJson<Profile>(player, P_KEY);
  const profile = { ...newProfile(), ...(stored ?? {}) };
  const learner = loadLearner(player) ?? createLearner(player.id, ageFor(profile.age), profile.chapter);
  learner.level = profile.chapter;
  learner.ageYears = ageFor(profile.age);
  const engine = new LearningEngine(WORDS, learner, Date.now, (Date.now() & 0xffff) + 7);
  s = { profile, engine, busy: false, dirty: !stored, isNew: !stored, lastLabel: new Map(), heldItem: '', engineDay: '' };
  sessions.set(player.id, s);
  return s;
}

/** One learning session per day, so the daily new-word quota applies. */
export function ensureEngineDay(s: Session) {
  const d = dayKey(Date.now());
  if (s.engineDay !== d) {
    if (s.engineDay) s.engine.endSession();
    s.engine.startSession();
    s.engineDay = d;
  }
}

/** Add an entry to the parent's progress log (kept to the last 150). */
export function addLog(s: Session, e: string) {
  s.profile.log.push({ t: Date.now(), e });
  while (s.profile.log.length > 150) s.profile.log.shift();
  s.dirty = true;
}

export function setAge(s: Session, age: number) {
  s.profile.age = age;
  s.engine.state.ageYears = age;
  s.dirty = true;
}

export function save(player: Player) {
  const s = sessions.get(player.id);
  if (!s || !player.isValid) return;
  try {
    player.setDynamicProperty(P_KEY, JSON.stringify(s.profile));
    const parts = chunk(JSON.stringify(compactState(s.engine.state)));
    const old = player.getDynamicProperty(L_COUNT);
    parts.forEach((p, i) => player.setDynamicProperty(L_PART(i), p));
    if (typeof old === 'number') for (let i = parts.length; i < old; i++) player.setDynamicProperty(L_PART(i), undefined);
    player.setDynamicProperty(L_COUNT, parts.length);
    s.dirty = false;
  } catch (e) {
    console.warn(`[WordCraft] save failed: ${e}`);
  }
}

export function resetPlayer(player: Player) {
  sessions.delete(player.id);
  const n = player.getDynamicProperty(L_COUNT);
  if (typeof n === 'number') for (let i = 0; i < n; i++) player.setDynamicProperty(L_PART(i), undefined);
  player.setDynamicProperty(L_COUNT, undefined);
  player.setDynamicProperty(P_KEY, undefined);
}

export function forget(playerId: string) {
  sessions.delete(playerId);
}

export function allSessions() {
  return sessions;
}

/** Save changed profiles every 5 seconds. */
export function startAutosave() {
  system.runInterval(() => {
    for (const p of world.getAllPlayers()) {
      const s = sessions.get(p.id);
      if (s?.dirty) save(p);
    }
  }, 100);
}
