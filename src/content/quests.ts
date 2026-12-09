import type { QuestDefinition } from '../core/learning/types';

export const QUESTS: QuestDefinition[] = [
  {
    id: 'q_sunrise_bakery',
    island: 'home',
    npcId: 'granny',
    titleHebrew: 'האוצר של סבתא ברמבל',
    titleEnglish: "Granny Bramble's Sunrise Basket",
    storyHebrew:
      'ערפל השקט כיבה את הצבעים במאפייה! עזרו לסבתא ברמבל לזהות ולאיית מילות אוכל ראשונות כדי להחזיר את הריח והצבע לכפר.',
    storyEnglish:
      'The Hush dimmed the bakery! Help Granny Bramble name and craft food words to bring colour back.',
    minLevel: 1,
    steps: [
      {
        id: 'step_apple_listen',
        descriptionHebrew: 'זהו את המילים apple, cake, milk',
        descriptionEnglish: 'Listen and tap apple, cake, and milk',
        activityType: 'listen_and_tap',
        targetItemIds: ['w_apple', 'w_cake', 'w_milk'],
      },
      {
        id: 'step_craft_cake',
        descriptionHebrew: 'צרו עוגה או תפוח בשולחן היצירה',
        descriptionEnglish: 'Craft cake or apple at the Word Workbench',
        activityType: 'word_crafting',
        targetItemIds: ['w_cake'],
      },
    ],
    rewardXp: 75,
    rewardBlocks: { oak: 6, terracotta: 4, blossom: 3 },
    unlocksPet: true,
  },
  {
    id: 'q_mira_bridge',
    island: 'home',
    npcId: 'mira',
    titleHebrew: 'הגשר לאי החווה',
    titleEnglish: "Captain Mira's Farm Bridge",
    storyHebrew:
      'הגשר שמחבר בין אי הבית לאי החווה נשבר. למדו את מילות המיקום והים ובנו את 4 חלקי הגשר מעל המים!',
    storyEnglish:
      'The bridge to Farm Island crumbled. Learn sea & position words, then place the 4 bridge blocks across the gap!',
    minLevel: 1,
    steps: [
      {
        id: 'step_sea_words',
        descriptionHebrew: 'תרגלו את המילים ship, boat, on, three',
        descriptionEnglish: 'Master ship, boat, on, and three',
        activityType: 'blend_it',
        targetItemIds: ['w_ship', 'w_boat', 'w_three'],
      },
      {
        id: 'step_build_bridge',
        descriptionHebrew: 'בנו את 4 מקטעי הגשר מעל המים',
        descriptionEnglish: 'Place 4 bridge segments across the water',
        activityType: 'build_to_spec',
        targetItemIds: ['w_bridge', 'w_on', 'w_three'],
      },
    ],
    rewardXp: 120,
    rewardBlocks: { oak: 8, glass: 4, lantern: 3, bouncy: 2 },
    unlocksBridge: true,
  },
  {
    id: 'q_quill_story',
    island: 'farm',
    npcId: 'quill',
    titleHebrew: 'הספר האבוד של פרופסור קוויל',
    titleEnglish: "Professor Quill's First Story",
    storyHebrew:
      'פרופסור קוויל מצא עמודים מתוך סיפור על ספינה גדולה וכבשה לבנה. קראו את הסיפור וענו על השאלות!',
    storyEnglish:
      'Professor Quill recovered a decodable mini-book about a big ship. Read it aloud and answer the questions!',
    minLevel: 2,
    steps: [
      {
        id: 'step_read_big_ship',
        descriptionHebrew: 'קראו את הסיפור The Big Ship',
        descriptionEnglish: 'Read The Big Ship with Professor Quill',
        activityType: 'story_pages',
        targetItemIds: ['w_ship', 'w_sheep', 'w_fish'],
      },
    ],
    rewardXp: 110,
    rewardBlocks: { glass: 5, blossom: 5, lantern: 2 },
  },
];

export interface AchievementDefinition {
  id: string;
  titleHebrew: string;
  titleEnglish: string;
  descriptionHebrew: string;
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'ach_first_word',
    titleHebrew: 'המילה הראשונה שלי',
    titleEnglish: 'First Word Light',
    descriptionHebrew: 'הארתם את המילה הראשונה והחזרתם צבע לאי.',
  },
  {
    id: 'ach_pet_pip',
    titleHebrew: 'חבר חדש: פיפ השועלון',
    titleEnglish: 'Adopted Pip',
    descriptionHebrew: 'השלמתם את המשימה של סבתא ברמבל ואימצתם חיית מחמד.',
  },
  {
    id: 'ach_bridge_builder',
    titleHebrew: 'בנאי הגשרים',
    titleEnglish: 'Bridge Builder',
    descriptionHebrew: 'השלמתם את הגשר של קפטן מירה מעל הים.',
  },
  {
    id: 'ach_first_craft',
    titleHebrew: 'חרש מילים אמיתי',
    titleEnglish: 'Word Crafter',
    descriptionHebrew: 'יצרתם חפץ חדש בעזרת איות אותיות.',
  },
  {
    id: 'ach_story_reader',
    titleHebrew: 'קורא סיפורים',
    titleEnglish: 'Story Reader',
    descriptionHebrew: 'סיימתם לקרוא סיפור שלם עם פרופסור קוויל.',
  },
  {
    id: 'ach_ten_words',
    titleHebrew: 'אספן 10 כרטיסיות',
    titleEnglish: 'Wordex Explorer',
    descriptionHebrew: 'צברתם תרגול ב-10 מילים שונות באלבום המילים.',
  },
];
