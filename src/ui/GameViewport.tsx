import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Hammer,
  Lock,
  Mic,
  Sparkles,
  Undo2,
  Users,
  Volume2,
  Wand2,
} from 'lucide-react';
import { CHARACTER_CONVERSATIONS } from '../content/dialogues';
import { QUESTS } from '../content/quests';
import { STORIES } from '../content/stories';
import { CURRICULUM_ITEMS } from '../content/words';
import { detectErrorPatterns } from '../core/learning/errorPatterns';
import { buildProgressMap, getFourAbilitySummary } from '../core/learning/mastery';
import { computeAdaptivity, selectPracticeBatch } from '../core/learning/scheduler';
import type {
  BlockType,
  CharacterConversation,
  ChildProfile,
  FamilyGoal,
  LearningEvent,
  LearningItem,
  PlacedVoxel,
} from '../core/learning/types';
import { BLOCK_PALETTE } from '../game/world/textures';
import { VoxelWorldEngine, type WorldInteractionTarget } from '../game/world/VoxelWorldEngine';
import { soundService } from '../services/audio';
import {
  BridgeBuildModal,
  ConversationModal,
  StoryReaderModal,
} from './activities/ConversationAndStoryModal';
import { CorePracticeModal } from './activities/CorePracticeModal';
import { WordexModal } from './activities/WordexModal';
import { MixedText } from './components/MixedText';

interface GameViewportProps {
  profile: ChildProfile;
  allEvents: LearningEvent[];
  goal: FamilyGoal;
  sessionId: string;
  onUpdateProfile: (updater: (prev: ChildProfile) => ChildProfile) => void;
  onRecordEvent: (ev: Omit<LearningEvent, 'eventId' | 'profileId' | 'timestamp'>) => void;
  onSwitchProfile: () => void;
  onOpenParentArea: () => void;
}

type ActiveModal =
  | {
      kind: 'practice';
      mode: 'listen_and_tap' | 'blend_it' | 'word_crafting' | 'mumbler' | 'say_it';
      item: LearningItem;
      distractors: LearningItem[];
      worldBlockKey?: string;
      mumblerId?: string;
    }
  | { kind: 'conversation'; conv: CharacterConversation }
  | { kind: 'story' }
  | { kind: 'bridge' }
  | { kind: 'wordex' }
  | { kind: 'chest' };

