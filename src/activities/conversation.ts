import type { Dialogue } from '../content/dialogues';
import { speech, sfx } from '../services/audio';
import { clear, en, h } from '../ui/dom';
import { ActivityCtx, frame, pause, softMiss } from './common';

/**
 * Character conversation (application): the child answers a character by choosing (later, speaking)
 * an English phrase. Questions with a right answer feed the mastery model; free choices just get a reply.
 */
export async function conversation(ctx: ActivityCtx, dlg: Dialogue): Promise<{ completed: boolean }> {
  const { engine } = ctx;
  const f = frame(ctx, 'סבתא ברמבל');
  let closed = false;
  f.closed.then(() => (closed = true));
  const showHe = ctx.hebrewHelp && ctx.level <= 3;

  for (const node of dlg.nodes) {
    if (closed) break;
    clear(f.body);
    const line = h('div.line', null, en(node.en), showHe ? h('span.he', null, node.he) : null);
    line.addEventListener('click', () => void speech.say(node.en, 'granny', { interrupt: true }));
    f.body.append(h('div.convo', null, h('div.face', null, '👵'), line));
    if (node.show) f.body.append(h('div.big-emoji', null, node.show));
    const answers = h('div.answers');
    f.body.append(answers);
    const shown = performance.now();
    void speech.say(node.en, 'granny', { interrupt: true });

    let attempt = 0;
    const pick = await new Promise<number | null>((resolve) => {
      f.closed.then(() => resolve(null));
      node.choices.forEach((c, i) => {
        const say = h('button.say', { type: 'button' }, '🔊');
        const a = h('div.answer', null, h('span.e', null, c.emoji), en(c.en), say);
        say.addEventListener('click', (e) => {
          e.stopPropagation();
          void speech.say(c.en, 'narrator', { interrupt: true });
        });
        a.addEventListener('click', async () => {
          attempt++;
          const target = node.choices.find((x) => x.correct)?.itemId;
          if (c.correct === false) {
            softMiss();
            a.classList.add('wobble');
            a.style.opacity = '0.35';
            a.style.pointerEvents = 'none';
            if (target) engine.record({ itemId: target, activity: 'conversation', correct: false, attempt, responseMs: performance.now() - shown, given: c.itemId });
            void speech.say('Hmm, no. Try again!', 'granny', { interrupt: true });
            return;
          }
          sfx.tap();
          if (c.correct && c.itemId) {
            engine.record({ itemId: c.itemId, activity: 'conversation', correct: true, attempt, hintsUsed: attempt > 1 ? 1 : 0, responseMs: performance.now() - shown });
            const w = engine.byId.get(c.itemId);
            if (w) ctx.onAnswer(w, attempt === 1);
          }
          a.style.borderColor = '#06d6a0';
          await speech.say(c.en, 'narrator', { interrupt: true });
          resolve(i);
        });
        answers.append(a);
      });
    });
    if (pick === null) break;
    const reply = node.choices[pick].reply;
    if (reply) {
      clear(line);
      line.append(en(reply.en), showHe ? h('span.he', null, reply.he) : '');
      await speech.say(reply.en, 'granny');
      await pause(500, f.closed);
    }
  }
  f.remove();
  return { completed: !closed };
}
