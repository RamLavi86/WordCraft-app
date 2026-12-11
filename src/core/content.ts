import type { WordItem } from './learning/types';

export const CRAFT_OUTPUTS = new Set(['key', 'lamp', 'brick', 'glass']);
const NIKUD = /[֑-ׇ]/;
const HEBREW = /[א-ת]/;

/** Validate a word list. Returns human-readable problems; empty means valid. CI fails on any. */
export function validateWords(words: WordItem[]): string[] {
  const errs: string[] = [];
  const ids = new Set<string>();
  for (const w of words) {
    const where = `word "${w.id}"`;
    if (!/^w_[a-z]+$/.test(w.id)) errs.push(`${where}: id must look like w_<letters>`);
    if (ids.has(w.id)) errs.push(`${where}: duplicate id`);
    ids.add(w.id);
    if (!/^[a-z]+$/.test(w.en)) errs.push(`${where}: english must be lowercase letters only`);
    if (!w.he || !HEBREW.test(w.he)) errs.push(`${where}: missing Hebrew translation`);
    if (NIKUD.test(w.he ?? '')) errs.push(`${where}: Hebrew must be without nikud`);
    if (!w.emoji) errs.push(`${where}: missing picture`);
    if (!Number.isInteger(w.level) || w.level < 1 || w.level > 10) errs.push(`${where}: level must be 1-10`);
    if (!Array.isArray(w.phonics) || w.phonics.length === 0) errs.push(`${where}: needs at least one phonics tag`);
    if (w.craft && !CRAFT_OUTPUTS.has(w.craft.gives)) errs.push(`${where}: craft output "${w.craft.gives}" is unknown`);
  }
  for (const w of words) {
    for (const c of w.confusables ?? []) if (!ids.has(c)) errs.push(`word "${w.id}": confusable "${c}" does not exist`);
  }
  const emojis = new Map<string, string>();
  for (const w of words) {
    if (emojis.has(w.emoji)) errs.push(`word "${w.id}": same picture as "${emojis.get(w.emoji)}" (pictures must be unambiguous)`);
    emojis.set(w.emoji, w.id);
  }
  return errs;
}

/** Split a word into decoding tiles: digraphs stay together (sh, ch, th, ck, ee, oo, oa). */
export function phonemeTiles(word: string): string[] {
  const units = ['sh', 'ch', 'th', 'ck', 'ee', 'oo', 'oa', 'ng'];
  const out: string[] = [];
  let i = 0;
  while (i < word.length) {
    const two = word.slice(i, i + 2);
    if (units.includes(two)) {
      out.push(two);
      i += 2;
    } else {
      out.push(word[i]);
      i++;
    }
  }
  return out;
}

/** Words a child can decode letter-by-letter: CVC and simple digraph/long-vowel words, max 5 letters. */
export function isDecodable(w: WordItem): boolean {
  if (w.phonics.includes('sight') || w.en.length > 5) return false;
  if (/e$/.test(w.en) && !/ee$/.test(w.en)) return false; // silent e is not decodable yet
  if (/(.)\1/.test(w.en) && !/(ee|oo)/.test(w.en)) return false; // double letters (apple) come later
  const ok = ['cvc', 'digraph_sh', 'digraph_ck', 'digraph_th', 'long_ee', 'blend_st', 'blend_fr', 'blend_br', 'blend_bl', 'blend_mp', 'blend_nd'];
  return w.phonics.some((p) => ok.includes(p)) && !w.phonics.some((p) => ['a_e', 'i_e', 'o_e', 'r_controlled', 'dge'].includes(p));
}

/** Words suitable for spelling by letter blocks at a given difficulty. */
export function isSpellable(w: WordItem, difficulty: number): boolean {
  const max = difficulty === 1 ? 4 : difficulty === 2 ? 5 : 7;
  return w.en.length <= max;
}

/**
 * Approximate letter-sound prompts for speech synthesis. TTS reads these as sounds rather than
 * letter names. Placeholder until recorded phoneme audio exists (see docs/DECISIONS.md, D-005).
 */
export const PHONEME_SAY: Record<string, string> = {
  a: 'ah', b: 'buh', c: 'kuh', d: 'duh', e: 'eh', f: 'fff', g: 'guh', h: 'huh', i: 'ih', j: 'juh',
  k: 'kuh', l: 'lll', m: 'mmm', n: 'nnn', o: 'aw', p: 'puh', q: 'kwuh', r: 'rrr', s: 'sss', t: 'tuh',
  u: 'uh', v: 'vvv', w: 'wuh', x: 'ks', y: 'yuh', z: 'zzz', sh: 'shh', ch: 'chuh', th: 'thh', ck: 'kuh',
  ee: 'ee', oo: 'oo', oa: 'oh', ng: 'ng',
};
