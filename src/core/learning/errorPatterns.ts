import type { LearningEvent, WordItem } from './types';

/** Named, testable error patterns (spec 5.9). Each feeds adaptivity and the parent report. */
export type PatternId = 'bd_reversal' | 'dropped_digraph' | 'vowel_confusion' | 'letter_order' | 'confusable_pair' | 'first_letter_guess';

export interface PatternHit {
  id: PatternId;
  count: number;
  examples: string[]; // "ship → sip"
}

export const PATTERN_TEXT_HE: Record<PatternId, string> = {
  bd_reversal: 'מבלבל בין b ל-d',
  dropped_digraph: 'משמיט צירופי אותיות כמו sh / ch / th',
  vowel_confusion: 'מחליף תנועות (a / e / i / o / u)',
  letter_order: 'כותב את האותיות הנכונות בסדר לא נכון',
  confusable_pair: 'מתבלבל בין מילים דומות (למשל ship / sheep)',
  first_letter_guess: 'מנחש לפי האות הראשונה במקום לפענח את כל המילה',
};

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
const DIGRAPHS = ['sh', 'ch', 'th', 'ck'];

function swapBD(s: string): string {
  return s.replace(/[bd]/g, (c) => (c === 'b' ? 'd' : 'b'));
}

/** Classify one wrong spelling against its target. Exported for unit tests. */
export function classifySpelling(target: string, given: string): PatternId | null {
  const t = target.toLowerCase();
  const g = given.toLowerCase();
  if (!g || g === t) return null;
  if (/[bd]/.test(t) && swapBD(t) === g) return 'bd_reversal';
  for (const dg of DIGRAPHS) {
    const i = t.indexOf(dg);
    if (i < 0) continue;
    const dropFirst = t.slice(0, i) + dg[1] + t.slice(i + 2);
    const dropSecond = t.slice(0, i) + dg[0] + t.slice(i + 2);
    const dropBoth = t.slice(0, i) + t.slice(i + 2);
    if (g === dropFirst || g === dropSecond || g === dropBoth) return 'dropped_digraph';
  }
  if (g.length === t.length) {
    let diffs = 0;
    let allVowelDiffs = true;
    for (let i = 0; i < t.length; i++) {
      if (t[i] !== g[i]) {
        diffs++;
        if (!(VOWELS.has(t[i]) && VOWELS.has(g[i]))) allVowelDiffs = false;
      }
    }
    if (diffs > 0 && allVowelDiffs) return 'vowel_confusion';
    if ([...t].sort().join('') === [...g].sort().join('')) return 'letter_order';
  }
  return null;
}

/**
 * Scan wrong answers and return patterns seen at least `minCount` times.
 * For choice activities `given` is the chosen word id; for spelling it is the typed spelling.
 */
export function detectPatterns(events: LearningEvent[], words: Map<string, WordItem>, minCount = 2): PatternHit[] {
  const hits = new Map<PatternId, PatternHit>();
  const add = (id: PatternId, ex: string) => {
    const h = hits.get(id) ?? { id, count: 0, examples: [] };
    h.count++;
    if (h.examples.length < 3 && !h.examples.includes(ex)) h.examples.push(ex);
    hits.set(id, h);
  };
  for (const e of events) {
    if (e.correct || !e.given) continue;
    const target = words.get(e.itemId);
    if (!target) continue;
    if (e.activity === 'word_craft') {
      const p = classifySpelling(target.en, e.given);
      if (p) add(p, `${target.en} → ${e.given}`);
      continue;
    }
    const chosen = words.get(e.given);
    if (!chosen) continue;
    if (target.confusables?.includes(chosen.id) || chosen.confusables?.includes(target.id)) {
      add('confusable_pair', `${target.en} → ${chosen.en}`);
    } else if (e.activity === 'blend_it' && chosen.en[0] === target.en[0]) {
      add('first_letter_guess', `${target.en} → ${chosen.en}`);
    }
  }
  return [...hits.values()].filter((h) => h.count >= minCount).sort((a, b) => b.count - a.count);
}
