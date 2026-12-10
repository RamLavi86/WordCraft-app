import type { Ability, Difficulty, LearnerState } from './types';
import { ABILITIES } from './types';

/** Target ~80% success (spec 5.5). */
export const RAISE_ABOVE = 0.9;
export const LOWER_BELOW = 0.65;
const MIN_EVENTS_TO_CHANGE = 10;

/** Accuracy over recent first-attempt events. Response time is deliberately ignored. */
export function recentAccuracy(state: LearnerState, ability?: Ability, since = 0, last = 20): { acc: number; n: number } {
  const evs = state.events.filter((e) => e.ts >= since && e.attempt === 1 && (!ability || e.ability === ability)).slice(-last);
  if (evs.length === 0) return { acc: 0, n: 0 };
  const ok = evs.filter((e) => e.correct && e.hintsUsed === 0).length;
  return { acc: ok / evs.length, n: evs.length };
}

/**
 * Adjust per-ability difficulty from evidence gathered since the last change.
 * Returns the abilities whose difficulty changed (for logging and tests).
 */
export function adapt(state: LearnerState, now: number): { ability: Ability; from: Difficulty; to: Difficulty }[] {
  const changes: { ability: Ability; from: Difficulty; to: Difficulty }[] = [];
  for (const a of ABILITIES) {
    const { acc, n } = recentAccuracy(state, a, state.difficultyChangedAt[a]);
    if (n < MIN_EVENTS_TO_CHANGE) continue;
    const from = state.difficulty[a];
    let to = from;
    if (acc > RAISE_ABOVE && from < 3) to = (from + 1) as Difficulty;
    else if (acc < LOWER_BELOW && from > 1) to = (from - 1) as Difficulty;
    if (to !== from) {
      state.difficulty[a] = to;
      state.difficultyChangedAt[a] = now;
      changes.push({ ability: a, from, to });
    }
  }
  return changes;
}

/** How many brand-new words to introduce in one session (spec 5.5: 3–8, fewer for younger kids). */
export function newItemsPerSession(state: LearnerState): number {
  const base = state.ageYears <= 7 ? 3 : state.ageYears <= 8 ? 4 : 5;
  const { acc, n } = recentAccuracy(state, undefined, 0, 30);
  if (n < 10) return base;
  if (acc > RAISE_ABOVE) return Math.min(8, base + 2);
  if (acc < LOWER_BELOW) return Math.max(1, base - 2);
  return base;
}
