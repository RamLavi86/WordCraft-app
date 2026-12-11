import { Player } from '@minecraft/server';
import { ActionFormData, ActionFormResponse, ModalFormData, ModalFormResponse } from '@minecraft/server-ui';
import { isDecodable } from '../../src/core/content';
import { ACTIVITY_ABILITY, ActivityType } from '../../src/core/learning/types';
import { ICON } from './data';
import { McWord, QKind, planQuestions, seeded, shuffle, spellingVariants } from './logic';
import { Session, ensureEngineDay } from './store';
import { show, sfx, wait } from './ui';
import { line, praise, say, wordEn, wordHe } from './voice';

export type Outcome = 'first' | 'later' | 'closed';

const ACT: Record<QKind, ActivityType> = { listen: 'listen_tap', read: 'blend_it', spell: 'word_craft', type: 'word_craft' };

/** After two misses Tiko shows the answer: the word, then its Hebrew meaning. */
async function revealAnswer(player: Player, s: Session, w: McWord) {
  await say(player, ['wc.l.this_is.en', wordEn(w), ...(s.profile.hebrew ? [wordHe(w)] : []), wordEn(w)]);
}

async function correct(player: Player, w: McWord) {
  sfx(player, 'random.orb', 1.2);
  await say(player, [praise(), wordEn(w)]);
}

/**
 * Picture choice (listen = hear the word, read = see the written word).
 * The first button replays the word; pictures carry no text so listening stays listening.
 */
async function pictureChoice(player: Player, s: Session, kind: 'listen' | 'read', target: McWord, intro: boolean): Promise<Outcome> {
  const e = s.engine;
  const ability = ACTIVITY_ABILITY[ACT[kind]];
  const nChoices = e.difficulty(ability) >= 2 && (s.profile.age ?? 7) >= 8 ? 4 : 3;
  let options = shuffle([target, ...(e.distractors(target, nChoices - 1, ability) as McWord[])], Math.random);
  let attempt = 0;
  const started = Date.now();
  if (intro) await say(player, line(s.profile, kind === 'listen' ? 'listen_intro' : 'read_intro'));
  if (kind === 'listen') void say(player, [wordEn(target)]);
  while (true) {
    const f = new ActionFormData().title(kind === 'listen' ? '§lListen!' : '§lRead!');
    if (kind === 'read') f.body(`\n§l§1        ${target.en}\n `);
    else f.body(' ');
    f.button(kind === 'listen' ? 'Listen again' : 'Help me', ICON.ui('speaker'));
    options.forEach((w) => f.button(' ', ICON.word(w)));
    const r = await show<ActionFormResponse>(player, f);
    if (!r || r.canceled || r.selection === undefined) return 'closed';
    if (r.selection === 0) {
      // replay (listening) or read it aloud as a hint (reading: counts as help)
      if (kind === 'read') attempt = Math.max(attempt, 1);
      await say(player, [wordEn(target)]);
      continue;
    }
    const chosen = options[r.selection - 1];
    attempt++;
    if (chosen.id === target.id) {
      e.record({ itemId: target.id, activity: ACT[kind], correct: true, attempt, hintsUsed: attempt > 1 ? 1 : 0, responseMs: Date.now() - started });
      await correct(player, target);
      return attempt === 1 ? 'first' : 'later';
    }
    e.record({ itemId: target.id, activity: ACT[kind], correct: false, attempt, responseMs: Date.now() - started, given: chosen.id });
    sfx(player, 'note.bass', 0.8);
    if (attempt >= 2) {
      await revealAnswer(player, s, target);
      return 'later';
    }
    options = options.filter((o) => o.id !== chosen.id);
    await say(player, [...line(s.profile, 'try_again'), wordEn(target)]);
  }
}

