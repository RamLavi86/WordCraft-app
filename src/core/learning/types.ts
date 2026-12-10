// Pure learning-engine types. No DOM, no Three.js: this module must stay testable in Node.

/** The four abilities tracked separately for every word (spec 5.3). */
export type Ability = 'recognition' | 'reading' | 'production' | 'application';
export const ABILITIES: Ability[] = ['recognition', 'reading', 'production', 'application'];

export type ActivityType =
  | 'listen_tap' // hear the word, tap the picture        -> recognition
  | 'blend_it' // decode letters, choose the picture      -> reading
  | 'word_craft' // spell the word from letter blocks     -> production
  | 'conversation'; // use the word in a dialogue choice  -> application

export const ACTIVITY_ABILITY: Record<ActivityType, Ability> = {
  listen_tap: 'recognition',
  blend_it: 'reading',
  word_craft: 'production',
  conversation: 'application',
};

export interface CraftInfo {
  gives: string; // block or item id produced when crafted
  count: number;
}

export interface WordItem {
  id: string;
  en: string;
  he: string;
  emoji: string;
  level: number;
  topic: string;
  phonics: string[];
  confusables?: string[];
  craft?: CraftInfo;
  sentence?: string;
}

/** Immutable record of one learning interaction (spec 9.3). */
export interface LearningEvent {
  id: string;
  profileId: string;
  ts: number;
  itemId: string;
  ability: Ability;
  activity: ActivityType;
  difficulty: Difficulty;
  correct: boolean;
  responseMs: number;
  hintsUsed: number;
  attempt: number;
  sessionId: string;
  /** What the child actually gave when wrong (a word id, or a spelling). */
  given?: string;
}

export type Difficulty = 1 | 2 | 3;

export interface AbilityProgress {
  box: number; // Leitner box 0..5 (5 = mastered)
  due: number; // epoch ms when next review is due
  correctDays: string[]; // distinct YYYY-MM-DD days with an unaided correct answer
  seen: number;
  correct: number;
  lastTs: number;
}

export interface ItemProgress {
  itemId: string;
  introducedAt: number | null;
  abilities: Partial<Record<Ability, AbilityProgress>>;
}

export type MasteryState = 'new' | 'introduced' | 'learning' | 'known' | 'mastered';

export interface LearnerState {
  profileId: string;
  ageYears: number;
  /** Curriculum level the child is working at (placement or parent override). */
  level: number;
  difficulty: Record<Ability, Difficulty>;
  /** When each ability's difficulty last changed; adaptivity only looks at events after it. */
  difficultyChangedAt: Record<Ability, number>;
  items: Record<string, ItemProgress>;
  events: LearningEvent[];
  /** Per-session accuracy history used by adaptivity, newest last. */
  sessionAccuracy: number[];
}
