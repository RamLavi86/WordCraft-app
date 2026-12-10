import type { Ability, ActivityType, Difficulty, ItemProgress, LearnerState, LearningEvent, MasteryState, WordItem } from './types';
import { ABILITIES, ACTIVITY_ABILITY } from './types';
import { applyEvent, emptyAbility, isAbilityKnown, itemState } from './mastery';
import { adapt, newItemsPerSession, recentAccuracy } from './adaptivity';

const MAX_EVENTS = 6000;

export function createLearner(profileId: string, ageYears: number, level?: number): LearnerState {
  const d: Record<Ability, Difficulty> = { recognition: 1, reading: 1, production: 1, application: 1 };
  const t: Record<Ability, number> = { recognition: 0, reading: 0, production: 0, application: 0 };
  return {
    profileId,
    ageYears,
    level: level ?? (ageYears >= 10 ? 2 : 1),
    difficulty: d,
    difficultyChangedAt: t,
    items: {},
    events: [],
    sessionAccuracy: [],
  };
}

/** Small deterministic PRNG so picks are reproducible in tests. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface RecordInput {
  itemId: string;
  activity: ActivityType;
  correct: boolean;
  responseMs?: number;
  hintsUsed?: number;
  attempt?: number;
  given?: string;
}

export interface RecordResult {
  event: LearningEvent;
  before: MasteryState;
  after: MasteryState;
}

export interface PickOptions {
  /** Only consider words that pass this filter (e.g. decodable words for blend_it). */
  filter?: (w: WordItem) => boolean;
  /** Words that must not be picked (e.g. already on screen). */
  exclude?: Set<string>;
}

/**
 * The learning engine: owns a learner's state, decides what to practise, and records results.
 * Deterministic given the clock and seed. No rendering dependencies.
 */
export class LearningEngine {
  readonly words: WordItem[];
  readonly byId: Map<string, WordItem>;
  state: LearnerState;
  private now: () => number;
  private rng: () => number;
  sessionId = '';
  private sessionNew = 0;
  private sessionStartIdx = 0;

  constructor(words: WordItem[], state: LearnerState, now: () => number = Date.now, seed = 1) {
    this.words = [...words].sort((a, b) => a.level - b.level || a.id.localeCompare(b.id));
    this.byId = new Map(words.map((w) => [w.id, w]));
    this.state = state;
    this.now = now;
    this.rng = mulberry32(seed);
  }

  startSession(): string {
    this.sessionId = `s_${this.now().toString(36)}`;
    this.sessionNew = 0;
    this.sessionStartIdx = this.state.events.length;
    return this.sessionId;
  }

  /** Close the session: store its accuracy and run adaptivity. */
  endSession() {
    const evs = this.state.events.slice(this.sessionStartIdx).filter((e) => e.attempt === 1);
    if (evs.length >= 3) {
      const acc = evs.filter((e) => e.correct && e.hintsUsed === 0).length / evs.length;
      this.state.sessionAccuracy.push(Math.round(acc * 100) / 100);
      if (this.state.sessionAccuracy.length > 60) this.state.sessionAccuracy.shift();
    }
    return adapt(this.state, this.now());
  }

  difficulty(a: Ability): Difficulty {
    return this.state.difficulty[a];
  }

  newQuota(): number {
    return newItemsPerSession(this.state);
  }

  progress(itemId: string): ItemProgress | undefined {
    return this.state.items[itemId];
  }

  mastery(itemId: string): MasteryState {
    return itemState(this.state.items[itemId]);
  }

  /** Mark a word as introduced (seen with picture, audio and Hebrew meaning). */
  introduce(itemId: string) {
    const ip = this.state.items[itemId] ?? { itemId, introducedAt: null, abilities: {} };
    if (ip.introducedAt === null) ip.introducedAt = this.now();
    this.state.items[itemId] = ip;
  }

  /**
   * Choose words to practise for one ability:
   * 1) reviews that are due (lowest box first, then most overdue),
   * 2) new words in curriculum order, within the session's new-word quota and the child's level,
   * 3) otherwise the least-recently practised known words (cross-context review).
   */
  pickItems(ability: Ability, count: number, opts: PickOptions = {}): WordItem[] {
    const now = this.now();
    const ok = (w: WordItem) => (!opts.filter || opts.filter(w)) && !opts.exclude?.has(w.id);
    const out: WordItem[] = [];
    const taken = new Set<string>();
    const take = (w: WordItem) => {
      if (out.length < count && !taken.has(w.id)) {
        out.push(w);
        taken.add(w.id);
      }
    };

    const introduced = this.words.filter((w) => ok(w) && this.state.items[w.id]?.introducedAt != null);
    const due = introduced
      .map((w) => ({ w, a: this.state.items[w.id].abilities[ability] ?? emptyAbility(this.state.items[w.id].introducedAt!) }))
      .filter((x) => x.a.due <= now && x.a.box < 5)
      .sort((x, y) => x.a.box - y.a.box || x.a.due - y.a.due || x.w.id.localeCompare(y.w.id));
    due.forEach((x) => take(x.w));

    if (out.length < count) {
      const fresh = this.words.filter((w) => ok(w) && w.level <= this.state.level && !this.state.items[w.id]?.introducedAt);
      for (const w of fresh) {
        if (out.length >= count || this.sessionNew >= this.newQuota()) break;
        take(w);
        this.introduce(w.id);
        this.sessionNew++;
      }
    }

    if (out.length < count) {
      const review = introduced
        .filter((w) => !taken.has(w.id))
        .sort((x, y) => (this.state.items[x.id].abilities[ability]?.lastTs ?? 0) - (this.state.items[y.id].abilities[ability]?.lastTs ?? 0));
      review.forEach(take);
    }

    // Still short (very first session with a tiny quota): allow extra new words rather than an empty activity.
    if (out.length < count) {
      this.words.filter((w) => ok(w) && w.level <= this.state.level).forEach((w) => {
        if (out.length < count && !taken.has(w.id)) {
          take(w);
          this.introduce(w.id);
        }
      });
    }
    return out;
  }

