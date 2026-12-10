import type { LearningEngine } from '../core/learning/engine';
import type { WordItem } from '../core/learning/types';
import { speech, sfx } from '../services/audio';
import { btn, h } from '../ui/dom';

export interface ActivityCtx {
  engine: LearningEngine;
  host: HTMLElement;
  /** Curriculum level drives the language policy: Hebrew scaffolding fades as level rises (spec 7.1). */
  level: number;
  hebrewHelp: boolean;
  onNewCard(w: WordItem): void;
  onAnswer(w: WordItem, firstTry: boolean): void;
}

export interface ActivityResult {
  correctFirstTry: number;
  total: number;
  closed: boolean;
}

/** Speak an instruction following the language policy. */
export async function instruct(ctx: ActivityCtx, he: string, enText: string) {
  if (ctx.level <= 2 && ctx.hebrewHelp) {
    await speech.sayHe(he, 'tiko');
    if (enText) await speech.say(enText, 'tiko');
  } else {
    await speech.say(enText, 'tiko');
  }
}

export function sayWord(w: WordItem, slow = false) {
  return speech.say(w.en, 'word', { slow, interrupt: true });
}

/** Modal frame for an activity. Resolves "closed" if the child taps the back button. */
export function frame(ctx: ActivityCtx, title: HTMLElement | string, sub?: string) {
  const body = h('div');
  let onClose: () => void = () => {};
  const closed = new Promise<void>((r) => (onClose = r));
  const panel = h(
    'div.panel',
    null,
    btn('✕', () => {
      void speech.stop();
      onClose();
    }, 'small ghost close'),
    h('h2', null, title),
    sub ? h('div.sub', null, sub) : null,
    body,
  );
  const overlay = h('div.overlay', null, panel);
  ctx.host.appendChild(overlay);
  return { overlay, body, closed, remove: () => overlay.remove() };
}

/** Show the new-word card the first time a word is met (picture, audio, Hebrew). */
export function maybeIntroduce(ctx: ActivityCtx, w: WordItem) {
  const p = ctx.engine.progress(w.id);
  const firstTime = !p || Object.values(p.abilities).every((a) => !a || a.seen === 0);
  if (firstTime) ctx.onNewCard(w);
}

export function praise(): string {
  const list = ['Great!', 'Super!', 'Yes! Well done!', 'Wow!', 'You did it!', 'Awesome!', 'Good job!'];
  return list[Math.floor(Math.random() * list.length)];
}

export function softMiss() {
  sfx.soft();
}

/** Short pause that resolves early if the activity is closed. */
export function pause(ms: number, closed: Promise<void>) {
  return Promise.race([new Promise((r) => setTimeout(r, ms)), closed]);
}
