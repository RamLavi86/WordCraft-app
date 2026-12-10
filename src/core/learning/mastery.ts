import type { Ability, AbilityProgress, ItemProgress, LearningEvent, MasteryState } from './types';
import { ABILITIES } from './types';

const DAY = 24 * 60 * 60 * 1000;
const MIN = 60 * 1000;

/** Leitner review intervals in days, indexed by box. Box 5 = mastered. */
export const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30];

/** A review counts as "on time" if it happens up to 6 hours before it is due. */
const DUE_GRACE = 6 * 60 * 60 * 1000;

export function dayKey(ts: number): string {
  const d = new Date(ts);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function emptyAbility(now: number): AbilityProgress {
  return { box: 0, due: now, correctDays: [], seen: 0, correct: 0, lastTs: 0 };
}

/**
 * Apply one event to an ability's progress. Pure: returns a new object.
 * - Unaided correct when due: move up one box.
 * - Correct but early: no promotion (prevents cramming from inflating mastery).
 * - Correct with hints: stays in its box, comes back soon.
 * - Wrong: drops to box 1 (or 0), comes back within the session.
 */
export function applyEvent(prev: AbilityProgress, ev: LearningEvent): AbilityProgress {
  const p: AbilityProgress = { ...prev, correctDays: [...prev.correctDays] };
  const now = ev.ts;
  p.seen += 1;
  p.lastTs = now;

  if (ev.correct && ev.hintsUsed === 0) {
    p.correct += 1;
    const dk = dayKey(now);
    if (!p.correctDays.includes(dk)) {
      p.correctDays.push(dk);
      if (p.correctDays.length > 12) p.correctDays.shift();
    }
    const onTime = p.box === 0 || now >= p.due - DUE_GRACE;
    if (onTime) {
      p.box = Math.min(5, p.box + 1);
      p.due = now + BOX_INTERVAL_DAYS[p.box] * DAY;
    }
  } else if (ev.correct) {
    p.due = p.box === 0 ? now + 3 * MIN : now + DAY;
  } else {
    p.box = p.box >= 2 ? 1 : 0;
    p.due = now + 2 * MIN;
  }
  return p;
}

export function isAbilityKnown(a: AbilityProgress | undefined): boolean {
  return !!a && a.correctDays.length >= 3;
}

export function isAbilityMastered(a: AbilityProgress | undefined): boolean {
  return !!a && a.box >= 5;
}

/**
 * Overall item state (spec 5.3):
 * known    = unaided-correct on 3+ separate days, in at least 2 different abilities.
 * mastered = known, and at least one ability survived a 14-day gap (box 5).
 */
export function itemState(ip: ItemProgress | undefined): MasteryState {
  if (!ip || ip.introducedAt === null) return 'new';
  const abilities = ABILITIES.map((a) => ip.abilities[a]).filter(Boolean) as AbilityProgress[];
  const anyCorrect = abilities.some((a) => a.correct > 0);
  if (!anyCorrect) return 'introduced';
  const days = new Set<string>();
  abilities.forEach((a) => a.correctDays.forEach((d) => days.add(d)));
  const abilitiesWithCorrect = abilities.filter((a) => a.correct > 0).length;
  const known = days.size >= 3 && abilitiesWithCorrect >= 2;
  if (!known) return 'learning';
  return abilities.some((a) => a.box >= 5) ? 'mastered' : 'known';
}

/** Word-card tier shown to the child: bronze → silver → gold as mastery grows. */
export function cardTier(ip: ItemProgress | undefined): 'none' | 'bronze' | 'silver' | 'gold' {
  const s = itemState(ip);
  if (s === 'new') return 'none';
  if (s === 'introduced' || s === 'learning') return 'bronze';
  if (s === 'known') return 'silver';
  return 'gold';
}

export function abilityOf(ip: ItemProgress | undefined, a: Ability): AbilityProgress | undefined {
  return ip?.abilities[a];
}
