import wordsJson from '../content/words.json';
import chaptersJson from '../content/chapters.json';
import tasksJson from '../content/tasks.json';
import linesJson from '../content/lines.json';
import audioJson from '../content/audio.json';
import type { Chapter, McWord, Task } from './logic';

export const WORDS = wordsJson as unknown as McWord[];
export const WORD_BY_ID = new Map(WORDS.map((w) => [w.id, w]));
export const CHAPTERS = chaptersJson as Chapter[];
export const TASKS = tasksJson as Task[];
export const TASK_BY_ID = new Map(TASKS.map((t) => [t.id, t]));
export const LINES = new Map((linesJson as { key: string; en: string; heIpa: string | null }[]).map((l) => [l.key, l]));
export const AUDIO = audioJson as Record<string, number>;

export const ICON = {
  word: (w: McWord) => `textures/wordcraft/words/${w.en}`,
  ui: (k: string) => `textures/wordcraft/ui/${k}`,
};

export const BOOK_ID = 'wordcraft:word_book';
export const HUSH_ID = 'wordcraft:hush_block';
