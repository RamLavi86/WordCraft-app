/** Phase 1 main quest: "Granny's Bridge". Text lives here; the game interprets the step kinds. */

export type StepKind = 'talk_intro' | 'collect_wood' | 'build_bridge' | 'go_gate' | 'craft_key' | 'open_gate' | 'talk_thanks';

export interface QuestStep {
  kind: StepKind;
  goalEn: string;
  goalHe: string;
  /** Tiko's line when the step starts. */
  tiko: { en: string; he: string };
}

export const WOOD_NEEDED = 8;

export const MAIN_QUEST: QuestStep[] = [
  {
    kind: 'talk_intro',
    goalEn: 'Say hello to Granny',
    goalHe: 'אמרו שלום לסבתא',
    tiko: { en: 'Hi! I am Tiko! Look, Granny! Let’s say hello!', he: 'היי! אני טיקו! הנה סבתא, בואו נגיד לה שלום!' },
  },
  {
    kind: 'collect_wood',
    goalEn: `Find wood: clear the grey blocks`,
    goalHe: 'אספו עץ: נקו את הבלוקים האפורים',
    tiko: { en: 'Tap a grey block! English words make it go away!', he: 'לחצו על בלוק אפור! מילים באנגלית מעלימות אותו!' },
  },
  {
    kind: 'build_bridge',
    goalEn: 'Build the bridge: put the wood ON the water',
    goalHe: 'בנו את הגשר: שימו את העץ על המים',
    tiko: { en: 'Now put the wood ON the water. Tap the glowing spots!', he: 'עכשיו שימו את העץ על המים. בחרו קרש ולחצו על המקומות הזוהרים!' },
  },
  {
    kind: 'go_gate',
    goalEn: 'Cross the bridge and find the puppy',
    goalHe: 'עברו את הגשר ומצאו את הכלבלב',
    tiko: { en: 'A bridge! Let’s go and find the puppy!', he: 'יש גשר! בואו נמצא את הכלבלב!' },
  },
  {
    kind: 'craft_key',
    goalEn: 'Make a KEY at the Word Bench',
    goalHe: 'הכינו מפתח בשולחן המילים',
    tiko: { en: 'The gate is locked! We need a key. Let’s go to the Word Bench!', he: 'השער נעול! צריך מפתח. בואו לשולחן המילים!' },
  },
  {
    kind: 'open_gate',
    goalEn: 'Open the gate with the key',
    goalHe: 'פתחו את השער עם המפתח',
    tiko: { en: 'We have a key! Let’s open the gate!', he: 'יש לנו מפתח! בואו נפתח את השער!' },
  },
  {
    kind: 'talk_thanks',
    goalEn: 'Bring the puppy to Granny',
    goalHe: 'החזירו את הכלבלב לסבתא',
    tiko: { en: 'Let’s bring the puppy home to Granny!', he: 'בואו נחזיר את הכלבלב לסבתא!' },
  },
];

export const PET_NAMES = ['Biscuit', 'Sunny', 'Pip', 'Lucky'];

export const NUMBER_WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

export interface Achievement {
  id: string;
  emoji: string;
  en: string;
  he: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_word', emoji: '🌟', en: 'First word!', he: 'מילה ראשונה' },
  { id: 'ten_words', emoji: '📚', en: '10 words', he: '10 מילים' },
  { id: 'twentyfive_words', emoji: '🏅', en: '25 words', he: '25 מילים' },
  { id: 'first_hush', emoji: '🌫️', en: 'Hush buster', he: 'מנקה הערפל' },
  { id: 'bridge', emoji: '🌉', en: 'Bridge builder', he: 'בונה הגשר' },
  { id: 'key', emoji: '🔑', en: 'Key maker', he: 'יוצר המפתח' },
  { id: 'puppy', emoji: '🐶', en: 'Puppy friend', he: 'חבר של כלבלב' },
  { id: 'quest', emoji: '🎂', en: 'Granny’s hero', he: 'הגיבור של סבתא' },
  { id: 'builder', emoji: '🏗️', en: '20 blocks built', he: 'בנה 20 בלוקים' },
  { id: 'streak3', emoji: '🔥', en: '3 right in a row', he: '3 נכונים ברצף' },
  { id: 'week4', emoji: '🏮', en: '4 days this week', he: '4 ימים השבוע' },
  { id: 'crafter', emoji: '🛠️', en: '3 things crafted', he: 'יצר 3 חפצים' },
];
