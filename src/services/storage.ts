import { toDateKey } from '../core/learning/mastery';
import type { BlockType, ChildProfile, FamilyState } from '../core/learning/types';

const STORAGE_KEY = 'wordcraft_island_family_v1';

export function defaultInventory(): Record<BlockType, number> {
  return {
    grass: 8,
    stone: 8,
    oak: 10,
    terracotta: 6,
    glass: 4,
    sand: 6,
    lantern: 3,
    blossom: 4,
    water: 2,
    bouncy: 2,
  };
}

export function createNewChildProfile(params: {
  nickname: string;
  avatarId: ChildProfile['avatarId'];
  birthYear: number;
  startLevel: 1 | 2 | 3 | 4 | 5 | 6;
  speakingEnabled?: boolean;
  dyslexiaSupport?: boolean;
}): ChildProfile {
  const now = Date.now();
  const today = toDateKey(now);
  const ageApprox = new Date(now).getFullYear() - params.birthYear;
  return {
    id: `child_${now}_${Math.random().toString(36).slice(2, 6)}`,
    nickname: params.nickname.trim(),
    avatarId: params.avatarId,
    birthYear: params.birthYear,
    createdAt: now,
    currentLevel: params.startLevel,
    skillLevels: {
      listening_vocab: params.startLevel,
      reading_vocab: params.startLevel,
      phonics_decoding: params.startLevel,
      spelling: Math.max(1, params.startLevel - 1),
    },
    speakingEnabled: params.speakingEnabled ?? ageApprox >= 9,
    dyslexiaSupport: params.dyslexiaSupport ?? ageApprox >= 9,
    dailyLimitMinutes: 30,
    bedtimeHour: 20,
    xp: 0,
    wordsmithLevel: 1,
    petUnlocked: false,
    petName: 'Pip',
    bridgeBuilt: false,
    bridgeSlotsFilled: [],
    craftedItems: [],
    completedQuests: [],
    achievements: [],
    lanternsLitDates: [today],
    milestones: ['הגעה אל אי הבית והדלקת הפנס של טיקו'],
    inventory: defaultInventory(),
    customBuildBlocks: [],
    customWords: [],
    todayMinutesPlayed: 0,
    lastPlayDate: today,
  };
}

export function createInitialFamilyState(): FamilyState {
  return {
    parentPin: '1234',
    parentEmail: 'parent@example.com',
    reportLanguage: 'he',
    reportTime: '20:30',
    goal: {
      id: 'goal_pizza',
      titleHebrew: 'ערב פיצה משפחתי',
      titleEnglish: 'Family Pizza Night',
      targetMasteredWords: 25,
      rewardTextHebrew: 'כשנכיר 25 מילים — מזמינים פיצה!',
      rewardTextEnglish: 'Reach 25 known words for Pizza Night!',
    },
    activeProfileId: null,
    children: [],
    events: [],
    sessions: [],
  };
}

export function loadFamilyState(): FamilyState {
  if (typeof window === 'undefined') return createInitialFamilyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialFamilyState();
    const parsed = JSON.parse(raw) as FamilyState;
    if (!parsed || !Array.isArray(parsed.children)) {
      return createInitialFamilyState();
    }
    return parsed;
  } catch {
    return createInitialFamilyState();
  }
}

export function saveFamilyState(state: FamilyState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota guard
  }
}

export function clearFamilyState(): FamilyState {
  const fresh = createInitialFamilyState();
  saveFamilyState(fresh);
  return fresh;
}

export function exportFamilyJson(state: FamilyState): string {
  return JSON.stringify(state, null, 2);
}

export function exportEventsCsv(state: FamilyState): string {
  const header = [
    'eventId',
    'profileId',
    'timestamp',
    'itemId',
    'skill',
    'ability',
    'activityType',
    'difficulty',
    'correct',
    'responseMs',
    'hintsUsed',
    'userInput',
  ].join(',');

  const rows = state.events.map((e) =>
    [
      e.eventId,
      e.profileId,
      new Date(e.timestamp).toISOString(),
      e.itemId,
      e.skill,
      e.ability,
      e.activityType,
      e.difficulty,
      e.correct,
      e.responseMs,
      e.hintsUsed,
      `"${(e.userInput || '').replace(/"/g, '""')}"`,
    ].join(',')
  );

  return [header, ...rows].join('\n');
}
