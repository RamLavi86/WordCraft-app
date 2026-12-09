import type { StoryDefinition } from '../core/learning/types';

export const STORIES: StoryDefinition[] = [
  {
    id: 'story_big_ship',
    titleEnglish: 'The Big Ship',
    titleHebrew: 'הספינה הגדולה',
    level: 3,
    pages: [
      {
        pageNumber: 1,
        text: 'I see a big ship on the blue sea.',
        hebrewSupport: 'אני רואה ספינה גדולה על הים הכחול.',
        targetWordIds: ['w_big', 'w_ship', 'w_blue'],
        sceneKey: 'ship_sea',
      },
      {
        pageNumber: 2,
        text: 'A white sheep and a red cat sit in the ship.',
        hebrewSupport: 'כבשה לבנה וחתול אדום יושבים בתוך הספינה.',
        targetWordIds: ['w_sheep', 'w_cat', 'w_in'],
        sceneKey: 'sheep_cat',
      },
      {
        pageNumber: 3,
        text: 'One blue fish jumps under the lamp!',
        hebrewSupport: 'דג כחול אחד קופץ מתחת למנורה!',
        targetWordIds: ['w_fish', 'w_under', 'w_lamp'],
        sceneKey: 'fish_lamp',
      },
    ],
    questions: [
      {
        id: 'sq1',
        questionEnglish: 'Where is the big ship?',
        questionHebrew: 'איפה נמצאת הספינה הגדולה?',
        options: ['on the blue sea', 'in a small box', 'under a tree'],
        correctIndex: 0,
        targetItemId: 'w_ship',
      },
      {
        id: 'sq2',
        questionEnglish: 'Which animals sit in the ship?',
        questionHebrew: 'אילו חיות יושבות בספינה?',
        options: ['a dog and a fox', 'a sheep and a cat', 'three bats'],
        correctIndex: 1,
        targetItemId: 'w_sheep',
      },
    ],
  },
  {
    id: 'story_sam_cat',
    titleEnglish: 'The Cat and the Red Hat',
    titleHebrew: 'החתול והכובע האדום',
    level: 2,
    pages: [
      {
        pageNumber: 1,
        text: 'A cat sits on a warm bed.',
        hebrewSupport: 'חתול יושב על מיטה חמה.',
        targetWordIds: ['w_cat', 'w_on', 'w_bed'],
        sceneKey: 'cat_bed',
      },
      {
        pageNumber: 2,
        text: 'The cat sees a red hat in a box.',
        hebrewSupport: 'החתול רואה כובע אדום בתוך קופסה.',
        targetWordIds: ['w_red', 'w_hat', 'w_box'],
        sceneKey: 'hat_box',
      },
      {
        pageNumber: 3,
        text: 'The sun is out! The cat likes the hat.',
        hebrewSupport: 'השמש בחוץ! החתול אוהב את הכובע.',
        targetWordIds: ['w_sun', 'sw_like', 'w_hat'],
        sceneKey: 'sun_cat',
      },
    ],
    questions: [
      {
        id: 'sq3',
        questionEnglish: 'What is in the box?',
        questionHebrew: 'מה נמצא בתוך הקופסה?',
        options: ['a red hat', 'a big ship', 'green milk'],
        correctIndex: 0,
        targetItemId: 'w_hat',
      },
    ],
  },
];
