import { describe, expect, it } from 'vitest';
import wordsJson from '../src/content/words.json';
import type { WordItem } from '../src/core/learning/types';
import { LearningEngine, createLearner } from '../src/core/learning/engine';
import { applyEvent, emptyAbility, itemState, cardTier, BOX_INTERVAL_DAYS } from '../src/core/learning/mastery';
import { adapt, newItemsPerSession } from '../src/core/learning/adaptivity';
import { classifySpelling, detectPatterns } from '../src/core/learning/errorPatterns';
import { validateWords, phonemeTiles, isDecodable } from '../src/core/content';

const WORDS = wordsJson as WordItem[];
const DAY = 86400000;
const T0 = new Date(2026, 0, 5, 16, 0, 0).getTime();

function clock(start = T0) {
  let t = start;
  return { now: () => t, advance: (ms: number) => (t += ms) };
}

describe('content', () => {
  it('the shipped word list is valid', () => {
    expect(validateWords(WORDS)).toEqual([]);
  });
  it('catches nikud, duplicates and missing confusables', () => {
    const bad = [
      { id: 'w_cat', en: 'cat', he: 'חָתוּל', emoji: 'x', level: 1, topic: 't', phonics: ['cvc'], confusables: ['w_nope'] },
      { id: 'w_cat', en: 'Cat', he: '', emoji: 'y', level: 11, topic: 't', phonics: [] },
    ] as WordItem[];
    const errs = validateWords(bad).join('\n');
    expect(errs).toMatch(/nikud/);
    expect(errs).toMatch(/duplicate/);
    expect(errs).toMatch(/w_nope/);
    expect(errs).toMatch(/lowercase/);
    expect(errs).toMatch(/level/);
  });
  it('splits digraphs into single tiles', () => {
    expect(phonemeTiles('ship')).toEqual(['sh', 'i', 'p']);
    expect(phonemeTiles('sheep')).toEqual(['sh', 'ee', 'p']);
    expect(phonemeTiles('cat')).toEqual(['c', 'a', 't']);
  });
  it('treats sight words as not decodable', () => {
    expect(isDecodable(WORDS.find((w) => w.en === 'cat')!)).toBe(true);
    expect(isDecodable(WORDS.find((w) => w.en === 'yellow')!)).toBe(false);
    expect(isDecodable(WORDS.find((w) => w.en === 'apple')!)).toBe(false);
    expect(isDecodable(WORDS.find((w) => w.en === 'ship')!)).toBe(true);
    expect(isDecodable(WORDS.find((w) => w.en === 'cake')!)).toBe(false);
  });
});

describe('mastery (Leitner)', () => {
  const ev = (ts: number, correct: boolean, hints = 0) =>
    ({ id: 'e', profileId: 'p', ts, itemId: 'w_cat', ability: 'recognition', activity: 'listen_tap', difficulty: 1, correct, responseMs: 900, hintsUsed: hints, attempt: 1, sessionId: 's' }) as const;

  it('promotes on an on-time correct answer and schedules the next interval', () => {
    const p = applyEvent(emptyAbility(T0), ev(T0, true));
    expect(p.box).toBe(1);
    expect(p.due).toBe(T0 + BOX_INTERVAL_DAYS[1] * DAY);
  });
  it('does not promote when reviewed long before it is due', () => {
    const p1 = applyEvent(emptyAbility(T0), ev(T0, true));
    const p2 = applyEvent(p1, ev(T0 + 60000, true));
    expect(p2.box).toBe(1);
  });
  it('a correct answer with hints does not promote', () => {
    const p = applyEvent(emptyAbility(T0), ev(T0, true, 1));
    expect(p.box).toBe(0);
    expect(p.correctDays).toEqual([]);
  });
  it('a wrong answer drops back and comes back soon', () => {
    let p = emptyAbility(T0);
    let t = T0;
    for (let i = 0; i < 3; i++) {
      p = applyEvent(p, ev(t, true));
      t = p.due;
    }
    expect(p.box).toBe(3);
    p = applyEvent(p, ev(t, false));
    expect(p.box).toBe(1);
    expect(p.due - t).toBeLessThan(5 * 60000);
  });
  it('reaches mastered only after surviving a 14-day gap', () => {
    let p = emptyAbility(T0);
    let t = T0;
    for (let i = 0; i < 4; i++) {
      p = applyEvent(p, ev(t, true));
      t = p.due;
    }
    expect(p.box).toBe(4);
    expect(p.due - (t - (BOX_INTERVAL_DAYS[4] * DAY))).toBe(14 * DAY);
    p = applyEvent(p, ev(p.due, true));
    expect(p.box).toBe(5);
  });
});

