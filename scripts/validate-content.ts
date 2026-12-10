import { readFileSync } from 'node:fs';
import { validateWords } from '../src/core/content';
import type { WordItem } from '../src/core/learning/types';
import { DIALOGUES } from '../src/content/dialogues';

// CI gate: fail the build on invalid learning content (spec 10.1).
const words = JSON.parse(readFileSync(new URL('../src/content/words.json', import.meta.url), 'utf8')) as WordItem[];
const errors = validateWords(words);
const ids = new Set(words.map((w) => w.id));
for (const d of Object.values(DIALOGUES)) {
  for (const n of d.nodes) {
    if (n.choices.length < 1 || n.choices.length > 4) errors.push(`dialogue ${d.id}: each turn needs 1-4 choices`);
    const right = n.choices.filter((c) => c.correct === true).length;
    const wrong = n.choices.filter((c) => c.correct === false).length;
    if (wrong > 0 && right !== 1) errors.push(`dialogue ${d.id}: a question needs exactly one right answer ("${n.en}")`);
    for (const c of n.choices) if (c.itemId && !ids.has(c.itemId)) errors.push(`dialogue ${d.id}: unknown word "${c.itemId}"`);
  }
}
if (errors.length) {
  console.error(`Content problems (${errors.length}):\n- ` + errors.join('\n- '));
  process.exit(1);
}
console.log(`Content OK: ${words.length} words, ${Object.keys(DIALOGUES).length} dialogues.`);
