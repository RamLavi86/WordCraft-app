import { describe, expect, it } from 'vitest';
import wordsJson from '../content/words.json';
import tasksJson from '../content/tasks.json';
import chaptersJson from '../content/chapters.json';
import linesJson from '../content/lines.json';
import audio from '../content/audio.json';
import {
  chapterProgress, chunk, compactState, daysThisWeek, idMatches, levelFromXp, pickDailyTasks, replacementTask, rollLoot,
  seeded, spellingVariants, weekKey, wordFor, McWord, Task, Chapter,
} from '../src/logic';
import { LearningEngine, createLearner } from '../../src/core/learning/engine';
import { validateWords } from '../../src/core/content';

const WORDS = wordsJson as unknown as McWord[];
const TASKS = tasksJson as Task[];
const CHAPTERS = chaptersJson as Chapter[];
const DAY = 86400000;

describe('content', () => {
  it('word list passes the shared validator', () => {
    expect(validateWords(WORDS)).toEqual([]);
  });
  it('every word, line and task has audio, and every word has Hebrew pronunciation', () => {
    const a = audio as Record<string, number>;
    for (const w of WORDS) {
      expect(a[`wc.en.${w.en}`], w.en).toBeGreaterThan(0.3);
      expect(a[`wc.he.${w.en}`], w.en).toBeGreaterThan(0.3);
    }
    for (const l of linesJson as { key: string; heIpa: string | null }[]) {
      expect(a[`wc.l.${l.key}.en`], l.key).toBeGreaterThan(0.3);
      if (l.heIpa) expect(a[`wc.l.${l.key}.he`], l.key).toBeGreaterThan(0.3);
    }
    for (const t of TASKS) expect(a[`wc.t.${t.id}.en`] && a[`wc.t.${t.id}.he`], t.id).toBeTruthy();
  });
  it('every chapter has words and every task names a real word', () => {
    const ids = new Set(WORDS.map((w) => w.id));
    for (const c of CHAPTERS) expect(c.words.length).toBeGreaterThanOrEqual(8);
    for (const t of TASKS) expect(ids.has(t.word), t.id).toBe(true);
  });
});

describe('Minecraft id matching', () => {
  it('matches exact, prefix and suffix patterns', () => {
    expect(idMatches('minecraft:oak_log', '*_log')).toBe(true);
    expect(idMatches('minecraft:cow', 'cow')).toBe(true);
    expect(idMatches('minecraft:stripped_oak_log', 'stripped_*')).toBe(true);
    expect(idMatches('minecraft:cowboy', 'cow')).toBe(false);
  });
  it('names Minecraft things with the right word', () => {
    expect(wordFor(WORDS, 'e', 'minecraft:cow')?.en).toBe('cow');
    expect(wordFor(WORDS, 'b', 'minecraft:birch_log')?.en).toBe('wood');
    expect(wordFor(WORDS, 'i', 'minecraft:diamond_sword')?.en).toBe('sword');
    expect(wordFor(WORDS, 'i', 'minecraft:diamond_pickaxe')?.en).toBe('pickaxe');
    expect(wordFor(WORDS, 'i', 'minecraft:iron_axe')?.en).toBe('axe');
    expect(wordFor(WORDS, 'b', 'minecraft:red_wool')?.en).toBe('red');
    expect(wordFor(WORDS, 'e', 'minecraft:creeper')).toBeUndefined();
  });
});

describe('daily tasks', () => {
  it('gives 3 tasks, mostly from the current chapter, none above it', () => {
    const t = pickDailyTasks(TASKS, 3, 42, []);
    expect(t).toHaveLength(3);
    expect(t.every((x) => x.chapter <= 3)).toBe(true);
    expect(t.filter((x) => x.chapter === 3).length).toBe(2);
    expect(new Set(t.map((x) => x.id)).size).toBe(3);
  });
  it('chapter 1 gets 3 different chapter-1 tasks and avoids yesterday when possible', () => {
    const a = pickDailyTasks(TASKS, 1, 1, []);
    const b = pickDailyTasks(TASKS, 1, 2, a.map((x) => x.id));
    expect(a.every((x) => x.chapter === 1)).toBe(true);
    expect(b.some((x) => a.map((y) => y.id).includes(x.id))).toBe(false);
  });
  it('a skipped task is replaced by a different one', () => {
    const cur = ['find_cow', 'find_pig', 'find_sheep'];
    const r = replacementTask(TASKS, 1, cur, 5)!;
    expect(cur).not.toContain(r.id);
  });
});

