import type {
  ActivityType,
  ChildProfile,
  ErrorPatternDetection,
  ItemProgress,
  LearningEvent,
  LearningItem,
  ScaffoldingLevel,
} from './types';

export interface AdaptivityState {
  recentAccuracy: number;
  scaffolding: ScaffoldingLevel;
  difficulty: 1 | 2 | 3;
  newItemsAllowance: number;
  reason: string;
}

/**
 * Computes target-80% adaptivity (§5.5) from recent events without penalizing slow response times.
 */
export function computeAdaptivity(
  events: readonly LearningEvent[],
  profile: Pick<ChildProfile, 'currentLevel' | 'birthYear'>
): AdaptivityState {
  const recent = events.slice(-20);
  if (recent.length < 5) {
    return {
      recentAccuracy: recent.length > 0 ? recent.filter((e) => e.correct).length / recent.length : 0.8,
      scaffolding: profile.currentLevel <= 2 ? 'high' : 'medium',
      difficulty: 1,
      newItemsAllowance: profile.birthYear >= 2019 ? 4 : 6,
      reason: 'Early calibration phase',
    };
  }

  const correctCount = recent.filter((e) => e.correct).length;
  const accuracy = correctCount / recent.length;

  if (accuracy > 0.9 && recent.length >= 12) {
    return {
      recentAccuracy: accuracy,
      scaffolding: 'minimal',
      difficulty: 3,
      newItemsAllowance: 8,
      reason: 'Above 90% accuracy — advancing challenge and reducing scaffolding',
    };
  }

  if (accuracy < 0.65) {
    return {
      recentAccuracy: accuracy,
      scaffolding: 'high',
      difficulty: 1,
      newItemsAllowance: 3,
      reason: 'Below 65% accuracy — adding Hebrew/audio scaffolding and focusing on review',
    };
  }

  return {
    recentAccuracy: accuracy,
    scaffolding: profile.currentLevel <= 2 ? 'high' : 'medium',
    difficulty: 2,
    newItemsAllowance: profile.birthYear >= 2019 ? 4 : 6,
    reason: 'In optimal ~80% learning zone',
  };
}

export interface ScheduledPracticeItem {
  item: LearningItem;
  reason: 'due_review' | 'remediate_ability' | 'remediate_pattern' | 'new_item';
  recommendedActivity: ActivityType;
  distractors: LearningItem[];
}

function deterministicScoreSort(a: string, b: string, seed: number): number {
  let ha = seed;
  for (let i = 0; i < a.length; i++) ha = (ha * 31 + a.charCodeAt(i)) >>> 0;
  let hb = seed;
  for (let i = 0; i < b.length; i++) hb = (hb * 31 + b.charCodeAt(i)) >>> 0;
  return ha - hb;
}

/**
 * Selects the next deterministic practice items & smart distractors (§5.5, §5.6, §5.10, §5.11).
 */