describe('item state and four abilities', () => {
  it('recognising a word on 3 days in one ability is not "known"', () => {
    const c = clock();
    const e = new LearningEngine(WORDS, createLearner('p', 10), c.now);
    for (let d = 0; d < 3; d++) {
      e.record({ itemId: 'w_cat', activity: 'listen_tap', correct: true });
      c.advance(DAY);
    }
    expect(e.mastery('w_cat')).toBe('learning');
    expect(e.knownByAbility().recognition).toBe(1);
    expect(e.knownByAbility().production).toBe(0);
  });
  it('becomes known with 3 correct days across 2 abilities, and a silver card', () => {
    const c = clock();
    const e = new LearningEngine(WORDS, createLearner('p', 10), c.now);
    e.record({ itemId: 'w_cat', activity: 'listen_tap', correct: true });
    c.advance(DAY);
    e.record({ itemId: 'w_cat', activity: 'word_craft', correct: true });
    c.advance(DAY);
    e.record({ itemId: 'w_cat', activity: 'listen_tap', correct: true });
    expect(e.mastery('w_cat')).toBe('known');
    expect(cardTier(e.progress('w_cat'))).toBe('silver');
  });
  it('a never-seen item is new', () => {
    expect(itemState(undefined)).toBe('new');
  });
});

describe('scheduler', () => {
  it('first session introduces at most the new-word quota for a 7-year-old', () => {
    const c = clock();
    const e = new LearningEngine(WORDS, createLearner('p', 7), c.now);
    e.startSession();
    const a = e.pickItems('recognition', 2);
    const b = e.pickItems('recognition', 2, { exclude: new Set(a.map((w) => w.id)) });
    const introduced = Object.values(e.state.items).filter((i) => i.introducedAt != null).length;
    expect(a.length).toBe(2);
    expect(b.length).toBe(2);
    expect(introduced).toBeGreaterThanOrEqual(3);
    expect([...a, ...b].every((w) => w.level === 1)).toBe(true);
  });
  it('puts due reviews before new words', () => {
    const c = clock();
    const e = new LearningEngine(WORDS, createLearner('p', 10), c.now);
    e.startSession();
    e.record({ itemId: 'w_ship', activity: 'listen_tap', correct: false });
    c.advance(5 * 60000);
    const picked = e.pickItems('recognition', 1);
    expect(picked[0].id).toBe('w_ship');
  });
  it('respects a filter (e.g. decodable words only)', () => {
    const e = new LearningEngine(WORDS, createLearner('p', 10), clock().now);
    e.startSession();
    const picked = e.pickItems('reading', 4, { filter: isDecodable });
    expect(picked.length).toBe(4);
    expect(picked.every(isDecodable)).toBe(true);
  });
  it('distractors never include the target, and prefer confusables at difficulty 3', () => {
    const e = new LearningEngine(WORDS, createLearner('p', 10), clock().now);
    const ship = e.byId.get('w_ship')!;
    e.introduce('w_sheep');
    e.introduce('w_fish');
    e.state.difficulty.recognition = 3;
    const d = e.distractors(ship, 3, 'recognition');
    expect(d.map((w) => w.id)).not.toContain('w_ship');
    expect(d.map((w) => w.id)).toContain('w_sheep');
    e.state.difficulty.recognition = 1;
    const easy = e.distractors(ship, 3, 'recognition');
    expect(easy.every((w) => w.en[0] !== 's')).toBe(true);
  });
  it('is deterministic for the same seed and clock', () => {
    const run = () => {
      const e = new LearningEngine(WORDS, createLearner('p', 9), clock().now, 42);
      e.startSession();
      return e.distractors(e.byId.get('w_cat')!, 3, 'recognition').map((w) => w.id).join();
    };
    expect(run()).toBe(run());
  });
});