describe('chapters', () => {
  it('a chapter completes only after its words are right on two different days', () => {
    let t = new Date(2026, 0, 4, 17).getTime();
    const e = new LearningEngine(WORDS, createLearner('p', 7, 1), () => t);
    const ch = CHAPTERS[0];
    for (const id of ch.words) e.record({ itemId: id, activity: 'listen_tap', correct: true });
    expect(chapterProgress(e.state, ch).complete).toBe(false);
    t += 30 * 60000;
    for (const id of ch.words) e.record({ itemId: id, activity: 'listen_tap', correct: true });
    expect(chapterProgress(e.state, ch).complete).toBe(false);
    t += DAY;
    for (const id of ch.words) e.record({ itemId: id, activity: 'listen_tap', correct: true });
    expect(chapterProgress(e.state, ch)).toEqual({ done: ch.words.length, total: ch.words.length, complete: true });
  });
  it('new words for practice come only from unlocked chapters', () => {
    const e = new LearningEngine(WORDS, createLearner('p', 7, 1), () => 0);
    e.startSession();
    const picked = [...e.pickItems('recognition', 3), ...e.pickItems('recognition', 3)];
    expect(picked.every((w) => w.level === 1)).toBe(true);
  });
});

describe('spelling variants', () => {
  it('are different from the word, look plausible, and are distinct', () => {
    for (const w of ['sheep', 'chicken', 'bed', 'apple', 'cow', 'fish']) {
      const v = spellingVariants(w, seeded(3));
      expect(v).toHaveLength(2);
      expect(v).not.toContain(w);
      expect(new Set(v).size).toBe(2);
      v.forEach((x) => expect(x).toMatch(/^[a-z]+$/));
    }
  });
});

describe('rewards and saving', () => {
  it('loot always gives 2-3 stacks', () => {
    for (let s = 0; s < 50; s++) {
      const l = rollLoot(seeded(s));
      expect(l.length).toBeGreaterThanOrEqual(2);
      expect(l.length).toBeLessThanOrEqual(3);
    }
  });
  it('levels grow gently', () => {
    expect(levelFromXp(0).level).toBe(1);
    expect(levelFromXp(60).level).toBe(2);
    expect(levelFromXp(1000).level).toBeGreaterThan(5);
  });
  it('weeks start on Sunday and count play days', () => {
    expect(weekKey(new Date('2026-12-11T10:00:00').getTime())).toBe('2026-12-06');
    expect(daysThisWeek(['2026-12-06', '2026-12-08', '2026-12-11', '2026-12-01'], new Date('2026-12-11T10:00:00').getTime())).toBe(3);
  });
  it('a large learner state is stored in chunks and compacted', () => {
    const st = createLearner('p', 10);
    for (let i = 0; i < 1000; i++) st.events.push({ id: 'e' + i, profileId: 'p', ts: i, itemId: 'w_cow', ability: 'recognition', activity: 'listen_tap', difficulty: 1, correct: true, responseMs: 0, hintsUsed: 0, attempt: 1, sessionId: 's' });
    const c = compactState(st);
    expect(c.events).toHaveLength(250);
    const s = JSON.stringify(c);
    const parts = chunk(s, 10000);
    expect(parts.join('')).toBe(s);
    expect(parts.every((p) => p.length <= 10000)).toBe(true);
  });
});

import { planQuestions } from '../src/logic';
describe('activities by age', () => {
  const kinds = (age: number, d = 1) => new Set(Array.from({ length: 40 }, (_, s) => planQuestions(age, 5, d, seeded(s))).flat());
  it('age 7 only listens', () => expect([...kinds(7)]).toEqual(['listen']));
  it('age 8 adds reading', () => expect(kinds(8)).toEqual(new Set(['listen', 'read'])));
  it('age 9 adds spelling', () => expect(kinds(9)).toEqual(new Set(['listen', 'read', 'spell'])));
  it('typing appears at 10 only when spelling is strong, earlier at 11', () => {
    expect(kinds(10, 2).has('type')).toBe(false);
    expect(kinds(10, 3).has('type')).toBe(true);
    expect(kinds(11, 2).has('type')).toBe(true);
  });
  it('every round starts with listening', () => expect(planQuestions(11, 5, 3, seeded(1))[0]).toBe('listen'));
});

import { bar } from '../src/logic';
describe('progress bars', () => {
  it('fills in proportion and never overflows', () => {
    expect(bar(5, 10, 10).replace(/§./g, '')).toHaveLength(20);
    expect(bar(5, 10, 10)).toContain('§a||||||||||§8||||||||||');
    expect(bar(20, 10, 4)).toContain('§a||||||||§8§r');
    expect(bar(0, 0, 4)).toContain('§a§8||||||||');
  });
});
