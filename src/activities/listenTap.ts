import type { WordItem } from '../core/learning/types';
import { speech, sfx } from '../services/audio';
import { clear, en, h } from '../ui/dom';
import { ActivityCtx, ActivityResult, frame, instruct, maybeIntroduce, pause, praise, sayWord, softMiss } from './common';

/**
 * Listen & tap (recognition): Tiko says a word, the child taps its picture.
 * Hint ladder on a miss: replay audio → show Hebrew meaning → highlight the answer.
 */
export async function listenTap(ctx: ActivityCtx, rounds = 2, title = 'Listen and tap!'): Promise<ActivityResult> {
  const { engine } = ctx;
  const d = engine.difficulty('recognition');
  const targets = engine.pickItems('recognition', rounds);
  const f = frame(ctx, en(title), ctx.level <= 2 ? 'הקשיבו למילה ולחצו על התמונה הנכונה' : undefined);
  let closed = false;
  f.closed.then(() => (closed = true));
  let correctFirstTry = 0;

  for (let r = 0; r < targets.length && !closed; r++) {
    const target = targets[r];
    maybeIntroduce(ctx, target);
    const n = d === 3 ? 3 : 2;
    const options = engine.shuffle([target, ...engine.distractors(target, n, 'recognition')]);
    clear(f.body);
    const speaker = h('button.speaker.pulse', { onclick: () => sayWord(target, d >= 2) }, '🔊');
    const hint = h('div.he-hint');
    const cards = options.map((w) => h('div.choice', { 'data-id': w.id }, w.emoji));
    f.body.append(h('div.prompt', null, speaker, h('span', null, r === 0 ? 'Find the…' : 'And now…')), h('div.choices', null, ...cards), hint);

    if (r === 0) await instruct(ctx, 'תקשיבו ותמצאו את התמונה', '');
    const shown = performance.now();
    await sayWord(target);
    speaker.classList.remove('pulse');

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
            engine.record({ itemId: target.id, activity: 'listen_tap', correct: true, responseMs: performance.now() - shown, hintsUsed: hints, attempt });
            resolve(attempt === 1);
            return;
          }
          softMiss();
          card.classList.add('wobble', 'dim');
          engine.record({ itemId: target.id, activity: 'listen_tap', correct: false, responseMs: performance.now() - shown, hintsUsed: hints, attempt, given: chosen.id });
          hints++;
          if (hints === 1) {
            void speech.say('Listen again!', 'tiko', { interrupt: true });
            await sayWord(target, true);
          } else if (hints === 2) {
            hint.textContent = '';
            hint.append(en(target.en), ' = ', target.he);
            void speech.sayHe(target.he, 'tiko', { interrupt: true });
          } else {
            cards.find((c) => c.dataset.id === target.id)?.classList.add('hint');
          }
        }),
      );
    });
    if (result === null) break;
    if (result) correctFirstTry++;
    ctx.onAnswer(target, result);
    void speech.say(`${praise()} ${capital(target.en)}!`, 'tiko', { interrupt: true });
    await pause(1300, f.closed);
  }
  f.remove();
  return { correctFirstTry, total: targets.length, closed };
}

export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