  /**
   * Distractors for a choice activity. At difficulty 3, confusable pairs (ship/sheep, three/tree)
   * are preferred once the child knows both; otherwise distractors come from a different topic or
   * starting letter so the task tests the target, not a trick.
   */
  distractors(target: WordItem, n: number, ability: Ability): WordItem[] {
    const d = this.state.difficulty[ability];
    const pool = this.words.filter((w) => w.id !== target.id && w.level <= Math.max(this.state.level, target.level) + 1);
    const out: WordItem[] = [];
    if (d >= 3) {
      for (const id of target.confusables ?? []) {
        const w = this.byId.get(id);
        if (w && this.state.items[id]?.introducedAt != null && out.length < n) out.push(w);
      }
    }
    const shuffled = this.shuffle(pool.filter((w) => !out.includes(w)));
    const easyFirst = d === 1 ? shuffled.filter((w) => w.en[0] !== target.en[0] && w.topic !== target.topic) : shuffled;
    for (const w of [...easyFirst, ...shuffled]) {
      if (out.length >= n) break;
      if (!out.includes(w) && w.emoji !== target.emoji) out.push(w);
    }
    return out;
  }

  shuffle<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  random(): number {
    return this.rng();
  }

  record(input: RecordInput): RecordResult {
    const ability = ACTIVITY_ABILITY[input.activity];
    const ts = this.now();
    const ev: LearningEvent = {
      id: `e_${ts.toString(36)}_${this.state.events.length}`,
      profileId: this.state.profileId,
      ts,
      itemId: input.itemId,
      ability,
      activity: input.activity,
      difficulty: this.state.difficulty[ability],
      correct: input.correct,
      responseMs: input.responseMs ?? 0,
      hintsUsed: input.hintsUsed ?? 0,
      attempt: input.attempt ?? 1,
      sessionId: this.sessionId,
      given: input.given,
    };
    if (!this.state.items[input.itemId]) this.introduce(input.itemId);
    const ip = this.state.items[input.itemId];
    if (ip.introducedAt === null) ip.introducedAt = ts;
    const before = itemState(ip);
    const prev = ip.abilities[ability] ?? emptyAbility(ts);
    ip.abilities[ability] = applyEvent(prev, ev);
    this.state.events.push(ev);
    if (this.state.events.length > MAX_EVENTS) {
      const drop = this.state.events.length - MAX_EVENTS;
      this.state.events.splice(0, drop);
      this.sessionStartIdx = Math.max(0, this.sessionStartIdx - drop);
    }
    return { event: ev, before, after: itemState(ip) };
  }

  /** Counts per ability of words whose ability is "known" (3+ unaided-correct days). */
  knownByAbility(): Record<Ability, number> {
    const out = { recognition: 0, reading: 0, production: 0, application: 0 } as Record<Ability, number>;
    for (const ip of Object.values(this.state.items)) {
      for (const a of ABILITIES) if (isAbilityKnown(ip.abilities[a])) out[a]++;
    }
    return out;
  }

  countByState(): Record<MasteryState, number> {
    const out: Record<MasteryState, number> = { new: 0, introduced: 0, learning: 0, known: 0, mastered: 0 };
    for (const w of this.words) out[itemState(this.state.items[w.id])]++;
    return out;
  }

  accuracy(ability?: Ability) {
    return recentAccuracy(this.state, ability, 0, 50);
  }

  /** Words with the most recent first-attempt errors, hardest first. */
  hardestItems(limit = 5, since = 0): { word: WordItem; errors: number; tries: number }[] {
    const stats = new Map<string, { errors: number; tries: number }>();
    for (const e of this.state.events) {
      if (e.ts < since || e.attempt !== 1) continue;
      const s = stats.get(e.itemId) ?? { errors: 0, tries: 0 };
      s.tries++;
      if (!e.correct) s.errors++;
      stats.set(e.itemId, s);
    }
    return [...stats.entries()]
      .filter(([, s]) => s.errors > 0)
      .map(([id, s]) => ({ word: this.byId.get(id)!, ...s }))
      .filter((x) => x.word)
      .sort((a, b) => b.errors - a.errors || b.errors / b.tries - a.errors / a.tries)
      .slice(0, limit);
  }
}
