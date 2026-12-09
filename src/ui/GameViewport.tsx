import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Compass,
  Eye,
  Hammer,
  Home,
  Lock,
  Menu,
  Mic,
  Music,
  Navigation,
  Sparkles,
  Undo2,
  Volume2,
  VolumeX,
  Wand2,
  X,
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
import {
  type QuestBeaconKey,
  VoxelWorldEngine,
  type WorldInteractionTarget,
} from '../game/world/VoxelWorldEngine';
import { soundService } from '../services/audio';
import {
  BridgeBuildModal,
  ConversationModal,
  StoryReaderModal,
} from './activities/ConversationAndStoryModal';
import { CorePracticeModal } from './activities/CorePracticeModal';
import { WordexModal } from './activities/WordexModal';
import { MixedText } from './components/MixedText';
import { TouchJoystick } from './components/TouchJoystick';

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

interface GuidedStepInfo {
  beacon: QuestBeaconKey;
  shortLabelHe: string;
  hintHe: string;
}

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
  const toastTimerRef = useRef<number | null>(null);

  const [contextLost, setContextLost] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [buildMode, setBuildMode] = useState(false);
  const [activeBlock, setActiveBlock] = useState<BlockType>('oak');
  const [cameraMode, setCameraMode] = useState<'third' | 'first'>('third');
  const [activeModal, setActiveModal] = useState<ActiveModal | null>(null);
  const [nearTarget, setNearTarget] = useState<WorldInteractionTarget | null>(null);

  const [soundMuted, setSoundMuted] = useState(false);
  const [musicOn, setMusicOn] = useState(false);

  const [tikoToast, setTikoToast] = useState<string | null>(() => {
    return `שלום ${profile.nickname}! לחצו על הכפתור הצהוב למעלה או לכו אל סבתא ברמבל כדי להתחיל.`;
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

  const restorationRatio = useMemo(() => {
    const started = Object.values(progressMap).filter((p) => p.totalCorrect > 0).length;
    return Math.min(1, 0.14 + started / 12);
  }, [progressMap]);

  // Clear step-by-step guided story progression
  const guidedStep: GuidedStepInfo = useMemo(() => {
    const talkedGranny = childEvents.some(
      (e) =>
        e.activityType === 'conversation' &&
        (e.itemId === 'w_apple' || e.itemId === 'w_cake' || e.itemId === 'w_bread')
    );
    const talkedMira = childEvents.some(
      (e) =>
        e.activityType === 'conversation' &&
        (e.itemId === 'w_on' || e.itemId === 'w_under' || e.itemId === 'w_ship' || e.itemId === 'w_boat')
    );
    const correctCount = childEvents.filter((e) => e.correct).length;
    const bakeryDone = profile.completedQuests.includes('q_sunrise_bakery');

    if (!bakeryDone && !talkedGranny) {
      return {
        beacon: 'granny',
        shortLabelHe: 'דברו עם סבתא ברמבל',
        hintHe: 'לכו אל העיגול הצהוב ליד המאפייה ולחצו על הכפתור כדי לדבר עם סבתא ברמבל.',
      };
    }
    if (!bakeryDone && correctCount < 3) {
      return {
        beacon: 'hush',
        shortLabelHe: 'חצבו אבן מילים סגולה',
        hintHe: 'התקרבו לקובייה סגולה זוהרת ולחצו עליה כדי לחצוב מילה ולהחזיר צבע לאי!',
      };
    }
    if (!bakeryDone) {
      return {
        beacon: 'workbench',
        shortLabelHe: 'הכינו CAKE בשולחן היצירה',
        hintHe: 'לכו לשולחן היצירה והרכיבו את המילה cake כדי לאמץ את פיפ השועלון!',
      };
    }
    if (!profile.bridgeBuilt && !talkedMira && profile.bridgeSlotsFilled.length === 0) {
      return {
        beacon: 'mira',
        shortLabelHe: 'פגשו את קפטן מירה ברציף',
        hintHe: 'מזרחה מכאן מחכה קפטן מירה ליד המים. בואו לתכנן את הגשר!',
      };
    }
    if (!profile.bridgeBuilt) {
      return {
        beacon: 'bridge',
        shortLabelHe: `בנו את הגשר (${profile.bridgeSlotsFilled.length}/4)`,
        hintHe: 'התקרבו לקצה הרציף כדי להניח את 4 מקטעי הגשר לאי החווה.',
      };
    }
    if (!profile.completedQuests.includes('q_quill_story')) {
      return {
        beacon: 'quill',
        shortLabelHe: 'קראו סיפור עם פרופסור קוויל',
        hintHe: 'חצו את הגשר החדש אל הצב החכם וקראו את הסיפור The Big Ship!',
      };
    }
    return {
      beacon: 'chest',
      shortLabelHe: 'גלו את תיבת האוצר ובנו בחופשיות!',
      hintHe: 'אי החווה פתוח! פתחו את תיבת האוצר או הפעילו בנייה חופשית בתפריט.',
    };
  }, [childEvents, profile.completedQuests, profile.bridgeBuilt, profile.bridgeSlotsFilled.length]);

  const activeQuest = useMemo(() => {
    return (
      QUESTS.find((q) => !profile.completedQuests.includes(q.id)) || QUESTS[QUESTS.length - 1]
    );
  }, [profile.completedQuests]);

  const showToast = (msg: string, speakHe = false) => {
    setTikoToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setTikoToast(null);
    }, 5200);
    if (speakHe) {
      soundService.speakHebrew(msg);
    }
  };

  useEffect(() => {
    toastTimerRef.current = window.setTimeout(() => {
      setTikoToast(null);
    }, 5500);
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Refs for stable callbacks inside Three.js engine
  const handleWorldInteractRef = useRef<(target: WorldInteractionTarget) => void>(() => {});
  const handlePlaceVoxelRef = useRef<(v: PlacedVoxel) => void>(() => {});
  const handleRemoveVoxelRef = useRef<(x: number, y: number, z: number) => void>(() => {});

  const launchPractice = (
    mode: 'listen_and_tap' | 'blend_it' | 'word_crafting' | 'mumbler' | 'say_it',
    forcedItemId?: string,
    extra?: { worldBlockKey?: string; mumblerId?: string }
  ) => {
    soundService.unlockAudio();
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
    soundService.unlockAudio();
    if (target.kind === 'npc') {
      if (target.npcId === 'granny') {
        setActiveModal({ kind: 'conversation', conv: CHARACTER_CONVERSATIONS[0] });
      } else if (target.npcId === 'mira') {
        setActiveModal({ kind: 'conversation', conv: CHARACTER_CONVERSATIONS[1] });
      } else if (target.npcId === 'quill') {
        setActiveModal({ kind: 'story' });
      } else if (target.npcId === 'tiko') {
        showToast(guidedStep.hintHe, true);
      }
    } else if (target.kind === 'hush_block') {
      launchPractice('listen_and_tap', undefined, { worldBlockKey: target.blockKey });
    } else if (target.kind === 'mumbler') {
      launchPractice('mumbler', target.wordId, { mumblerId: target.mumblerId });
    } else if (target.kind === 'workbench') {
      const nextCraft = !profile.craftedItems.includes('w_cake')
        ? 'w_cake'
        : !profile.craftedItems.includes('w_boat')
        ? 'w_boat'
        : 'w_apple';
      launchPractice('word_crafting', nextCraft);
    } else if (target.kind === 'bridge_slot') {
      setActiveModal({ kind: 'bridge' });
    } else if (target.kind === 'chest') {
      setActiveModal({ kind: 'chest' });
    } else if (target.kind === 'sign') {
      soundService.speakEnglish(target.label);
      showToast(`השלט אומר: ${target.label}!`);
    }
  };

  handlePlaceVoxelRef.current = (voxel) => {
    if ((profile.inventory[voxel.type] || 0) <= 0) {
      showToast('נגמרו הקוביות מסוג זה! פתרו מילה כדי להשיג עוד קוביות.');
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
      onNearTargetChange: (t) => setNearTarget(t),
      onPlaceVoxel: (v) => handlePlaceVoxelRef.current(v),
      onRemoveVoxel: (x, y, z) => handleRemoveVoxelRef.current(x, y, z),
      onWaterRescue: () => {
        soundService.playGentleHint();
        showToast('המים החזירו אתכם בעדינות אל החוף!');
      },
      onBounce: () => soundService.playBounce(),
      onJump: () => soundService.playJump(),
      onStep: () => soundService.playStep(),
      onContextLostChange: (lost) => setContextLost(lost),
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Sync profile world state & quest beacon into Three.js
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setRestorationRatio(restorationRatio);
    engine.syncBridgeSlots(profile.bridgeSlotsFilled);
    engine.syncCustomBlocks(profile.customBuildBlocks);
    engine.setPetUnlocked(profile.petUnlocked);
    engine.setQuestBeacon(guidedStep.beacon);
  }, [
    restorationRatio,
    profile.bridgeSlotsFilled,
    profile.customBuildBlocks,
    profile.petUnlocked,
    guidedStep.beacon,
  ]);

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

      let petUnlocked = prev.petUnlocked;
      const completedQuests = [...prev.completedQuests];
      const milestones = [...prev.milestones];

      const craftedCakeOrReachedXp =
        crafted.includes('w_cake') || nextXp >= 75;
      if (!completedQuests.includes('q_sunrise_bakery') && craftedCakeOrReachedXp) {
        completedQuests.push('q_sunrise_bakery');
        petUnlocked = true;
        achievements.add('ach_pet_pip');
        milestones.push('אימצתם את פיפ השועלון והחזרתם צבע למאפייה!');
        showCelebration(`מזל טוב! אימצתם את ${prev.petName} השועלון!`);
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

    showToast(`אור המילים גדל! +25 XP (${modal.item.english})`);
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
        showCelebration('הגשר נבנה! חצו לאי החווה אל פרופסור קוויל!');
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

  const toggleSoundMute = () => {
    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    soundService.sfxEnabled = !nextMuted;
    soundService.speechEnabled = !nextMuted;
    if (!nextMuted) {
      soundService.unlockAudio();
      soundService.playWordLight();
    } else {
      soundService.setMusicEnabled(false);
      setMusicOn(false);
    }
  };

  const toggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    if (next && soundMuted) {
      setSoundMuted(false);
      soundService.sfxEnabled = true;
      soundService.speechEnabled = true;
    }
    soundService.unlockAudio();
    soundService.setMusicEnabled(next);
  };

  if (isLimitReached) {
    return (
      <div className="min-h-dvh w-full bg-slate-900 text-white flex items-center justify-center p-6">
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
              תפריט ראשי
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
    <div className="relative w-full h-dvh overflow-hidden bg-sky-200 select-none">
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

      {/* Single-Row Safe-Area Top Bar (Menu + Guided Quest Auto-Walk + Sound) */}
      <div className="absolute top-0 left-0 right-0 z-20 pt-[max(10px,env(safe-area-inset-top))] px-3 flex items-center justify-between gap-2 pointer-events-none">
        <button
          onClick={() => {
            soundService.unlockAudio();
            setMenuOpen(true);
          }}
          className="pointer-events-auto h-11 px-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm border border-slate-700 shadow-md flex items-center gap-1.5 shrink-0"
        >
          <Menu className="w-4 h-4 text-amber-300" />
          <span>תפריט</span>
        </button>

        <button
          onClick={() => {
            soundService.unlockAudio();
            engineRef.current?.walkToQuestBeacon();
            showToast(guidedStep.hintHe, true);
          }}
          className="pointer-events-auto h-11 px-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-bold text-xs sm:text-sm border-2 border-amber-100 shadow-md flex items-center gap-1.5 min-w-0 max-w-[58vw]"
        >
          <Navigation className="w-4 h-4 shrink-0" />
          <span className="truncate">{guidedStep.shortLabelHe}</span>
        </button>

        <button
          onClick={toggleSoundMute}
          aria-label={soundMuted ? 'הפעל שמע' : 'השתק שמע'}
          className="pointer-events-auto w-11 h-11 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700 shadow-md flex items-center justify-center shrink-0"
        >
          {soundMuted ? (
            <VolumeX className="w-5 h-5 text-rose-300" />
          ) : (
            <Volume2 className="w-5 h-5 text-emerald-300" />
          )}
        </button>
      </div>

      {/* Wind-down badge if <= 5 mins remaining */}
      {isWindDown && (
        <div className="absolute top-[calc(max(10px,env(safe-area-inset-top))+52px)] left-1/2 -translate-x-1/2 z-20 bg-amber-500 text-slate-950 px-3 py-1 rounded-xl text-[11px] font-bold shadow-sm tabular-nums whitespace-nowrap">
          נשארו {minutesRemaining} דק׳ להיום
        </div>
      )}

      {/* Transient Tiko Tip Toast (Auto-fades so screen stays open) */}
      {tikoToast && (
        <div className="absolute top-[calc(max(10px,env(safe-area-inset-top))+54px)] left-1/2 -translate-x-1/2 z-20 max-w-md w-[90vw] pointer-events-none">
          <div className="pointer-events-auto bg-white/95 border border-slate-200 rounded-2xl px-3.5 py-2 shadow-lg flex items-center justify-between gap-2 animate-pop">
            <button
              onClick={() => {
                soundService.unlockAudio();
                soundService.speakHebrew(tikoToast);
              }}
              aria-label="השמע הנחיה"
              className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center shrink-0"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <div className="text-xs sm:text-sm font-medium text-slate-800 flex-1">
              <MixedText text={tikoToast} dyslexiaSupport={profile.dyslexiaSupport} />
            </div>
            <button
              onClick={() => setTikoToast(null)}
              aria-label="סגור הודעה"
              className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Big Celebration Banner */}
      {celebrationBanner && (
        <div className="absolute top-28 left-1/2 -translate-x-1/2 z-30 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl border-2 border-emerald-200 font-display text-base sm:text-lg font-bold animate-pop text-center max-w-[88vw]">
          {celebrationBanner}
        </div>
      )}

      {/* Bottom Controls: Left Analog Joystick + Right Contextual Action & Jump */}
      <div className="absolute bottom-0 left-0 right-0 z-20 pb-[max(14px,env(safe-area-inset-bottom))] px-4 flex items-end justify-between pointer-events-none">
        {/* Left: Smooth Multi-Touch Joystick (stays left even in RTL via dir=ltr wrapper) */}
        <div className="pointer-events-auto flex flex-col items-center gap-1.5">
          <TouchJoystick
            onVectorChange={(x, y) => {
              soundService.unlockAudio();
              engineRef.current?.setJoystickVector(x, y);
            }}
          />
          {buildMode && (
            <button
              onClick={() => setBuildMode(false)}
              className="px-2.5 py-1 rounded-xl bg-amber-400 text-slate-950 font-bold text-[11px] shadow border border-amber-100"
            >
              סיום בנייה
            </button>
          )}
        </div>

        {/* Center: Compact Creative Build Strip ONLY when Build Mode active */}
        {buildMode && (
          <div className="pointer-events-auto mx-2 bg-slate-900/95 border border-slate-700 rounded-2xl px-2.5 py-2 flex items-center gap-1.5 overflow-x-auto max-w-[46vw] sm:max-w-md shadow-xl">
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
                  className={`flex items-center gap-1 px-2 py-1.5 rounded-xl border text-[11px] font-semibold whitespace-nowrap ${
                    activeBlock === bt
                      ? 'bg-sky-600 text-white border-sky-300'
                      : 'bg-slate-800 text-slate-200 border-slate-700'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded border border-white/40 shrink-0"
                    style={{ backgroundColor: def.color }}
                  />
                  <span className="tabular-nums">{count}</span>
                </button>
              );
            })}
            <button
              onClick={() => {
                const last = profile.customBuildBlocks[profile.customBuildBlocks.length - 1];
                if (last) handleRemoveVoxelRef.current(last.x, last.y, last.z);
              }}
              aria-label="בטל קובייה אחרונה"
              className="p-1.5 rounded-xl bg-slate-700 text-white shrink-0"
            >
              <Undo2 className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Right: Dynamic Proximity Interact Button + Jump */}
        <div className="pointer-events-auto flex flex-col items-end gap-2.5">
          {nearTarget && (
            <button
              onClick={() => handleWorldInteractRef.current(nearTarget)}
              className="px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-display font-extrabold text-sm shadow-xl border-2 border-emerald-100 flex items-center gap-2 animate-pop"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{nearTarget.labelHe}</span>
            </button>
          )}

          <button
            onPointerDown={(e) => {
              e.stopPropagation();
              soundService.unlockAudio();
              engineRef.current?.triggerJump();
            }}
            className="w-16 h-16 rounded-full bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-display font-extrabold text-sm shadow-lg border-2 border-white flex items-center justify-center"
          >
            קפיצה
          </button>
        </div>
      </div>

      {/* Clean Main Menu Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4 pt-[max(16px,env(safe-area-inset-top))] pb-[max(16px,env(safe-area-inset-bottom))]">
          <div className="w-full max-w-md max-h-[90dvh] bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-y-auto animate-pop">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {profile.nickname} · רמה {profile.wordsmithLevel}
                </h2>
                <p className="text-xs text-slate-500 tabular-nums">
                  {profile.xp} XP · שיקום האי {Math.round(restorationRatio * 100)}% · משימה: {activeQuest.titleHebrew}
                </p>
              </div>
              <button
                onClick={() => setMenuOpen(false)}
                aria-label="סגור תפריט"
                className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Primary Navigation */}
              <div className="grid grid-cols-1 gap-2.5">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    engineRef.current?.walkToQuestBeacon();
                    showToast(guidedStep.hintHe, true);
                  }}
                  className="w-full p-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm flex items-center justify-between"
                >
                  <span className="flex items-center gap-2.5">
                    <Navigation className="w-5 h-5" />
                    <span>הצעד הבא: {guidedStep.shortLabelHe}</span>
                  </span>
                  <span className="text-xs bg-white/70 px-2 py-0.5 rounded-lg">לך לשם</span>
                </button>

                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onSwitchProfile();
                  }}
                  className="w-full p-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm flex items-center gap-2.5"
                >
                  <Home className="w-5 h-5" />
                  <span>חזרה לתפריט הראשי (החלפת דמות)</span>
                </button>
              </div>

              {/* Quick Learning Modes */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-500">פעילויות לימוד מהירות</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      launchPractice('listen_and_tap');
                    }}
                    className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-950 font-bold text-xs flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-sky-600" />
                    <span>כריית מילים</span>
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      launchPractice('blend_it');
                    }}
                    className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 font-bold text-xs flex items-center gap-2"
                  >
                    <BookOpen className="w-4 h-4 text-emerald-600" />
                    <span>שילוב צלילים</span>
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      launchPractice('word_crafting');
                    }}
                    className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 font-bold text-xs flex items-center gap-2"
                  >
                    <Wand2 className="w-4 h-4 text-amber-600" />
                    <span>יצירת מילים</span>
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveModal({ kind: 'bridge' });
                    }}
                    className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-950 font-bold text-xs flex items-center gap-2"
                  >
                    <Compass className="w-4 h-4 text-indigo-600" />
                    <span>גשר ({profile.bridgeSlotsFilled.length}/4)</span>
                  </button>
                  {profile.speakingEnabled && (
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        launchPractice('say_it');
                      }}
                      className="col-span-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 font-bold text-xs flex items-center justify-center gap-2"
                    >
                      <Mic className="w-4 h-4 text-rose-600" />
                      <span>אמרו בקול (תרגול דיבור)</span>
                    </button>
                  )}
                </div>
              </div>

              {/* World & Sound Tools */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setActiveModal({ kind: 'wordex' });
                  }}
                  className="p-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-xs flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4 text-amber-600" />
                  <span>Wordex ({abilitySummary.fullyKnownWords})</span>
                </button>

                <button
                  onClick={() => {
                    setBuildMode((b) => !b);
                    setMenuOpen(false);
                  }}
                  className={`p-3 rounded-xl font-bold text-xs flex items-center gap-2 border ${
                    buildMode
                      ? 'bg-amber-200 border-amber-400 text-slate-950'
                      : 'bg-slate-100 border-slate-200 text-slate-900'
                  }`}
                >
                  <Hammer className="w-4 h-4" />
                  <span>{buildMode ? 'כבה בנייה' : 'בנייה חופשית'}</span>
                </button>

                <button
                  onClick={() => setCameraMode((m) => (m === 'third' ? 'first' : 'third'))}
                  className="p-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-xs flex items-center gap-2"
                >
                  <Eye className="w-4 h-4 text-sky-700" />
                  <span>{cameraMode === 'third' ? 'מצלמה: רגילה' : 'מצלמה: גוף ראשון'}</span>
                </button>

                <button
                  onClick={toggleMusic}
                  className={`p-3 rounded-xl font-bold text-xs flex items-center gap-2 border ${
                    musicOn
                      ? 'bg-emerald-100 border-emerald-300 text-emerald-950'
                      : 'bg-slate-100 border-slate-200 text-slate-900'
                  }`}
                >
                  <Music className="w-4 h-4" />
                  <span>{musicOn ? 'מוזיקה: פועלת' : 'מוזיקה: כבויה'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                <button
                  onClick={() => void soundService.playSoundCheck()}
                  className="p-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>בדוק שמע</span>
                </button>

                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenParentArea();
                  }}
                  className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Lock className="w-4 h-4" />
                  <span>אזור הורים</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Activity Modals */}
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
            showToast('שיחה מעולה באנגלית! הרווחתם +35 XP. המשיכו אל היעד הבא!', true);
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
            showCelebration('כל הכבוד! סיימתם לקרוא סיפור עם פרופסור קוויל!');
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
              התיבה מכילה: 6 קוביות זכוכית שמיים, 3 פנסי אור ו-2 קוביות קופצניות!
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
