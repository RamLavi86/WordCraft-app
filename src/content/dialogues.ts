/** Authored dialogue trees (spec 5.4): 2–4 choices per turn, choices tagged with learning items. */

export interface Choice {
  en: string;
  he: string;
  emoji: string;
  /** Word this choice practises. */
  itemId?: string;
  /** true/false for a question with a right answer; undefined for a free choice. */
  correct?: boolean;
  /** Reply line from the speaker after this choice. */
  reply?: { en: string; he: string };
}

export interface DialogueNode {
  en: string;
  he: string;
  /** Optional picture shown with the line (e.g. "🥚🥚🥚"). */
  show?: string;
  choices: Choice[];
}

export interface Dialogue {
  id: string;
  speaker: 'granny';
  nodes: DialogueNode[];
}

export const DIALOGUES: Record<string, Dialogue> = {
  granny_intro: {
    id: 'granny_intro',
    speaker: 'granny',
    nodes: [
      { en: 'Hello! I am Granny Bramble.', he: 'שלום! אני סבתא ברמבל.', choices: [{ en: 'Hello!', he: 'שלום!', emoji: '👋' }] },
      {
        en: 'The Hush took the colours. And my puppy is on the other side of the river!',
        he: 'הערפל לקח את הצבעים. והכלבלב שלי נשאר בצד השני של הנהר!',
        choices: [{ en: 'Oh no!', he: 'אוי לא!', emoji: '😮' }],
      },
      {
        en: 'We need to build a bridge. What do we need?',
        he: 'צריך לבנות גשר. מה אנחנו צריכים?',
        choices: [
          { en: 'Wood!', he: 'עץ!', emoji: '🪵', itemId: 'w_wood', correct: true, reply: { en: 'Yes! Wood!', he: 'כן! עץ!' } },
          { en: 'Pizza!', he: 'פיצה!', emoji: '🍕', itemId: 'w_pizza', correct: false },
          { en: 'Fish!', he: 'דג!', emoji: '🐟', itemId: 'w_fish', correct: false },
        ],
      },
      {
        en: 'The grey Hush blocks hide wood. Can you help me?',
        he: 'בבלוקים האפורים מסתתר עץ. תעזרו לי?',
        choices: [{ en: 'Yes!', he: 'כן!', emoji: '👍', reply: { en: 'Thank you!', he: 'תודה!' } }],
      },
    ],
  },
  granny_thanks: {
    id: 'granny_thanks',
    speaker: 'granny',
    nodes: [
      { en: 'My puppy! You found my puppy! Thank you!', he: 'הכלבלב שלי! מצאת אותו! תודה!', choices: [{ en: "You're welcome!", he: 'בבקשה!', emoji: '😊' }] },
      {
        en: 'Would you like a cake?',
        he: 'רוצה עוגה?',
        choices: [{ en: 'Yes, please!', he: 'כן, בבקשה!', emoji: '🎂', itemId: 'w_cake' }],
      },
      {
        en: 'A big cake or a small cake?',
        he: 'עוגה גדולה או עוגה קטנה?',
        choices: [
          { en: 'A big cake!', he: 'עוגה גדולה!', emoji: '🎂', reply: { en: 'A big cake for you!', he: 'עוגה גדולה בשבילך!' } },
          { en: 'A small cake!', he: 'עוגה קטנה!', emoji: '🧁', reply: { en: 'A small cake for you!', he: 'עוגה קטנה בשבילך!' } },
        ],
      },
      {
        en: 'Now a question. What colour is the apple?',
        he: 'ועכשיו שאלה: באיזה צבע התפוח?',
        show: '🍎',
        choices: [
          { en: 'Red!', he: 'אדום!', emoji: '🟥', itemId: 'w_red', correct: true, reply: { en: 'Yes! The apple is red!', he: 'נכון! התפוח אדום!' } },
          { en: 'Blue!', he: 'כחול!', emoji: '🟦', itemId: 'w_blue', correct: false },
          { en: 'Yellow!', he: 'צהוב!', emoji: '🟨', itemId: 'w_yellow', correct: false },
        ],
      },
    ],
  },
  granny_eggs: {
    id: 'granny_eggs',
    speaker: 'granny',
    nodes: [
      {
        en: 'I am baking bread. How many eggs?',
        he: 'אני אופה לחם. כמה ביצים יש כאן?',
        show: '🥚🥚🥚',
        choices: [
          { en: 'Two!', he: 'שתיים!', emoji: '2️⃣', itemId: 'w_two', correct: false },
          { en: 'Three!', he: 'שלוש!', emoji: '3️⃣', itemId: 'w_three', correct: true, reply: { en: 'Yes! Three eggs!', he: 'נכון! שלוש ביצים!' } },
          { en: 'Five!', he: 'חמש!', emoji: '5️⃣', itemId: 'w_five', correct: false },
        ],
      },
      {
        en: 'Do you like bread or cake?',
        he: 'אתה אוהב לחם או עוגה?',
        choices: [
          { en: 'I like bread!', he: 'אני אוהב לחם!', emoji: '🍞', reply: { en: 'Me too!', he: 'גם אני!' } },
          { en: 'I like cake!', he: 'אני אוהב עוגה!', emoji: '🎂', reply: { en: 'Yummy!', he: 'טעים!' } },
        ],
      },
    ],
  },
  granny_animals: {
    id: 'granny_animals',
    speaker: 'granny',
    nodes: [
      {
        en: 'Look! Who says woof?',
        he: 'תראו! מי עושה הב הב?',
        choices: [
          { en: 'The cat!', he: 'החתול!', emoji: '🐱', itemId: 'w_cat', correct: false },
          { en: 'The dog!', he: 'הכלב!', emoji: '🐶', itemId: 'w_dog', correct: true, reply: { en: 'Yes! The dog says woof!', he: 'נכון! הכלב עושה הב הב!' } },
          { en: 'The fish!', he: 'הדג!', emoji: '🐟', itemId: 'w_fish', correct: false },
        ],
      },
      {
        en: 'And who says moo?',
        he: 'ומי עושה מוּ?',
        choices: [
          { en: 'The cow!', he: 'הפרה!', emoji: '🐄', itemId: 'w_cow', correct: true, reply: { en: 'Yes! Moo!', he: 'נכון! מוּ!' } },
          { en: 'The duck!', he: 'הברווז!', emoji: '🦆', itemId: 'w_duck', correct: false },
          { en: 'The pig!', he: 'החזיר!', emoji: '🐷', itemId: 'w_pig', correct: false },
        ],
      },
    ],
  },
};

/** Small talk available after the main quest; rotates each visit. */
export const IDLE_CHATS = ['granny_eggs', 'granny_animals'];
