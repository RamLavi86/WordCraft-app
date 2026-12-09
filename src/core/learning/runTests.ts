import { CURRICULUM_ITEMS } from '../../content/words';
import { runLearningEngineTests } from './tests';

const results = runLearningEngineTests(CURRICULUM_ITEMS);
let failed = 0;
for (const r of results) {
  console.log(`${r.passed ? 'PASS' : 'FAIL'} | ${r.name}: ${r.details}`);
  if (!r.passed) failed += 1;
}

if (failed > 0) {
  process.exit(1);
}
