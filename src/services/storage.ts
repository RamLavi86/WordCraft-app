import type { LearnerState } from '../core/learning/types';
import { createLearner } from '../core/learning/engine';

export interface ProfileMeta {
  id: string;
  name: string;
  avatar: string; // emoji
  shirt: string; // avatar shirt colour
  age: number;
  createdAt: number;
}

export interface QuestState {
  step: number; // index into the main quest
  done: boolean;
  bridgeBuilt: boolean;
  gateOpen: boolean;
  petName: string | null;
}

/** Everything saved for one child. Local-only in Phase 1 (backend sync is Phase 4). */
export interface ProfileSave {
  meta: ProfileMeta;
  learner: LearnerState;
  xp: number;
  inventory: Record<string, number>;
  worldEdits: [string, number][];
  clearedHush: string[];
  quest: QuestState;
  crafted: string[];
  achievements: string[];
  /** YYYY-MM-DD -> seconds played */
  playSeconds: Record<string, number>;
  lanternDays: string[];
  milestones: string[];
  settings: { dailyLimitMin: number; noPlayAfter: string | null; hebrewHelp: boolean };
}

export interface FamilySave {
  version: 1;
  pin: string | null;
  profiles: ProfileMeta[];
}

const FAMILY_KEY = 'wordcraft.family.v1';
const profileKey = (id: string) => `wordcraft.profile.v1.${id}`;

function read<T>(key: string): T | null {
  try {
    const s = localStorage.getItem(key);
    return s ? (JSON.parse(s) as T) : null;
  } catch {
    return null;
  }
}
function write(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage full or blocked: the game still runs, progress just isn't saved */
  }
}

export function loadFamily(): FamilySave {
  return read<FamilySave>(FAMILY_KEY) ?? { version: 1, pin: null, profiles: [] };
}
export function saveFamily(f: FamilySave) {
  write(FAMILY_KEY, f);
}

export function newProfile(meta: ProfileMeta): ProfileSave {
  return {
    meta,
    learner: createLearner(meta.id, meta.age),
    xp: 0,
    inventory: { planks: 0, dirt: 4, stone: 0 },
    worldEdits: [],
    clearedHush: [],
    quest: { step: 0, done: false, bridgeBuilt: false, gateOpen: false, petName: null },
    crafted: [],
    achievements: [],
    playSeconds: {},
    lanternDays: [],
    milestones: [],
    settings: { dailyLimitMin: 30, noPlayAfter: null, hebrewHelp: true },
  };
}

export function loadProfile(id: string): ProfileSave | null {
  return read<ProfileSave>(profileKey(id));
}
export function saveProfile(p: ProfileSave) {
  write(profileKey(p.meta.id), p);
}
export function deleteProfile(id: string) {
  try {
    localStorage.removeItem(profileKey(id));
  } catch {
    /* ignore */
  }
}

/** XP needed to reach the next Wordsmith level grows gently. */
export function levelFromXp(xp: number): { level: number; into: number; need: number } {
  let level = 1, need = 60, rest = xp;
  while (rest >= need) {
    rest -= need;
    level++;
    need = Math.round(need * 1.25);
  }
  return { level, into: rest, need };
}

export const TITLES = ['Apprentice', 'Explorer', 'Builder', 'Word Finder', 'Wordsmith', 'Word Wizard', 'Island Hero'];
export const TITLES_HE = ['שוליה', 'חוקר', 'בנאי', 'מוצא מילים', 'נפח מילים', 'קוסם מילים', 'גיבור האי'];