/** Which spelling is right? The picture button says the word. */
async function spellChoice(player: Player, s: Session, target: McWord, intro: boolean): Promise<Outcome> {
  const e = s.engine;
  let options = shuffle([target.en, ...spellingVariants(target.en, Math.random, 2)], Math.random);
  let attempt = 0;
  const started = Date.now();
  if (intro) await say(player, line(s.profile, 'spell_intro'));
  void say(player, [wordEn(target)]);
  while (true) {
    const f = new ActionFormData().title('§lSpell it!').body('Which word is right?');
    f.button('Listen', ICON.word(target));
    options.forEach((o) => f.button(`§l${o}`));
    const r = await show<ActionFormResponse>(player, f);
    if (!r || r.canceled || r.selection === undefined) return 'closed';
    if (r.selection === 0) {
      await say(player, [wordEn(target)]);
      continue;
    }
    const chosen = options[r.selection - 1];
    attempt++;
    if (chosen === target.en) {
      e.record({ itemId: target.id, activity: 'word_craft', correct: true, attempt, hintsUsed: attempt > 1 ? 1 : 0, responseMs: Date.now() - started });
      await correct(player, target);
      return attempt === 1 ? 'first' : 'later';
    }
    e.record({ itemId: target.id, activity: 'word_craft', correct: false, attempt, responseMs: Date.now() - started, given: chosen });
    sfx(player, 'note.bass', 0.8);
    if (attempt >= 2) {
      await revealAnswer(player, s, target);
      return 'later';
    }
    options = options.filter((o) => o !== chosen);
    await say(player, [...line(s.profile, 'try_again'), wordEn(target)]);
  }
}

/** Hear the word and type it (ages 10-11 once spelling choice is easy). */
async function typeIt(player: Player, s: Session, target: McWord, intro: boolean): Promise<Outcome> {
  const e = s.engine;
  const started = Date.now();
  if (intro) await say(player, line(s.profile, 'type_intro'));
  for (let attempt = 1; attempt <= 2; attempt++) {
    void say(player, [wordEn(target)]);
    const hint = attempt === 2 ? `${target.en[0]}${'_'.repeat(target.en.length - 1)}` : `${target.en.length} letters`;
    const f = new ModalFormData().title('§lType the word!').textField(`Listen and type (${hint})`, 'type here');
    const r = await show<ModalFormResponse>(player, f);
    if (!r || r.canceled || !r.formValues) return 'closed';
    const typed = String(r.formValues[0] ?? '').trim().toLowerCase();
    if (typed === target.en) {
      e.record({ itemId: target.id, activity: 'word_craft', correct: true, attempt, hintsUsed: attempt > 1 ? 1 : 0, responseMs: Date.now() - started });
      await correct(player, target);
      return attempt === 1 ? 'first' : 'later';
    }
    e.record({ itemId: target.id, activity: 'word_craft', correct: false, attempt, responseMs: Date.now() - started, given: typed });
    sfx(player, 'note.bass', 0.8);
    await say(player, line(s.profile, 'try_again'));
  }
  await revealAnswer(player, s, target);
  return 'later';
}

export interface QuizResult {
  first: number;
  answered: number;
  closed: boolean;
  newWords: McWord[];
}

/** A round of n questions chosen by the learning engine (reviews first, then new words). */
export async function runQuiz(player: Player, s: Session, n: number, onNewWord: (w: McWord) => Promise<void>): Promise<QuizResult> {
  ensureEngineDay(s);
  const e = s.engine;
  const age = s.profile.age ?? 7;
  const plan = planQuestions(age, n, e.difficulty('production'), seeded(Date.now() & 0xffffff));
  const res: QuizResult = { first: 0, answered: 0, closed: false, newWords: [] };
  const used = new Set<string>();
  const introduced = new Set<string>();
  for (let i = 0; i < plan.length; i++) {
    const kind = plan[i];
    const ability = ACTIVITY_ABILITY[ACT[kind]];
    const filter = kind === 'read' && age <= 8 ? isDecodable : kind === 'type' || kind === 'spell' ? (w: McWord) => w.en.length <= (age >= 11 ? 7 : 6) && !w.en.includes(' ') : undefined;
    const before = new Set(Object.keys(e.state.items).filter((k) => e.state.items[k].introducedAt != null));
    let target = e.pickItems(ability, 1, { filter: filter as never, exclude: used })[0] as McWord | undefined;
    // reading/spelling a word never heard before is unfair: hear it first
    let k: QKind = kind;
    if (target && !before.has(target.id) && kind !== 'listen') k = 'listen';
    if (!target) target = e.pickItems('recognition', 1, { exclude: used })[0] as McWord | undefined;
    if (!target) break;
    used.add(target.id);
    if (!before.has(target.id) && !introduced.has(target.id)) {
      introduced.add(target.id);
      res.newWords.push(target);
      await onNewWord(target);
    }
    const first = !plan.slice(0, i).includes(k);
    const out = k === 'listen' || k === 'read' ? await pictureChoice(player, s, k, target, first) : k === 'spell' ? await spellChoice(player, s, target, first) : await typeIt(player, s, target, first);
    s.dirty = true;
    if (out === 'closed') {
      res.closed = true;
      break;
    }
    res.answered++;
    if (out === 'first') res.first++;
    await wait(4);
  }
  return res;
}
