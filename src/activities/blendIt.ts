import { isDecodable, phonemeTiles, PHONEME_SAY } from '../core/content';
import type { WordItem } from '../core/learning/types';
import { speech, sfx } from '../services/audio';
import { clear, en, h, wait } from '../ui/dom';
import { ActivityCtx, ActivityResult, frame, instruct, maybeIntroduce, pause, praise, sayWord, softMiss } from './common';
import { capital } from './listenTap';

/**
 * Blend it (reading): letter tiles appear; the child taps each to hear its sound, the tiles slide
 * together, then the child picks the matching picture.
 * Difficulty 1: the blended word is spoken. 2: sounds only. 3: no audio at all — pure reading.
 */
export async function blendIt(ctx: ActivityCtx, rounds = 2): Promise<ActivityResult> {
  const { engine } = ctx;
  const d = engine.difficulty('reading');
  const targets = engine.pickItems('reading', rounds, { filter: isDecodable });
  const f = frame(ctx, en('Read it!'), ctx.level <= 2 ? 'לחצו על כל אות כדי לשמוע את הצליל, ואז בחרו תמונה' : undefined);
  let closed = false;
  f.closed.then(() => (closed = true));
  let correctFirstTry = 0;

  for (let r = 0; r < targets.length && !closed; r++) {
    const target = targets[r];
    maybeIntroduce(ctx, target);
    const parts = phonemeTiles(target.en);
    clear(f.body);
    const tilesEl = h('div.tiles');
    const tiles = parts.map((p) => h('div.tile', { class: p.length > 1 ? 'wide' : '' }, p));
    tilesEl.append(...tiles);
    const choicesEl = h('div.choices', { style: { opacity: '0.25', pointerEvents: 'none' } });
    const hint = h('div.he-hint');
    f.body.append(tilesEl, choicesEl, hint);
    if (r === 0) await instruct(ctx, 'לחצו על האותיות אחת אחרי השנייה', 'Tap each letter!');

    // tap tiles in order (any order is accepted, but each must be tapped)
    const tapped = new Set<number>();
    await new Promise<void>((resolve) => {
      f.closed.then(() => resolve());
      tiles.forEach((t, i) =>
        t.addEventListener('click', () => {
          t.classList.add('lit');
          sfx.tap();
          if (d < 3) void speech.say(PHONEME_SAY[parts[i]] ?? parts[i], 'word', { interrupt: true });
          tapped.add(i);
          setTimeout(() => t.classList.remove('lit'), 500);
          if (tapped.size === tiles.length) setTimeout(resolve, 450);
        }),
      );
    });
    if (closed) break;
    tilesEl.classList.add('joined');
    await wait(450);
    if (d === 1) await sayWord(target, true);

    const options = engine.shuffle([target, ...engine.distractors(target, 2, 'reading')]);
    const cards = options.map((w) => h('div.choice', { 'data-id': w.id }, w.emoji));
    choicesEl.append(...cards);
    choicesEl.style.opacity = '1';
    choicesEl.style.pointerEvents = 'auto';
    const shown = performance.now();
    if (r === 0) void instruct(ctx, 'איזו תמונה מתאימה למילה?', 'Which picture is it?');

    let attempt = 0;
    let hints = 0;
    const result = await new Promise<boolean | null>((resolve) => {
      f.closed.then(() => resolve(null));
      cards.forEach((card, i) =>
        card.addEventListener('click', async () => {
          const chosen: WordItem = options[i];
          attempt++;
          if (chosen.id === target.id) {
            card.classList.add('right');
            sfx.correct();
            engine.record({ itemId: target.id, activity: 'blend_it', correct: true, responseMs: performance.now() - shown, hintsUsed: hints, attempt });
            resolve(attempt === 1);
            return;
          }
          softMiss();
          card.classList.add('wobble', 'dim');
          engine.record({ itemId: target.id, activity: 'blend_it', correct: false, responseMs: performance.now() - shown, hintsUsed: hints, attempt, given: chosen.id });
          hints++;
          if (hints === 1) {
            // sound it out together, slowly
            for (let k = 0; k < tiles.length; k++) {
              tiles[k].classList.add('lit');
              await speech.say(PHONEME_SAY[parts[k]] ?? parts[k], 'word');
              tiles[k].classList.remove('lit');
            }
            await sayWord(target, true);
          } else {
            hint.textContent = '';
            hint.append(en(target.en), ' = ', target.he);
            cards.find((c) => c.dataset.id === target.id)?.classList.add('hint');
          }
        }),
      );
    });
    if (result === null) break;
    if (result) correctFirstTry++;
    ctx.onAnswer(target, result);
    void speech.say(`${praise()} You read ${capital(target.en)}!`, 'tiko', { interrupt: true });
    await pause(1400, f.closed);
  }
  f.remove();
  return { correctFirstTry, total: targets.length, closed };
}
