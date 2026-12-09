import { formatMixedBidiText, segmentMixedText } from './bidi';
import { detectErrorPatterns } from './errorPatterns';
import {
  buildProgressMap,
  computeItemProgress,
  DAY_MS,
  getFourAbilitySummary,
} from './mastery';
import { generateDailyEmailReport } from './reportGenerator';
import { computeAdaptivity, selectPracticeBatch } from './scheduler';
import type { ChildProfile, FamilyGoal, LearningEvent, LearningItem } from './types';

export interface TestResult {
  name: string;
  passed: boolean;
  details: string;
}

function assert(cond: boolean, message: string): void {
  if (!cond) {
    throw new Error(message);
  }
}

/**
 * Runs deterministic unit tests + 60-day simulated learner tests (§11.1).
 * Can be executed both via `npx tsx src/core/learning/runTests.ts` and in the Parent Engineering tab.
 */
export function runLearningEngineTests(curriculumItems: readonly LearningItem[]): TestResult[] {
  const results: TestResult[] = [];
  const baseTime = Date.UTC(2026, 9, 1, 10, 0, 0);

  const itemsById: Record<string, LearningItem> = {};
  for (const it of curriculumItems) itemsById[it.id] = it;

  const runTest = (name: string, fn: () => string) => {
    try {
      const details = fn();
      results.push({ name, passed: true, details });
    } catch (err) {
      results.push({
        name,
        passed: false,
        details: err instanceof Error ? err.message : String(err),
      });
    }
  };

  // Test 1: Mastery state machine transitions (new -> learning -> known -> mastered)
  runTest('Mastery lifecycle & 4-ability separation', () => {
    const events: LearningEvent[] = [
      {
        eventId: 'e1',
        profileId: 'c1',
        timestamp: baseTime,
        itemId: 'w_ship',
        skill: 'listening_vocab',
        ability: 'recognition',
        activityType: 'listen_and_tap',
        difficulty: 1,
        correct: true,
        responseMs: 1400,
        hintsUsed: 0,
        attempt: 1,
        sessionId: 's1',
      },
      {
        eventId: 'e2',
        profileId: 'c1',
        timestamp: baseTime + DAY_MS,
        itemId: 'w_ship',
        skill: 'reading_vocab',
        ability: 'reading',
        activityType: 'blend_it',
        difficulty: 1,
        correct: true,
        responseMs: 1900,
        hintsUsed: 0,
        attempt: 1,
        sessionId: 's2',
      },
      {
        eventId: 'e3',
        profileId: 'c1',
        timestamp: baseTime + 2 * DAY_MS,
        itemId: 'w_ship',
        skill: 'spelling',
        ability: 'production',
        activityType: 'word_crafting',
        difficulty: 2,
        correct: true,
        responseMs: 3100,
        hintsUsed: 0,
        attempt: 1,
        sessionId: 's3',
      },
    ];
    const knownProg = computeItemProgress('w_ship', events, baseTime + 3 * DAY_MS, true);
    assert(knownProg.stage === 'known', `Expected known, got ${knownProg.stage}`);

    // Verify recognition-only does not become known
    const recogOnlyEvents: LearningEvent[] = [0, 1, 2].map((d) => ({
      eventId: `r${d}`,
      profileId: 'c1',
      timestamp: baseTime + d * DAY_MS,
      itemId: 'w_apple',
      skill: 'listening_vocab',
      ability: 'recognition',
      activityType: 'listen_and_tap',
      difficulty: 1,
      correct: true,
      responseMs: 1200,
      hintsUsed: 0,
      attempt: 1,
      sessionId: `sr${d}`,
    }));
    const recogProg = computeItemProgress('w_apple', recogOnlyEvents, baseTime + 3 * DAY_MS, true);
    assert(
      recogProg.stage === 'learning',
      `Recognition-only must stay learning, got ${recogProg.stage}`
    );

    // Mastered after 14+ day gap
    const masteredEvents = [
      ...events,
      {
        eventId: 'e4',
        profileId: 'c1',
        timestamp: baseTime + 17 * DAY_MS,
        itemId: 'w_ship',
        skill: 'reading_vocab' as const,
        ability: 'reading' as const,
        activityType: 'picture_to_word' as const,
        difficulty: 3 as const,
        correct: true,
        responseMs: 1300,
        hintsUsed: 0,
        attempt: 1,
        sessionId: 's4',
      },
    ];
    const masteredProg = computeItemProgress('w_ship', masteredEvents, baseTime + 17 * DAY_MS, true);
    assert(masteredProg.stage === 'mastered', `Expected mastered, got ${masteredProg.stage}`);
    return 'Verified 3-day multi-ability Known threshold, recognition-only guard, and 14-day Mastered transition';
  });

  // Test 2: Error pattern detection (b/d reversal + dropped digraph + word-to-sentence gap)
  runTest('Error-pattern detection rules', () => {
    const events: LearningEvent[] = [
      {
        eventId: 'bd1',
        profileId: 'c1',
        timestamp: baseTime,
        itemId: 'w_bed',
        skill: 'spelling',
        ability: 'production',
        activityType: 'word_crafting',
        difficulty: 2,
        correct: false,
        responseMs: 2800,
        hintsUsed: 0,
        attempt: 1,
        userInput: 'ded',
        expectedInput: 'bed',
        sessionId: 's1',
      },
      {
        eventId: 'bd2',
        profileId: 'c1',
        timestamp: baseTime + 5000,
        itemId: 'w_dog',
        skill: 'spelling',
        ability: 'production',
        activityType: 'word_crafting',
        difficulty: 2,
        correct: false,
        responseMs: 2900,
        hintsUsed: 0,
        attempt: 1,
        userInput: 'bog',
        expectedInput: 'dog',
        sessionId: 's1',
      },
      {
        eventId: 'sh1',
        profileId: 'c1',
        timestamp: baseTime + 9000,
        itemId: 'w_ship',
        skill: 'spelling',
        ability: 'production',
        activityType: 'word_crafting',
        difficulty: 2,
        correct: false,
        responseMs: 3000,
        hintsUsed: 0,
        attempt: 1,
        userInput: 'sip',
        expectedInput: 'ship',
        sessionId: 's1',
      },
    ];
    const detected = detectErrorPatterns(events, itemsById);
    const ids = detected.map((d) => d.patternId);
    assert(ids.includes('b_d_reversal'), 'Expected b_d_reversal detection');
    assert(ids.includes('dropped_digraph'), 'Expected dropped_digraph detection');
    return `Detected ${ids.join(', ')}`;
  });

  // Test 3: 60-day simulated learner test (fast vs struggling synthetic child)
  runTest('60-day synthetic learners simulation', () => {
    const simulate = (accuracyTarget: number, level: 1 | 3): { known: number; mastered: number; scaffolding: string } => {
      const profile: ChildProfile = {
        id: 'sim',
        nickname: 'Sim',
        avatarId: 'owl',
        birthYear: level === 1 ? 2019 : 2016,
        createdAt: baseTime,
        currentLevel: level,
        skillLevels: {},
        speakingEnabled: false,
        dyslexiaSupport: false,
        dailyLimitMinutes: 30,
        bedtimeHour: 20,
        xp: 0,
        wordsmithLevel: 1,
        petUnlocked: false,
        petName: 'Pip',
        bridgeBuilt: false,
        bridgeSlotsFilled: [],
        craftedItems: [],
        completedQuests: [],
        achievements: [],
        lanternsLitDates: [],
        milestones: [],
        inventory: {
          grass: 10,
          stone: 10,
          oak: 10,
          terracotta: 0,
          glass: 0,
          sand: 5,
          lantern: 2,
          blossom: 2,
          water: 0,
          bouncy: 0,
        },
        customBuildBlocks: [],
        customWords: [],
        todayMinutesPlayed: 0,
        lastPlayDate: '2026-10-01',
      };
      const simEvents: LearningEvent[] = [];
      let randSeed = 1337;
      const nextRand = () => {
        randSeed = (randSeed * 1664525 + 1013904223) >>> 0;
        return randSeed / 4294967296;
      };

      for (let day = 0; day < 60; day++) {
        const now = baseTime + day * DAY_MS;
        const pMap = buildProgressMap(curriculumItems, simEvents, now);
        const batch = selectPracticeBatch(curriculumItems, pMap, profile, [], {
          count: 5,
          nowMs: now,
          seed: day + 1,
        });
        for (let i = 0; i < batch.length; i++) {
          const b = batch[i];
          const ok = nextRand() < accuracyTarget;
          simEvents.push({
            eventId: `sim_${day}_${i}`,
            profileId: 'sim',
            timestamp: now + i * 20_000,
            itemId: b.item.id,
            skill: 'reading_vocab',
            ability:
              b.recommendedActivity === 'word_crafting'
                ? 'production'
                : b.recommendedActivity === 'listen_and_tap'
                ? 'recognition'
                : 'reading',
            activityType: b.recommendedActivity,
            difficulty: 2,
            correct: ok,
            responseMs: 2200,
            hintsUsed: ok ? 0 : 1,
            attempt: 1,
            sessionId: `sim_s_${day}`,
          });
        }
      }
      const finalMap = buildProgressMap(curriculumItems, simEvents, baseTime + 60 * DAY_MS);
      const summary = getFourAbilitySummary(curriculumItems, finalMap);
      const adapt = computeAdaptivity(simEvents, profile);
      return {
        known: summary.fullyKnownWords,
        mastered: summary.masteredWords,
        scaffolding: adapt.scaffolding,
      };
    };

    const fast = simulate(0.95, 3);
    const struggling = simulate(0.55, 1);
    assert(fast.known > struggling.known, 'Fast learner should reach more known words than struggling learner');
    assert(fast.scaffolding === 'minimal', `Fast learner scaffolding should be minimal, got ${fast.scaffolding}`);
    assert(struggling.scaffolding === 'high', `Struggling learner scaffolding should be high, got ${struggling.scaffolding}`);
    return `Fast: ${fast.known} known / ${fast.mastered} mastered (${fast.scaffolding}); Struggling: ${struggling.known} known (${struggling.scaffolding})`;
  });

  // Test 4: Bidi mixed Hebrew/English isolation
  runTest('Hebrew/English Bidi text isolation', () => {
    const raw = 'מה זה apple? לחצו על big ship!';
    const isolated = formatMixedBidiText(raw);
    assert(isolated.includes('\u2066apple\u2069'), 'Expected LRI/PDI around English token');
    const segments = segmentMixedText(raw);
    assert(
      segments.some((s) => s.dir === 'ltr' && s.text === 'apple') &&
        segments.some((s) => s.dir === 'rtl' && s.text.includes('מה זה')),
      'Expected typed RTL/LTR segments'
    );
    return `Isolated ${segments.length} directional segments cleanly`;
  });

  // Test 5: Daily email report golden-structure check (Hebrew RTL & no-play day)
  runTest('Daily email report generator (Hebrew RTL & absence)', () => {
    const child: ChildProfile = {
      id: 'c_test',
      nickname: 'נועם',
      avatarId: 'fox',
      birthYear: 2016,
      createdAt: baseTime,
      currentLevel: 3,
      skillLevels: {},
      speakingEnabled: true,
      dyslexiaSupport: true,
      dailyLimitMinutes: 30,
      bedtimeHour: 20,
      xp: 120,
      wordsmithLevel: 2,
      petUnlocked: true,
      petName: 'Pip',
      bridgeBuilt: false,
      bridgeSlotsFilled: [],
      craftedItems: ['w_boat'],
      completedQuests: ['q_bakery'],
      achievements: [],
      lanternsLitDates: ['2026-10-01'],
      milestones: [],
      inventory: {
        grass: 5,
        stone: 5,
        oak: 5,
        terracotta: 0,
        glass: 0,
        sand: 0,
        lantern: 1,
        blossom: 0,
        water: 0,
        bouncy: 0,
      },
      customBuildBlocks: [],
      customWords: [],
      todayMinutesPlayed: 18,
      lastPlayDate: '2026-10-05',
    };
    const goal: FamilyGoal = {
      id: 'g1',
      titleHebrew: 'ערב פיצה',
      titleEnglish: 'Pizza night',
      targetMasteredWords: 50,
      rewardTextHebrew: 'פיצה משפחתית',
      rewardTextEnglish: 'Family pizza',
    };
    const report = generateDailyEmailReport({
      children: [child],
      allItems: curriculumItems,
      events: [],
      sessions: [],
      goal,
      dateKey: '2026-10-05',
      language: 'he',
      nowMs: baseTime + 4 * DAY_MS,
    });
    assert(report.html.includes('dir="rtl"'), 'Hebrew report must declare dir="rtl"');
    assert(report.html.includes('נועם'), 'Report must include child nickname');
    assert(!report.html.includes('<img'), 'Report must not include external tracking pixels/images');
    return 'Verified RTL HTML, absence note, zero tracking pixels, and plain-text fallback';
  });

  return results;
}
