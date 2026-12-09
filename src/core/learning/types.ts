export type AbilityType = 'recognition' | 'reading' | 'production' | 'application';

export type MasteryStage = 'new' | 'introduced' | 'learning' | 'known' | 'mastered';

export type ActivityType =
  | 'listen_and_tap'
  | 'picture_to_word'
  | 'word_to_picture'
  | 'blend_it'
  | 'word_crafting'
  | 'say_it'
  | 'conversation'
  | 'build_to_spec'
  | 'story_pages';

export type SkillType =
  | 'letter_recognition'
  | 'phonics_decoding'
  | 'listening_vocab'
  | 'reading_vocab'
  | 'sight_words'
  | 'spelling'
  | 'sentence_understanding'
  | 'reading_comprehension'
  | 'speaking';

export type ScaffoldingLevel = 'high' | 'medium' | 'minimal';

export interface LearningItem {
  id: string;
  english: string;
  hebrew: string;
  ipa: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
  topic:
    | 'family'
    | 'food'
    | 'animals'
    | 'colours'
    | 'numbers'
    | 'home'
    | 'nature'
    | 'tools'
    | 'sea'
    | 'prepositions'
    | 'verbs'
    | 'phonics'
    | 'sight'
    | 'custom';
  kind: 'word' | 'letter' | 'sight_word' | 'phrase';
  phonics: string[];
  phonemes: string[];
  confusables: string[];
  example: string;
  exampleHebrew: string;
  funFact: string;
  funFactHebrew: string;
  iconKey: string;
  craftable?: {
    recipeName: string;
    recipeHebrew: string;
    rewardBlock?: BlockType;
    rewardItemId?: string;
  };
}

export interface LearningEvent {
  eventId: string;
  profileId: string;
  timestamp: number; // ms epoch
  itemId: string;
  skill: SkillType;
  ability: AbilityType;
  activityType: ActivityType;
  difficulty: 1 | 2 | 3;
  correct: boolean;
  responseMs: number;
  hintsUsed: number;
  attempt: number;
  userInput?: string;
  expectedInput?: string;
  sessionId: string;
}

export interface AbilityProgress {
  attempts: number;
  correct: number;
  lastTimestamp: number;
  mastered: boolean;
}

export interface ItemProgress {
  itemId: string;
  stage: MasteryStage;
  leitnerBox: 1 | 2 | 3 | 4 | 5;
  introducedAt: number | null;
  knownAt: number | null;
  lastReviewedAt: number | null;
  nextReviewAt: number;
  totalAttempts: number;
  totalCorrect: number;
  distinctDays: string[];
  activityTypesUsed: ActivityType[];
  abilities: Record<AbilityType, AbilityProgress>;
}

export type BlockType =
  | 'grass'
  | 'stone'
  | 'oak'
  | 'terracotta'
  | 'glass'
  | 'sand'
  | 'lantern'
  | 'blossom'
  | 'water'
  | 'bouncy';

export interface PlacedVoxel {
  x: number;
  y: number;
  z: number;
  type: BlockType;
}

export interface ChildProfile {
  id: string;
  nickname: string;
  avatarId: 'owl' | 'fox' | 'turtle' | 'spark';
  birthYear: number;
  createdAt: number;
  currentLevel: 1 | 2 | 3 | 4 | 5 | 6;
  skillLevels: Partial<Record<SkillType, number>>;
  speakingEnabled: boolean;
  dyslexiaSupport: boolean;
  dailyLimitMinutes: number;
  bedtimeHour: number; // 20 = 20:00
  xp: number;
  wordsmithLevel: number;
  petUnlocked: boolean;
  petName: string;
  bridgeBuilt: boolean;
  bridgeSlotsFilled: number[]; // indices 0..3
  craftedItems: string[];
  completedQuests: string[];
  achievements: string[];
  lanternsLitDates: string[]; // YYYY-MM-DD
  milestones: string[];
  inventory: Record<BlockType, number>;
  customBuildBlocks: PlacedVoxel[];
  customWords: LearningItem[];
  todayMinutesPlayed: number;
  lastPlayDate: string;
}

export interface FamilyGoal {
  id: string;
  titleHebrew: string;
  titleEnglish: string;
  targetMasteredWords: number;
  rewardTextHebrew: string;
  rewardTextEnglish: string;
}

export interface SessionSummary {
  sessionId: string;
  profileId: string;
  startedAt: number;
  endedAt: number;
  durationMinutes: number;
  dateKey: string;
}

export interface ErrorPatternDetection {
  patternId:
    | 'b_d_reversal'
    | 'dropped_digraph'
    | 'vowel_confusion'
    | 'first_letter_guessing'
    | 'word_to_sentence_gap';
  titleHebrew: string;
  titleEnglish: string;
  descriptionHebrew: string;
  descriptionEnglish: string;
  examples: string[];
  remediationSkill: SkillType;
  suggestedTags: string[];
  occurrenceCount: number;
}

export interface FamilyState {
  parentPin: string;
  parentEmail: string;
  reportLanguage: 'he' | 'en';
  reportTime: string;
  goal: FamilyGoal;
  activeProfileId: string | null;
  children: ChildProfile[];
  events: LearningEvent[];
  sessions: SessionSummary[];
}

export interface QuestStep {
  id: string;
  descriptionHebrew: string;
  descriptionEnglish: string;
  activityType: ActivityType;
  targetItemIds: string[];
}

export interface QuestDefinition {
  id: string;
  island: 'home' | 'farm';
  npcId: 'tiko' | 'granny' | 'mira' | 'quill';
  titleHebrew: string;
  titleEnglish: string;
  storyHebrew: string;
  storyEnglish: string;
  minLevel: number;
  steps: QuestStep[];
  rewardXp: number;
  rewardBlocks: Partial<Record<BlockType, number>>;
  unlocksPet?: boolean;
  unlocksBridge?: boolean;
}

export interface DialogueChoice {
  id: string;
  english: string;
  hebrewHint: string;
  itemId: string;
  nextNodeId: string | null;
  isPreferred?: boolean;
  responseEnglish: string;
  responseHebrew: string;
}

export interface DialogueNode {
  id: string;
  speakerName: string;
  speakerHebrew: string;
  promptEnglish: string;
  promptHebrew: string;
  choices: DialogueChoice[];
}

export interface CharacterConversation {
  id: string;
  npcId: 'granny' | 'mira' | 'quill' | 'tiko';
  titleEnglish: string;
  titleHebrew: string;
  minLevel: number;
  maxLevel: number;
  nodes: Record<string, DialogueNode>;
  startNodeId: string;
}

export interface StoryPage {
  pageNumber: number;
  text: string;
  hebrewSupport: string;
  targetWordIds: string[];
  sceneKey: string;
}

export interface StoryQuestion {
  id: string;
  questionEnglish: string;
  questionHebrew: string;
  options: string[];
  correctIndex: number;
  targetItemId: string;
}

export interface StoryDefinition {
  id: string;
  titleEnglish: string;
  titleHebrew: string;
  level: number;
  pages: StoryPage[];
  questions: StoryQuestion[];
}