describe('adaptivity', () => {
  it('raises difficulty after sustained success and lowers after struggle', () => {
    const c = clock();
    const e = new LearningEngine(WORDS, createLearner('p', 10), c.now);
    for (let i = 0; i < 12; i++) {
      e.record({ itemId: WORDS[i].id, activity: 'listen_tap', correct: true });
      c.advance(1000);
    }
    expect(adapt(e.state, c.now())).toEqual([{ ability: 'recognition', from: 1, to: 2 }]);
    c.advance(1000);
    for (let i = 0; i < 12; i++) {
      e.record({ itemId: WORDS[i].id, activity: 'listen_tap', correct: i % 2 === 0 });
      c.advance(1000);
    }
    expect(adapt(e.state, c.now())).toEqual([{ ability: 'recognition', from: 2, to: 1 }]);
  });
  it('slow but correct answers are not penalised', () => {
    const c = clock();
    const e = new LearningEngine(WORDS, createLearner('p', 10), c.now);
    for (let i = 0; i < 12; i++) e.record({ itemId: WORDS[i].id, activity: 'listen_tap', correct: true, responseMs: 15000 });
    expect(adapt(e.state, c.now())[0]?.to).toBe(2);
  });
  it('introduces fewer new words for a 7-year-old than a 10-year-old', () => {
    expect(newItemsPerSession(createLearner('a', 7))).toBeLessThan(newItemsPerSession(createLearner('b', 10)));
  });
});

describe('error patterns', () => {
  it.each([
    ['bed', 'deb', 'bd_reversal'],
    ['ship', 'sip', 'dropped_digraph'],
    ['fish', 'fis', 'dropped_digraph'],
    ['duck', 'duk', 'dropped_digraph'],
    ['cat', 'cot', 'vowel_confusion'],
    ['frog', 'from', null],
    ['lamp', 'lmap', 'letter_order'],
  ])('%s spelled %s → %s', (t, g, p) => {
    expect(classifySpelling(t, g)).toBe(p);
  });
  it('detects repeated confusable-pair mistakes from choice activities', () => {
    const c = clock();
    const e = new LearningEngine(WORDS, createLearner('p', 10), c.now);
    e.record({ itemId: 'w_ship', activity: 'listen_tap', correct: false, given: 'w_sheep' });
    e.record({ itemId: 'w_three', activity: 'listen_tap', correct: false, given: 'w_tree' });
    e.record({ itemId: 'w_ship', activity: 'word_craft', correct: false, given: 'sip' });
    const hits = detectPatterns(e.state.events, e.byId);
    expect(hits.map((h) => h.id)).toEqual(['confusable_pair']);
    expect(hits[0].examples).toContain('ship → sheep');
  });
});

describe('simulated learners over 60 days', () => {
  function simulate(pCorrect: number, age: number, seed: number) {
    const c = clock();
    const e = new LearningEngine(WORDS, createLearner('sim', age), c.now, seed);
    let r = seed;
    const rand = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    for (let day = 0; day < 60; day++) {
      if (day % 7 >= 5) {
        c.advance(DAY);
        continue;
      }
      e.startSession();
      for (const ability of ['recognition', 'reading', 'production'] as const) {
        for (const w of e.pickItems(ability, 5)) {
          const ok = rand() < pCorrect;
          e.record({ itemId: w.id, activity: ability === 'recognition' ? 'listen_tap' : ability === 'reading' ? 'blend_it' : 'word_craft', correct: ok });
          if (!ok) e.record({ itemId: w.id, activity: 'listen_tap', correct: true, hintsUsed: 1, attempt: 2 });
          c.advance(20000);
        }
      }
      e.endSession();
      c.advance(DAY - 15 * 20000);
    }
    return e;
  }

  it('a fast learner knows many words and has climbed in difficulty', () => {
    const e = simulate(0.93, 10, 7);
    const s = e.countByState();
    expect(s.known + s.mastered).toBeGreaterThanOrEqual(20);
    expect(e.state.difficulty.recognition).toBeGreaterThanOrEqual(2);
  });
  it('a struggling learner is slowed down, stays at easy difficulty, and still makes progress', () => {
    const e = simulate(0.55, 7, 11);
    const s = e.countByState();
    expect(e.state.difficulty.recognition).toBe(1);
    expect(newItemsPerSession(e.state)).toBeLessThanOrEqual(2);
    expect(s.known + s.mastered).toBeGreaterThanOrEqual(3);
    const fast = simulate(0.93, 7, 11).countByState();
    expect(s.introduced + s.learning + s.known + s.mastered).toBeLessThan(fast.introduced + fast.learning + fast.known + fast.mastered);
  });
});
