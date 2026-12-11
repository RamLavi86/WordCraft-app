import { Player, system } from '@minecraft/server';
import { AUDIO, LINES } from './data';
import type { McWord } from './logic';
import type { Profile } from './store';

const tokens = new Map<string, number>();

/** Play clips one after another for one player. A new call cancels anything still queued. */
export function say(player: Player, ids: string[]): Promise<void> {
  const tok = (tokens.get(player.id) ?? 0) + 1;
  tokens.set(player.id, tok);
  return new Promise((resolve) => {
    let i = 0;
    const next = () => {
      if (tokens.get(player.id) !== tok || i >= ids.length || !player.isValid) return resolve();
      const id = ids[i++];
      const d = AUDIO[id];
      if (d === undefined) return next();
      try {
        player.playSound(id, { volume: 1 });
      } catch {
        /* player left */
      }
      system.runTimeout(next, Math.ceil(d * 20) + 3);
    };
    next();
  });
}

export function stopVoice(player: Player) {
  tokens.set(player.id, (tokens.get(player.id) ?? 0) + 1);
}

/** Hebrew help is spoken first for every age while it is on (all children are English learners). */
export function hebrewHelp(p: Profile): boolean {
  return p.hebrew;
}

/** Clip ids for a line, following the language policy: Hebrew then English, or English only. */
export function line(p: Profile, key: string, forceHebrew = false): string[] {
  const l = LINES.get(key);
  if (!l) return [];
  const out: string[] = [];
  if (l.heIpa && (hebrewHelp(p) || (forceHebrew && p.hebrew))) out.push(`wc.l.${key}.he`);
  out.push(`wc.l.${key}.en`);
  return out;
}

export function wordEn(w: McWord) {
  return `wc.en.${w.en}`;
}
export function wordHe(w: McWord) {
  return `wc.he.${w.en}`;
}
export function taskClips(p: Profile, taskId: string): string[] {
  return hebrewHelp(p) ? [`wc.t.${taskId}.he`, `wc.t.${taskId}.en`] : [`wc.t.${taskId}.en`];
}
export function praise(): string {
  return `wc.l.praise${Math.floor(Math.random() * 6)}.en`;
}
