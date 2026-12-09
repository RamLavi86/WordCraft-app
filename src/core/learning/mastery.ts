import type {
  AbilityProgress,
  AbilityType,
  ActivityType,
  ItemProgress,
  LearningEvent,
  LearningItem,
  MasteryStage,
} from './types';

export const DAY_MS = 86_400_000;
export const LEITNER_INTERVAL_DAYS: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 0.25, // 6 hours
  2: 1,
  3: 3,
  4: 7,
  5: 14,
};

export function toDateKey(timestampMs: number): string {
  const d = new Date(timestampMs);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function activityToAbility(activity: ActivityType): AbilityType {
  switch (activity) {
    case 'listen_and_tap':
      return 'recognition';
    case 'picture_to_word':
    case 'word_to_picture':
    case 'blend_it':
    case 'story_pages':
      return 'reading';
    case 'word_crafting':
    case 'say_it':
      return 'production';
    case 'conversation':
    case 'build_to_spec':
      return 'application';
  }
}

function emptyAbilities(): Record<AbilityType, AbilityProgress> {
  return {
    recognition: { attempts: 0, correct: 0, lastTimestamp: 0, mastered: false },
    reading: { attempts: 0, correct: 0, lastTimestamp: 0, mastered: false },
    production: { attempts: 0, correct: 0, lastTimestamp: 0, mastered: false },
    application: { attempts: 0, correct: 0, lastTimestamp: 0, mastered: false },
  };
}

/**
 * Pure, deterministic derivation of an item's mastery state and 4-ability breakdown
 * from the append-only LearningEvent log (§5.3 & §9.3).
 */
export function computeItemProgress(
  itemId: string,
  events: readonly LearningEvent[],
  nowMs: number = Date.now(),
  requiresProduction: boolean = true
): ItemProgress {
  const itemEvents = events
    .filter((e) => e.itemId === itemId)
    .slice()
    .sort((a, b) => a.timestamp - b.timestamp);

  const abilities = emptyAbilities();
  let leitnerBox: 1 | 2 | 3 | 4 | 5 = 1;
  let introducedAt: number | null = null;
  let knownAt: number | null = null;
  let lastReviewedAt: number | null = null;
  let totalAttempts = 0;
  let totalCorrect = 0;
  const distinctDaySet = new Set<string>();
  const activitySet = new Set<ActivityType>();

  for (const ev of itemEvents) {
    if (introducedAt === null) {
      introducedAt = ev.timestamp;
    }
    lastReviewedAt = ev.timestamp;
    totalAttempts += 1;

    const ability = ev.ability || activityToAbility(ev.activityType);
    const ab = abilities[ability];
    ab.attempts += 1;
    ab.lastTimestamp = ev.timestamp;

    if (ev.correct) {
      totalCorrect += 1;
      ab.correct += 1;
      distinctDaySet.add(toDateKey(ev.timestamp));
      activitySet.add(ev.activityType);

      // Production & application give stronger evidence than recognition alone
      const isStrongRecall = ability === 'production' || ability === 'application';
      if (ev.hintsUsed === 0) {
        leitnerBox = Math.min(5, leitnerBox + (isStrongRecall ? 1 : 1)) as 1 | 2 | 3 | 4 | 5;
      }
      if (ab.correct >= 2 && ab.correct / ab.attempts >= 0.65) {
        ab.mastered = true;
      }
    } else {
      leitnerBox = Math.max(1, leitnerBox - 1) as 1 | 2 | 3 | 4 | 5;
    }

    const hasProduction = !requiresProduction || abilities.production.correct >= 1;
    if (
      knownAt === null &&
      distinctDaySet.size >= 3 &&
      activitySet.size >= 2 &&
      hasProduction
    ) {
      knownAt = ev.timestamp;
    }
  }

  let stage: MasteryStage = 'new';
  if (totalAttempts === 0) {
    stage = 'new';
  } else if (totalCorrect === 0 && totalAttempts <= 2) {
    stage = 'introduced';
  } else {
    stage = 'learning';
    if (knownAt !== null) {
      stage = 'known';
      // Mastered: still answered correctly after a 14+ day gap since becoming known
      const postKnownMastered = itemEvents.some(
        (ev) => ev.correct && ev.timestamp - knownAt! >= 14 * DAY_MS
      );
      if (postKnownMastered) {
        stage = 'mastered';
      }
    }
  }

  const intervalDays = LEITNER_INTERVAL_DAYS[leitnerBox];
  const nextReviewAt =
    lastReviewedAt !== null ? lastReviewedAt + intervalDays * DAY_MS : nowMs;

  return {
    itemId,
    stage,
    leitnerBox,
    introducedAt,
    knownAt,
    lastReviewedAt,
    nextReviewAt,
    totalAttempts,
    totalCorrect,
    distinctDays: Array.from(distinctDaySet),
    activityTypesUsed: Array.from(activitySet),
    abilities,
  };
}

export function buildProgressMap(
  items: readonly LearningItem[],
  events: readonly LearningEvent[],
  nowMs: number = Date.now()
): Record<string, ItemProgress> {
  const map: Record<string, ItemProgress> = {};
  for (const item of items) {
    const requiresProd = item.kind === 'word' || item.kind === 'sight_word';
    map[item.id] = computeItemProgress(item.id, events, nowMs, requiresProd);
  }
  return map;
}

export interface FourAbilitySummary {
  recognitionKnown: number;
  readingKnown: number;
  productionKnown: number;
  applicationKnown: number;
  fullyKnownWords: number;
  masteredWords: number;
  totalTracked: number;
}

/**
 * Computes separate word counts per ability (§5.3).
 * Never conflates picture recognition with reading, spelling, or application.
 */
export function getFourAbilitySummary(
  items: readonly LearningItem[],
  progressMap: Record<string, ItemProgress>
): FourAbilitySummary {
  let recognitionKnown = 0;
  let readingKnown = 0;
  let productionKnown = 0;
  let applicationKnown = 0;
  let fullyKnownWords = 0;
  let masteredWords = 0;

  for (const item of items) {
    const p = progressMap[item.id];
    if (!p) continue;
    if (p.abilities.recognition.mastered) recognitionKnown += 1;
    if (p.abilities.reading.mastered) readingKnown += 1;
    if (p.abilities.production.mastered) productionKnown += 1;
    if (p.abilities.application.mastered) applicationKnown += 1;
    if (p.stage === 'known' || p.stage === 'mastered') fullyKnownWords += 1;
    if (p.stage === 'mastered') masteredWords += 1;
  }

  return {
    recognitionKnown,
    readingKnown,
    productionKnown,
    applicationKnown,
    fullyKnownWords,
    masteredWords,
    totalTracked: items.length,
  };
}