export const GameViewport: React.FC<GameViewportProps> = ({
  profile,
  allEvents,
  goal,
  sessionId,
  onUpdateProfile,
  onRecordEvent,
  onSwitchProfile,
  onOpenParentArea,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<VoxelWorldEngine | null>(null);

  const [contextLost, setContextLost] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [buildMode, setBuildMode] = useState(false);
  const [activeBlock, setActiveBlock] = useState<BlockType>('oak');
  const [cameraMode, setCameraMode] = useState<'third' | 'first'>('third');
  const [activeModal, setActiveModal] = useState<ActiveModal | null>(null);
  const [tikoBanner, setTikoBanner] = useState<string>(() => {
    if (profile.currentLevel <= 2) {
      return `שלום ${profile.nickname}! בואו נמצא apple ונעזור לסבתא ברמבל! לחצו על קובייה אפורה זוהרת או על כפתורי הלמידה למטה.`;
    }
    if (profile.currentLevel <= 4) {
      return `Hey ${profile.nickname}! Let's explore Sunrise Village and restore Word Light! Tap Granny, Captain Mira, or the glowing blocks.`;
    }
    return `Welcome back ${profile.nickname}! Ready to craft words and rebuild the bridge to Farm Island?`;
  });
  const [celebrationBanner, setCelebrationBanner] = useState<string | null>(null);

  // Soft daily session timer
  const [sessionSeconds, setSessionSeconds] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => {
      setSessionSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const totalMinutesToday = profile.todayMinutesPlayed + Math.floor(sessionSeconds / 60);
  const minutesRemaining = Math.max(0, profile.dailyLimitMinutes - totalMinutesToday);
  const isWindDown = minutesRemaining <= 5 && minutesRemaining > 0;
  const isLimitReached = minutesRemaining === 0;

  const combinedItems = useMemo(
    () => [...CURRICULUM_ITEMS, ...(profile.customWords || [])],
    [profile.customWords]
  );

  const itemsById = useMemo(() => {
    const map: Record<string, LearningItem> = {};
    for (const it of combinedItems) map[it.id] = it;
    return map;
  }, [combinedItems]);

  const childEvents = useMemo(
    () => allEvents.filter((e) => e.profileId === profile.id),
    [allEvents, profile.id]
  );

  const progressMap = useMemo(
    () => buildProgressMap(combinedItems, childEvents),
    [combinedItems, childEvents]
  );

  const abilitySummary = useMemo(
    () => getFourAbilitySummary(combinedItems, progressMap),
    [combinedItems, progressMap]
  );

  const errorPatterns = useMemo(
    () => detectErrorPatterns(childEvents, itemsById),
    [childEvents, itemsById]
  );

  const adaptivity = useMemo(
    () => computeAdaptivity(childEvents, profile),
    [childEvents, profile]
  );

  // Restoration percentage drives world colour (grey Hush -> vivid Sunrise)
  const restorationRatio = useMemo(() => {
    const started = Object.values(progressMap).filter((p) => p.totalCorrect > 0).length;
    return Math.min(1, 0.12 + started / 14);
  }, [progressMap]);

  const activeQuest = useMemo(() => {
    return (
      QUESTS.find((q) => !profile.completedQuests.includes(q.id)) || QUESTS[QUESTS.length - 1]
    );
  }, [profile.completedQuests]);

  // Ref for stable interaction handler inside Three.js
  const handleWorldInteractRef = useRef<(target: WorldInteractionTarget) => void>(() => {});
  const handlePlaceVoxelRef = useRef<(v: PlacedVoxel) => void>(() => {});
  const handleRemoveVoxelRef = useRef<(x: number, y: number, z: number) => void>(() => {});

  const launchPractice = (
    mode: 'listen_and_tap' | 'blend_it' | 'word_crafting' | 'mumbler' | 'say_it',
    forcedItemId?: string,
    extra?: { worldBlockKey?: string; mumblerId?: string }
  ) => {
    const forced = forcedItemId ? itemsById[forcedItemId] : undefined;
    const batch = selectPracticeBatch(
      combinedItems,
      progressMap,
      profile,
      errorPatterns,
      {
        count: 3,
        nowMs: Date.now(),
        preferredActivity: mode === 'mumbler' ? 'word_crafting' : mode,
        seed: childEvents.length + 7,
      }
    );
    const chosen = forced || batch[0]?.item || combinedItems[0];
    const distractors =
      batch.find((b) => b.item.id === chosen.id)?.distractors ||
      combinedItems.filter((it) => it.id !== chosen.id).slice(0, 3);

    setActiveModal({
      kind: 'practice',
      mode,
      item: chosen,
      distractors,
      worldBlockKey: extra?.worldBlockKey,
      mumblerId: extra?.mumblerId,
    });
  };

  handleWorldInteractRef.current = (target) => {
    if (target.kind === 'npc') {
      if (target.npcId === 'granny') {
        setActiveModal({ kind: 'conversation', conv: CHARACTER_CONVERSATIONS[0] });
      } else if (target.npcId === 'mira') {
        setActiveModal({ kind: 'conversation', conv: CHARACTER_CONVERSATIONS[1] });
      } else if (target.npcId === 'quill') {
        setActiveModal({ kind: 'story' });
      } else if (target.npcId === 'tiko') {
        const msg =
          profile.currentLevel <= 2
            ? 'טיקו: לחצו על קובייה אפורה כדי לחצוב מילים, או על שולחן היצירה כדי לבנות!'
            : "Tiko: Let's light up more words and build Captain Mira's bridge!";
        setTikoBanner(msg);
        soundService.speakHebrew(msg);
      }
    } else if (target.kind === 'hush_block') {
      launchPractice('listen_and_tap', undefined, { worldBlockKey: target.blockKey });
    } else if (target.kind === 'mumbler') {
      launchPractice('mumbler', target.wordId, { mumblerId: target.mumblerId });
    } else if (target.kind === 'workbench') {
      launchPractice('word_crafting', 'w_boat');
    } else if (target.kind === 'bridge_slot') {
      setActiveModal({ kind: 'bridge' });
    } else if (target.kind === 'chest') {
      setActiveModal({ kind: 'chest' });
    } else if (target.kind === 'sign') {
      soundService.speakEnglish(target.label);
      setTikoBanner(`השלט אומר: ${target.label}!`);
    }
  };

  handlePlaceVoxelRef.current = (voxel) => {
    if ((profile.inventory[voxel.type] || 0) <= 0) {
      setTikoBanner('נגמרו הקוביות מסוג זה! פתרו מילה או צרו חפץ כדי לקבל עוד קוביות.');
      return;
    }
    soundService.playPlaceBlock();
    onUpdateProfile((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        [voxel.type]: Math.max(0, (prev.inventory[voxel.type] || 0) - 1),
      },
      customBuildBlocks: [
        ...prev.customBuildBlocks.filter(
          (b) => !(b.x === voxel.x && b.y === voxel.y && b.z === voxel.z)
        ),
        voxel,
      ],
    }));
  };

  handleRemoveVoxelRef.current = (x, y, z) => {
    onUpdateProfile((prev) => {
      const target = prev.customBuildBlocks.find((b) => b.x === x && b.y === y && b.z === z);
      if (!target) return prev;
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          [target.type]: (prev.inventory[target.type] || 0) + 1,
        },
        customBuildBlocks: prev.customBuildBlocks.filter(
          (b) => !(b.x === x && b.y === y && b.z === z)
        ),
      };
    });
  };

  // Mount WebGL Three.js engine once
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const engine = new VoxelWorldEngine(el, {
      onInteract: (t) => handleWorldInteractRef.current(t),
      onPlaceVoxel: (v) => handlePlaceVoxelRef.current(v),
      onRemoveVoxel: (x, y, z) => handleRemoveVoxelRef.current(x, y, z),
      onWaterRescue: () => {
        setTikoBanner('המים החזירו אתכם בעדינות אל החוף! הנה ממשיכים.');
      },
      onContextLostChange: (lost) => setContextLost(lost),
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Sync profile world state into Three.js without tearing down WebGL
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setRestorationRatio(restorationRatio);
    engine.syncBridgeSlots(profile.bridgeSlotsFilled);
    engine.syncCustomBlocks(profile.customBuildBlocks);
    engine.setPetUnlocked(profile.petUnlocked);
  }, [restorationRatio, profile.bridgeSlotsFilled, profile.customBuildBlocks, profile.petUnlocked]);

  useEffect(() => {
    engineRef.current?.setBuildMode(buildMode, activeBlock);
  }, [buildMode, activeBlock]);

  useEffect(() => {
    engineRef.current?.setCameraMode(cameraMode);
  }, [cameraMode]);

  const showCelebration = (text: string) => {
    soundService.playLevelUp();
    engineRef.current?.triggerCelebration();
    setCelebrationBanner(text);
    window.setTimeout(() => setCelebrationBanner(null), 3500);
  };

  const handlePracticeComplete = (
    modal: Extract<ActiveModal, { kind: 'practice' }>,
    success: boolean
  ) => {
    if (!success) {
      setActiveModal(null);
      return;
    }

    if (modal.worldBlockKey) {
      engineRef.current?.hideHushBlock(modal.worldBlockKey);
    }
    if (modal.mumblerId) {
      engineRef.current?.popMumbler(modal.mumblerId);
    }

    onUpdateProfile((prev) => {
      const nextXp = prev.xp + 25;
      const nextLevel = Math.floor(nextXp / 100) + 1;
      const rewardBlock = modal.item.craftable?.rewardBlock || 'oak';
      const crafted =
        modal.mode === 'word_crafting' && !prev.craftedItems.includes(modal.item.id)
          ? [...prev.craftedItems, modal.item.id]
          : prev.craftedItems;

      const achievements = new Set(prev.achievements);
      achievements.add('ach_first_word');
      if (modal.mode === 'word_crafting') achievements.add('ach_first_craft');

      // Unlock Pip the Fox-Kit & complete Bakery quest after 2 food/word successes
      let petUnlocked = prev.petUnlocked;
      const completedQuests = [...prev.completedQuests];
      const milestones = [...prev.milestones];
      if (!completedQuests.includes('q_sunrise_bakery') && nextXp >= 50) {
        completedQuests.push('q_sunrise_bakery');
        petUnlocked = true;
        achievements.add('ach_pet_pip');
        milestones.push('אימצתם את פיפ השועלון והחזרתם צבע למאפייה!');
        showCelebration(`מזל טוב! אימצתם את ${prev.petName} השועלון וקיבלתם קוביות חדשות!`);
      } else if (nextLevel > prev.wordsmithLevel) {
        showCelebration(`עליתם לרמת חרש מילים ${nextLevel}!`);
      }

      return {
        ...prev,
        xp: nextXp,
        wordsmithLevel: nextLevel,
        petUnlocked,
        craftedItems: crafted,
        completedQuests,
        achievements: Array.from(achievements),
        milestones,
        inventory: {
          ...prev.inventory,
          [rewardBlock]: (prev.inventory[rewardBlock] || 0) + 3,
          stone: (prev.inventory.stone || 0) + 1,
        },
      };
    });

    setTikoBanner(`אור המילים גדל! קיבלתם +25 XP וקוביות חדשות לבנייה (${modal.item.english}).`);
    setActiveModal(null);
  };

  const handleBridgeSlotFilled = (slotIndex: number) => {
    onUpdateProfile((prev) => {
      if (prev.bridgeSlotsFilled.includes(slotIndex)) return prev;
      const nextSlots = [...prev.bridgeSlotsFilled, slotIndex];
      const complete = nextSlots.length >= 4;
      const achievements = new Set(prev.achievements);
      const completedQuests = [...prev.completedQuests];
      if (complete) {
        achievements.add('ach_bridge_builder');
        if (!completedQuests.includes('q_mira_bridge')) {
          completedQuests.push('q_mira_bridge');
        }
        showCelebration('הגשר לאי החווה נבנה בהצלחה! חצו את הגשר אל פרופסור קוויל!');
      }
      return {
        ...prev,
        bridgeSlotsFilled: nextSlots,
        bridgeBuilt: complete,
        xp: prev.xp + (complete ? 80 : 20),
        completedQuests,
        achievements: Array.from(achievements),
      };
    });
  };

  // Virtual touch joystick drag handler
  const handlePadMove = (dx: number, dy: number) => {
    engineRef.current?.setJoystickVector(dx, dy);
  };

  if (isLimitReached) {
    return (
      <div className="min-h-screen w-full bg-slate-900 text-white flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-slate-800 border border-slate-700 rounded-3xl p-8 text-center space-y-5">
          <Sparkles className="w-12 h-12 text-amber-400 mx-auto" />
          <h2 className="font-display text-2xl font-bold">היום באי הסתיים בשלווה</h2>
          <p className="text-slate-300 text-sm">
            טיקו הולך לישון אחרי {profile.dailyLimitMinutes} דקות נהדרות של הרפתקה! ההתקדמות והמילים שלכם שמורות למועד הבא.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={onSwitchProfile}
              className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 font-bold text-sm"
            >
              החלפת פרופיל
            </button>
            <button
              onClick={onOpenParentArea}
              className="px-5 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 font-semibold text-sm"
            >
              אזור הורים
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-sky-200 select-none">
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="w-full h-full" />

      {contextLost && (
        <div className="absolute inset-0 z-40 bg-slate-900/90 text-white flex items-center justify-center p-6">
          <div className="text-center space-y-2">
            <h3 className="font-display text-xl font-bold">משחזר תצוגה תלת-ממדית...</h3>
            <p className="text-sm text-slate-300">העולם ייטען מחדש בעוד רגע.</p>
          </div>
        </div>
      )}

      {/* Minimal Top HUD Bar (no backdrop-blur over WebGL) */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3 bg-slate-900/90 text-white px-4 py-2.5 rounded-2xl border border-slate-700/80 shadow-md">
          <div>
            <div className="font-display font-bold text-base leading-tight">
              {profile.nickname} · רמה {profile.wordsmithLevel}
            </div>
            <div className="text-xs text-sky-300 tabular-nums mt-0.5">
              {profile.xp} XP · שיקום האי {Math.round(restorationRatio * 100)}%
            </div>
          </div>
          <div className="h-7 w-px bg-slate-700 mx-1" />
          <div className="text-xs text-amber-200 max-w-[210px] truncate">
            משימה: {activeQuest.titleHebrew}
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {isWindDown && (
            <div className="bg-amber-500 text-slate-950 px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm tabular-nums">
              נשארו {minutesRemaining} דק׳ — זמן מצוין לסיים את המשימה
            </div>
          )}
          <button
            onClick={onSwitchProfile}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white text-xs font-semibold border border-slate-700"
          >
            <Users className="w-4 h-4" />
            <span>דמות</span>
          </button>
          <button
            onClick={onOpenParentArea}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white text-xs font-semibold border border-slate-700"
          >
            <Lock className="w-4 h-4" />
            <span>הורים</span>
          </button>
        </div>
      </div>

      {/* Tiko Companion Bubble (top-center subtle) */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 max-w-xl w-[92vw] pointer-events-none">
        <div className="pointer-events-auto bg-white/95 border border-slate-200 rounded-2xl px-4 py-2.5 shadow-md flex items-center justify-between gap-3">
          <div className="text-xs md:text-sm font-medium text-slate-800">
            <MixedText text={tikoBanner} dyslexiaSupport={profile.dyslexiaSupport} />
          </div>
          <button
            onClick={() => soundService.speakHebrew(tikoBanner)}
            aria-label="השמע הנחיה"
            className="w-9 h-9 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 flex items-center justify-center shrink-0"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Big Celebration Banner */}
      {celebrationBanner && (
        <div className="absolute top-36 left-1/2 -translate-x-1/2 z-30 bg-emerald-600 text-white px-6 py-4 rounded-2xl shadow-xl border-2 border-emerald-300 font-display text-lg font-bold animate-pop">
          {celebrationBanner}
        </div>
      )}

      {/* Touch D-Pad (Left) & Jump (Right) for tablet ergonomics */}
      <div className="absolute bottom-24 left-5 z-20 flex flex-col items-center gap-1 md:opacity-80 hover:opacity-100">
        <button
          onPointerDown={() => handlePadMove(0, -1)}
          onPointerUp={() => handlePadMove(0, 0)}
          onPointerLeave={() => handlePadMove(0, 0)}
          className="w-11 h-11 rounded-xl bg-slate-900/85 text-white font-bold border border-slate-700"
          aria-label="קדימה"
        >
          ▲
        </button>
        <div className="flex gap-1">
          <button
            onPointerDown={() => handlePadMove(-1, 0)}
            onPointerUp={() => handlePadMove(0, 0)}
            onPointerLeave={() => handlePadMove(0, 0)}
            className="w-11 h-11 rounded-xl bg-slate-900/85 text-white font-bold border border-slate-700"
            aria-label="שמאלה"
          >
            ◀
          </button>
          <button
            onPointerDown={() => handlePadMove(0, 1)}
            onPointerUp={() => handlePadMove(0, 0)}
            onPointerLeave={() => handlePadMove(0, 0)}
            className="w-11 h-11 rounded-xl bg-slate-900/85 text-white font-bold border border-slate-700"
            aria-label="אחורה"
          >
            ▼
          </button>
          <button
            onPointerDown={() => handlePadMove(1, 0)}
            onPointerUp={() => handlePadMove(0, 0)}
            onPointerLeave={() => handlePadMove(0, 0)}
            className="w-11 h-11 rounded-xl bg-slate-900/85 text-white font-bold border border-slate-700"
            aria-label="ימינה"
          >
            ▶
          </button>
        </div>
      </div>

      <div className="absolute bottom-28 right-5 z-20">
        <button
          onClick={() => engineRef.current?.triggerJump()}
          className="w-16 h-16 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-display font-extrabold text-sm shadow-lg border-2 border-amber-200 active:scale-95"
        >
          קפיצה
        </button>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 max-w-[94vw] flex flex-col items-center">
        <button
          onClick={() => setDockCollapsed((c) => !c)}
          className="mb-1.5 px-3 py-1 rounded-t-xl bg-slate-900/90 text-slate-200 text-xs font-semibold border border-b-0 border-slate-700 flex items-center gap-1"
        >
          {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{dockCollapsed ? 'הצג כלים' : 'הסתר כלים'}</span>
        </button>

        {!dockCollapsed && (
          <div className="bg-slate-900/95 border border-slate-700 rounded-2xl p-2.5 shadow-xl flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => launchPractice('listen_and_tap')}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs md:text-sm whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>כריית מילים</span>
            </button>

            <button
              onClick={() => launchPractice('blend_it')}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs md:text-sm whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>שילוב צלילים</span>
            </button>

            <button
              onClick={() => launchPractice('word_crafting')}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs md:text-sm whitespace-nowrap"
            >
              <Wand2 className="w-4 h-4" />
              <span>יצירת מילים</span>
            </button>

            <button
              onClick={() => setActiveModal({ kind: 'bridge' })}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs md:text-sm whitespace-nowrap"
            >
              <Compass className="w-4 h-4" />
              <span>גשר ({profile.bridgeSlotsFilled.length}/4)</span>
            </button>

            {profile.speakingEnabled && (
              <button
                onClick={() => launchPractice('say_it')}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs md:text-sm whitespace-nowrap"
              >
                <Mic className="w-4 h-4" />
                <span>אמרו בקול</span>
              </button>
            )}

            <button
              onClick={() => setBuildMode((b) => !b)}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-bold text-xs md:text-sm whitespace-nowrap border ${
                buildMode
                  ? 'bg-amber-300 text-slate-950 border-amber-100'
                  : 'bg-slate-800 text-slate-200 border-slate-600 hover:bg-slate-700'
              }`}
            >
              <Hammer className="w-4 h-4" />
              <span>{buildMode ? 'מצב בנייה: פעיל' : 'בנייה חופשית'}</span>
            </button>

            <button
              onClick={() => setCameraMode((m) => (m === 'third' ? 'first' : 'third'))}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-600 whitespace-nowrap"
            >
              <Eye className="w-4 h-4" />
              <span>{cameraMode === 'third' ? 'מבט על' : 'גוף ראשון'}</span>
            </button>

            <button
              onClick={() => setActiveModal({ kind: 'wordex' })}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-200 text-xs md:text-sm font-bold border border-slate-600 whitespace-nowrap"
            >
              <span>Wordex ({abilitySummary.fullyKnownWords})</span>
            </button>
          </div>
        )}

        {/* Build Mode Palette Strip */}
        {buildMode && !dockCollapsed && (
          <div className="mt-2 bg-slate-900/95 border border-slate-700 rounded-2xl px-3 py-2 flex items-center gap-2 overflow-x-auto max-w-[92vw]">
            {(Object.keys(BLOCK_PALETTE) as BlockType[]).map((bt) => {
              const def = BLOCK_PALETTE[bt];
              const count = profile.inventory[bt] || 0;
              return (
                <button
                  key={bt}
                  onClick={() => {
                    setActiveBlock(bt);
                    soundService.speakEnglish(def.labelEnglish);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap ${
                    activeBlock === bt
                      ? 'bg-sky-600 text-white border-sky-300'
                      : 'bg-slate-800 text-slate-200 border-slate-700'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded border border-white/40 shrink-0"
                    style={{ backgroundColor: def.color }}
                  />
                  <span>{def.labelHebrew}</span>
                  <span className="tabular-nums opacity-80">({count})</span>
                </button>
              );
            })}
            <button
              onClick={() => {
                const last = profile.customBuildBlocks[profile.customBuildBlocks.length - 1];
                if (last) handleRemoveVoxelRef.current(last.x, last.y, last.z);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-700 text-white text-xs font-semibold whitespace-nowrap"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>בטל</span>
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      {activeModal?.kind === 'practice' && (
        <CorePracticeModal
          mode={activeModal.mode}
          targetItem={activeModal.item}
          distractors={activeModal.distractors}
          profile={profile}
          scaffolding={adaptivity.scaffolding}
          sessionId={sessionId}
          onRecordEvent={onRecordEvent}
          onComplete={(res) => handlePracticeComplete(activeModal, res.success)}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.kind === 'conversation' && (
        <ConversationModal
          conversation={activeModal.conv}
          profile={profile}
          sessionId={sessionId}
          onRecordEvent={onRecordEvent}
          onFinish={() => {
            onUpdateProfile((prev) => ({
              ...prev,
              xp: prev.xp + 35,
              inventory: {
                ...prev.inventory,
                terracotta: (prev.inventory.terracotta || 0) + 3,
                lantern: (prev.inventory.lantern || 0) + 1,
              },
            }));
            setTikoBanner('שיחה מעולה באנגלית! הרווחתם +35 XP וקוביות לבנייה.');
            setActiveModal(null);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.kind === 'story' && (
        <StoryReaderModal
          story={profile.currentLevel >= 3 ? STORIES[0] : STORIES[1]}
          profile={profile}
          sessionId={sessionId}
          onRecordEvent={onRecordEvent}
          onFinish={() => {
            onUpdateProfile((prev) => {
              const ach = new Set(prev.achievements);
              ach.add('ach_story_reader');
              const quests = prev.completedQuests.includes('q_quill_story')
                ? prev.completedQuests
                : [...prev.completedQuests, 'q_quill_story'];
              return {
                ...prev,
                xp: prev.xp + 60,
                completedQuests: quests,
                achievements: Array.from(ach),
              };
            });
            showCelebration('כל הכבוד! סיימתם לקרוא סיפור שלם עם פרופסור קוויל!');
            setActiveModal(null);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.kind === 'bridge' && (
        <BridgeBuildModal
          profile={profile}
          sessionId={sessionId}
          onFillSlot={handleBridgeSlotFilled}
          onRecordEvent={onRecordEvent}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.kind === 'wordex' && (
        <WordexModal
          items={CURRICULUM_ITEMS}
          progressMap={progressMap}
          profile={profile}
          goal={goal}
          knownCount={abilitySummary.fullyKnownWords}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.kind === 'chest' && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 text-center space-y-4 animate-pop">
            <Sparkles className="w-12 h-12 text-amber-500 mx-auto" />
            <h3 className="font-display text-2xl font-bold text-slate-900">
              תיבת האוצר של אי החווה!
            </h3>
            <p className="text-sm text-slate-600">
              התיבה מכילה: 6 קוביות זכוכית שמיים, 3 פנסי אור ו-2 קוביות קופצניות (ללא כפילויות!).
            </p>
            <button
              onClick={() => {
                onUpdateProfile((prev) => ({
                  ...prev,
                  xp: prev.xp + 50,
                  inventory: {
                    ...prev.inventory,
                    glass: (prev.inventory.glass || 0) + 6,
                    lantern: (prev.inventory.lantern || 0) + 3,
                    bouncy: (prev.inventory.bouncy || 0) + 2,
                  },
                }));
                showCelebration('פתחתם את תיבת אי החווה! +50 XP');
                setActiveModal(null);
              }}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
            >
              פתחו את התיבה!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
