import { isSpellable } from '../core/content';
import type { WordItem } from '../core/learning/types';
import { speech, sfx } from '../services/audio';
import { btn, clear, en, h, wait } from '../ui/dom';
import { ActivityCtx, frame, instruct, maybeIntroduce, pause, praise, sayWord, softMiss } from './common';
import { capital } from './listenTap';

export interface CraftResult {
  word: WordItem | null;
  success: boolean;
  firstTry: boolean;
  closed: boolean;
}

const LETTERS = 'abcdefghijklmnopqrstuvwxyz';

/**
 * Word crafting (production): build the word letter by letter to make the thing.
 * Difficulty 1: letters in order with faint guide letters in the slots.
 * Difficulty 2: shuffled letters, no guides. Difficulty 3: shuffled plus extra decoy letters.
 */
export async function wordCraft(ctx: ActivityCtx, given?: WordItem, title = 'Word Bench'): Promise<CraftResult> {
  const { engine } = ctx;
  let d = engine.difficulty('production');
  const target = given ?? engine.pickItems('production', 1, { filter: (w) => isSpellable(w, d) })[0];
  if (!target) return { word: null, success: false, firstTry: false, closed: true };
  if (target.en.length > 5 && d === 1) d = 2; // long words: guides would make it a copying task
  maybeIntroduce(ctx, target);

  const f = frame(ctx, en(title), ctx.level <= 2 ? 'בנו את המילה מהאותיות כדי ליצור את החפץ' : undefined);
  let closed = false;
  f.closed.then(() => (closed = true));
  const letters = target.en.split('');
  const pool = [...letters];
  if (d === 3) for (let i = 0; i < 2; i++) pool.push(LETTERS[Math.floor(engine.random() * 26)]);
  const order = d === 1 ? pool : engine.shuffle(pool);

  const pic = h('div.big-emoji', null, target.emoji);
  const speaker = h('button.speaker', { onclick: () => sayWord(target, true) }, '🔊');
  const slotEls = letters.map((l) => h('div.slotl', null, d === 1 ? h('span.ghost', null, l) : ''));
  const filled: (number | null)[] = letters.map(() => null);
  const tileEls = order.map((l) => h('div.tile', null, l));
  const hint = h('div.he-hint');
  const shown = performance.now();
  clear(f.body);
  f.body.append(h('div.prompt', null, pic, speaker), h('div.slots', null, ...slotEls), h('div.tiles', null, ...tileEls), hint);
  await instruct(ctx, 'בנו את המילה', `Let's make a ${target.en}!`);
  await sayWord(target, true);

  let attempt = 0;
  let hints = 0;
  const render = () => {
    slotEls.forEach((s, i) => {
      clear(s);
      if (filled[i] !== null) {
        s.classList.add('filled');
        s.append(order[filled[i]!]);
      } else {
        s.classList.remove('filled');
        if (d === 1 || i < hints) s.append(h('span.ghost', null, letters[i]));
      }
    });
    tileEls.forEach((t, i) => t.classList.toggle('used', filled.includes(i)));
  };

  const outcome = await new Promise<boolean | null>((resolve) => {
    f.closed.then(() => resolve(null));
    const check = async () => {
      if (filled.some((x) => x === null)) return;
      const spelled = filled.map((i) => order[i!]).join('');
      attempt++;
      if (spelled === target.en) {
        sfx.correct();
        engine.record({ itemId: target.id, activity: 'word_craft', correct: true, responseMs: performance.now() - shown, hintsUsed: hints, attempt });
        resolve(attempt === 1);
        return;
      }
      softMiss();
      engine.record({ itemId: target.id, activity: 'word_craft', correct: false, responseMs: performance.now() - shown, hintsUsed: hints, attempt, given: spelled });
      hints = Math.min(letters.length, hints + 1);
      slotEls.forEach((s) => s.classList.add('wobble'));
      await wait(450);
      // keep the letters that are right, return the others
      filled.forEach((ti, i) => {
        if (ti !== null && order[ti] !== letters[i]) filled[i] = null;
      });
      slotEls.forEach((s) => s.classList.remove('wobble'));
      render();
      if (hints === 1) await sayWord(target, true);
      if (hints >= 2) {
        hint.textContent = '';
        hint.append(en(target.en), ' = ', target.he);
      }
    };
    tileEls.forEach((t, ti) =>
      t.addEventListener('click', () => {
        const slot = filled.indexOf(null);
        if (slot < 0 || filled.includes(ti)) return;
        filled[slot] = ti;
        sfx.tap();
        void speech.say(order[ti], 'word', { interrupt: true });
        render();
        void check();
      }),
    );
    slotEls.forEach((s, i) =>
      s.addEventListener('click', () => {
        if (filled[i] === null) return;
        filled[i] = null;
        render();
      }),
    );
  });

  if (outcome === null) {
    f.remove();
    return { word: target, success: false, firstTry: false, closed };
  }
  ctx.onAnswer(target, outcome);
  pic.classList.add('right');
  pic.style.animation = 'bounce 0.6s';
  void speech.say(`${praise()} You made a ${target.en}!`, 'tiko', { interrupt: true });
  clear(hint);
  hint.append(btn(h('span', null, '👍 ', en('OK')), () => undefined, 'primary'));
  await Promise.race([pause(2600, f.closed), new Promise((r) => hint.addEventListener('click', r, { once: true }))]);
  f.remove();
  return { word: target, success: true, firstTry: outcome, closed: false };
}

export { capital };