export function selectPracticeBatch(
  allItems: readonly LearningItem[],
  progressMap: Record<string, ItemProgress>,
  profile: Pick<ChildProfile, 'currentLevel' | 'customWords'>,
  errorPatterns: readonly ErrorPatternDetection[],
  options: {
    count: number;
    nowMs: number;
    preferredActivity?: ActivityType;
    topicFilter?: string;
    seed?: number;
  }
): ScheduledPracticeItem[] {
  const { count, nowMs, preferredActivity, topicFilter, seed = 42 } = options;
  const combinedItems = [...allItems, ...(profile.customWords || [])];
  const itemsById: Record<string, LearningItem> = {};
  for (const it of combinedItems) itemsById[it.id] = it;

  const eligible = combinedItems.filter(
    (it) =>
      it.level <= profile.currentLevel + 1 &&
      (!topicFilter || it.topic === topicFilter)
  );

  const selected: ScheduledPracticeItem[] = [];
  const usedIds = new Set<string>();

  const pickDistractors = (target: LearningItem, distCount: number): LearningItem[] => {
    const out: LearningItem[] = [];
    const usedIcons = new Set<string>([target.iconKey]);

    // Include confusable pairs once the item has been introduced (provided visuals stay distinct)
    const p = progressMap[target.id];
    if (p && p.totalAttempts >= 1) {
      for (const cid of target.confusables) {
        const cItem = itemsById[cid];
        if (
          cItem &&
          cItem.id !== target.id &&
          !usedIcons.has(cItem.iconKey) &&
          out.length < distCount
        ) {
          out.push(cItem);
          usedIcons.add(cItem.iconKey);
        }
      }
    }
    const pool = combinedItems
      .filter(
        (it) =>
          it.id !== target.id &&
          !out.some((o) => o.id === it.id) &&
          !usedIcons.has(it.iconKey) &&
          Math.abs(it.level - target.level) <= 1
      )
      .sort((a, b) => deterministicScoreSort(a.id, b.id, seed + target.english.length));

    for (const candidate of pool) {
      if (out.length >= distCount) break;
      if (usedIcons.has(candidate.iconKey)) continue;
      out.push(candidate);
      usedIcons.add(candidate.iconKey);
    }

    // Fallback across all levels if needed to reach distCount distinct pictures
    if (out.length < distCount) {
      for (const candidate of combinedItems) {
        if (out.length >= distCount) break;
        if (
          candidate.id !== target.id &&
          !out.some((o) => o.id === candidate.id) &&
          !usedIcons.has(candidate.iconKey)
        ) {
          out.push(candidate);
          usedIcons.add(candidate.iconKey);
        }
      }
    }
    return out;
  };

  const chooseCrossContextActivity = (item: LearningItem): ActivityType => {
    if (preferredActivity) return preferredActivity;
    const p = progressMap[item.id];
    if (!p || p.totalAttempts === 0) return 'listen_and_tap';

    // Skill-specific remediation (§5.10): strong recognition but weak production -> spelling
    if (
      p.abilities.recognition.correct >= 2 &&
      p.abilities.production.correct === 0 &&
      item.english.length >= 2 &&
      item.english.length <= 7
    ) {
      return 'word_crafting';
    }

    // Cross-context variety (§5.11): prefer an activity not yet used
    const candidateActivities: ActivityType[] = ['listen_and_tap', 'blend_it', 'picture_to_word', 'word_crafting'];
    for (const act of candidateActivities) {
      if (!p.activityTypesUsed.includes(act)) {
        if (act === 'blend_it' && item.phonemes.length < 2) continue;
        return act;
      }
    }
    return 'picture_to_word';
  };

  // 1. Due spaced-repetition items
  const dueItems = eligible
    .filter((it) => {
      const p = progressMap[it.id];
      return p && p.stage !== 'new' && p.nextReviewAt <= nowMs;
    })
    .sort((a, b) => (progressMap[a.id]?.nextReviewAt ?? 0) - (progressMap[b.id]?.nextReviewAt ?? 0));

  for (const item of dueItems) {
    if (selected.length >= count) break;
    usedIds.add(item.id);
    const p = progressMap[item.id];
    const reason =
      p && p.abilities.recognition.correct >= 2 && p.abilities.production.correct === 0
        ? 'remediate_ability'
        : 'due_review';
    selected.push({
      item,
      reason,
      recommendedActivity: chooseCrossContextActivity(item),
      distractors: pickDistractors(item, 3),
    });
  }

  // 2. Remediate active error patterns (§5.9)
  if (selected.length < count && errorPatterns.length > 0) {
    const tagSet = new Set(errorPatterns.flatMap((ep) => ep.suggestedTags));
    const patternMatches = eligible.filter(
      (it) => !usedIds.has(it.id) && it.phonics.some((t) => tagSet.has(t))
    );
    for (const item of patternMatches) {
      if (selected.length >= count) break;
      usedIds.add(item.id);
      selected.push({
        item,
        reason: 'remediate_pattern',
        recommendedActivity: chooseCrossContextActivity(item),
        distractors: pickDistractors(item, 3),
      });
    }
  }

  // 3. New items at or below child level (custom words prioritized first)
  const newItems = eligible
    .filter((it) => {
      if (usedIds.has(it.id)) return false;
      const p = progressMap[it.id];
      return !p || p.stage === 'new';
    })
    .sort((a, b) => {
      if (a.topic === 'custom' && b.topic !== 'custom') return -1;
      if (b.topic === 'custom' && a.topic !== 'custom') return 1;
      if (a.level !== b.level) return a.level - b.level;
      return deterministicScoreSort(a.id, b.id, seed);
    });

  for (const item of newItems) {
    if (selected.length >= count) break;
    usedIds.add(item.id);
    selected.push({
      item,
      reason: 'new_item',
      recommendedActivity: preferredActivity || 'listen_and_tap',
      distractors: pickDistractors(item, 3),
    });
  }

  // 4. Fallback fill from eligible items
  if (selected.length < count) {
    for (const item of eligible) {
      if (selected.length >= count) break;
      if (usedIds.has(item.id)) continue;
      usedIds.add(item.id);
      selected.push({
        item,
        reason: 'due_review',
        recommendedActivity: chooseCrossContextActivity(item),
        distractors: pickDistractors(item, 3),
      });
    }
  }

  return selected;
}
