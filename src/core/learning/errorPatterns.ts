import type { ErrorPatternDetection, LearningEvent, LearningItem } from './types';

/**
 * Deterministic rule-based error pattern detector (§5.9).
 * Inspects wrong responses and actual user inputs to surface actionable patterns
 * for both adaptivity and the Parent Report.
 */
export function detectErrorPatterns(
  events: readonly LearningEvent[],
  itemsById: Record<string, LearningItem>
): ErrorPatternDetection[] {
  const wrongEvents = events.filter((e) => !e.correct);
  const patterns: ErrorPatternDetection[] = [];

  // 1. b / d reversal
  const bdExamples: string[] = [];
  for (const ev of wrongEvents) {
    const item = itemsById[ev.itemId];
    if (!item) continue;
    const expected = (ev.expectedInput || item.english).toLowerCase();
    const got = (ev.userInput || '').toLowerCase();
    if (!got) continue;
    if (
      (expected.includes('b') || expected.includes('d')) &&
      expected.replace(/[bd]/g, '_') === got.replace(/[bd]/g, '_') &&
      expected !== got
    ) {
      bdExamples.push(`${got} ← ${expected}`);
    }
  }
  if (bdExamples.length >= 2) {
    patterns.push({
      patternId: 'b_d_reversal',
      titleHebrew: 'בלבול בין האותיות b ו-d',
      titleEnglish: 'b / d letter reversal',
      descriptionHebrew:
        'נרשמו מספר טעויות שבהן האות b התחלפה ב-d או להיפך. כדאי להדגיש את הכיוון של כל אות.',
      descriptionEnglish:
        'Repeated substitutions between mirror letters b and d during reading or spelling.',
      examples: Array.from(new Set(bdExamples)).slice(0, 4),
      remediationSkill: 'letter_recognition',
      suggestedTags: ['letter_b', 'letter_d'],
      occurrenceCount: bdExamples.length,
    });
  }

  // 2. Dropped digraph (sh, ch, th -> s, c, t)
  const digraphExamples: string[] = [];
  for (const ev of wrongEvents) {
    const item = itemsById[ev.itemId];
    if (!item) continue;
    const expected = (ev.expectedInput || item.english).toLowerCase();
    const got = (ev.userInput || '').toLowerCase();
    if (!got) continue;
    const hasDigraph = /(sh|ch|th)/.test(expected);
    if (!hasDigraph) continue;
    const simplified = expected.replace(/sh/g, 's').replace(/ch/g, 'c').replace(/th/g, 't');
    if (got === simplified || (expected.includes('sh') && got.includes('s') && !got.includes('sh'))) {
      digraphExamples.push(`${got} ← ${expected}`);
    }
  }
  if (digraphExamples.length >= 1) {
    patterns.push({
      patternId: 'dropped_digraph',
      titleHebrew: 'השמטת צירופי אותיות (sh / ch / th)',
      titleEnglish: 'Dropped consonant digraphs (sh, ch, th)',
      descriptionHebrew:
        'נשמטת אות מצירופים בני שתי אותיות (כמו כתיבת sip במקום ship).',
      descriptionEnglish:
        'Two-letter consonant digraphs (sh, ch, th) are simplified to a single letter.',
      examples: Array.from(new Set(digraphExamples)).slice(0, 4),
      remediationSkill: 'phonics_decoding',
      suggestedTags: ['digraph_sh', 'digraph_ch', 'digraph_th'],
      occurrenceCount: digraphExamples.length,
    });
  }

  // 3. Vowel confusions (ee/i, e/a, oa/o)
  const vowelExamples: string[] = [];
  for (const ev of wrongEvents) {
    const item = itemsById[ev.itemId];
    if (!item) continue;
    const expected = (ev.expectedInput || item.english).toLowerCase();
    const got = (ev.userInput || '').toLowerCase();
    if (!got) continue;
    if (
      expected !== got &&
      expected.replace(/[aeiou]+/g, '*') === got.replace(/[aeiou]+/g, '*')
    ) {
      vowelExamples.push(`${got} ← ${expected}`);
    }
  }
  if (vowelExamples.length >= 2) {
    patterns.push({
      patternId: 'vowel_confusion',
      titleHebrew: 'בלבול בין תנועות (vowels)',
      titleEnglish: 'Short vs. long vowel confusion',
      descriptionHebrew:
        'המבנה העיצורי נכון אך אותיות הניקוד באנגלית מתחלפות (למשל ship מול sheep).',
      descriptionEnglish:
        'Consonant frame is accurate, while medial vowels or vowel teams are swapped.',
      examples: Array.from(new Set(vowelExamples)).slice(0, 4),
      remediationSkill: 'phonics_decoding',
      suggestedTags: ['short_i', 'long_ee', 'short_a', 'short_e'],
      occurrenceCount: vowelExamples.length,
    });
  }

  // 4. First-letter guessing (fast incorrect taps sharing initial letter)
  const firstLetterGuesses: string[] = [];
  for (const ev of wrongEvents) {
    const item = itemsById[ev.itemId];
    if (!item || !ev.userInput) continue;
    const expected = (ev.expectedInput || item.english).toLowerCase();
    const got = ev.userInput.toLowerCase();
    if (
      ev.responseMs > 0 &&
      ev.responseMs < 2400 &&
      expected.length >= 3 &&
      got.length >= 3 &&
      got[0] === expected[0] &&
      got !== expected
    ) {
      firstLetterGuesses.push(`${got} ← ${expected}`);
    }
  }
  if (firstLetterGuesses.length >= 3) {
    patterns.push({
      patternId: 'first_letter_guessing',
      titleHebrew: 'ניחוש מהיר לפי האות הראשונה',
      titleEnglish: 'First-letter guessing instead of full decoding',
      descriptionHebrew:
        'בחירות מהירות שמסתמכות רק על האות הפותחת במקום קריאה של כל המילה.',
      descriptionEnglish:
        'Rapid errors matching only the initial letter, suggesting incomplete word decoding.',
      examples: Array.from(new Set(firstLetterGuesses)).slice(0, 4),
      remediationSkill: 'phonics_decoding',
      suggestedTags: ['cvc'],
      occurrenceCount: firstLetterGuesses.length,
    });
  }

  // 5. Word-to-sentence gap
  const wordEvents = events.filter(
    (e) => e.ability === 'recognition' || e.ability === 'reading'
  );
  const appEvents = events.filter((e) => e.ability === 'application');
  if (wordEvents.length >= 6 && appEvents.length >= 4) {
    const wordAcc = wordEvents.filter((e) => e.correct).length / wordEvents.length;
    const appAcc = appEvents.filter((e) => e.correct).length / appEvents.length;
    if (wordAcc >= 0.75 && appAcc < 0.55) {
      patterns.push({
        patternId: 'word_to_sentence_gap',
        titleHebrew: 'פער במעבר ממילים בודדות למשפטים',
        titleEnglish: 'Gap moving from single words to sentences',
        descriptionHebrew:
          'זיהוי מילים בודדות חזק, אך הבנת משפטים ושיחות דורשת תרגול נוסף בהקשר.',
        descriptionEnglish:
          'Strong single-word recognition, while full-sentence comprehension and dialogue lag behind.',
        examples: [
          `מילים: ${Math.round(wordAcc * 100)}%`,
          `משפטים ושיחות: ${Math.round(appAcc * 100)}%`,
        ],
        remediationSkill: 'sentence_understanding',
        suggestedTags: ['sight', 'prepositions'],
        occurrenceCount: appEvents.filter((e) => !e.correct).length,
      });
    }
  }

  return patterns;
}
