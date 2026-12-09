import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Mic,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { activityToAbility } from '../../core/learning/mastery';
import type {
  ActivityType,
  ChildProfile,
  LearningEvent,
  LearningItem,
  ScaffoldingLevel,
} from '../../core/learning/types';
import { soundService, startOnDeviceSpeechCheck } from '../../services/audio';
import { CURRICULUM_ITEMS } from '../../content/words';
import { MixedText } from '../components/MixedText';
import { WordIllustration } from '../components/WordIllustration';

export interface CorePracticeModalProps {
  mode: 'listen_and_tap' | 'blend_it' | 'word_crafting' | 'mumbler' | 'say_it';
  targetItem: LearningItem;
  distractors: LearningItem[];
  profile: ChildProfile;
  scaffolding: ScaffoldingLevel;
  sessionId: string;
  onRecordEvent: (ev: Omit<LearningEvent, 'eventId' | 'profileId' | 'timestamp'>) => void;
  onComplete: (result: { item: LearningItem; success: boolean }) => void;
  onClose: () => void;
}

function shuffleDeterministic<T>(arr: T[], seedStr: string): T[] {
  const copy = arr.slice();
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) h = (h * 31 + seedStr.charCodeAt(i)) >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    h = (h * 1664525 + 1013904223) >>> 0;
    const j = h % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const CorePracticeModal: React.FC<CorePracticeModalProps> = ({
  mode,
  targetItem,
  distractors,
  profile,
  scaffolding,
  sessionId,
  onRecordEvent,
  onComplete,
  onClose,
}) => {
  const startMsRef = useRef<number>(Date.now());
  const [hintsUsed, setHintsUsed] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [showHebrewHelp, setShowHebrewHelp] = useState(
    profile.currentLevel <= 2 || scaffolding === 'high'
  );
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  // Word Crafting / Mumbler spelling state
  const targetLetters = useMemo(
    () => targetItem.english.toLowerCase().split(''),
    [targetItem.english]
  );
  const letterPool = useMemo(() => {
    const base = targetLetters.map((ch, idx) => ({ id: `${ch}_${idx}`, ch }));
    if (profile.currentLevel === 1 && mode === 'word_crafting') {
      return base; // Level 1: letters given in gentle order with sounds (§4.4)
    }
    return shuffleDeterministic(base, targetItem.id + mode);
  }, [targetLetters, profile.currentLevel, mode, targetItem.id]);

  const [placedIds, setPlacedIds] = useState<string[]>([]);

  // Blend It phoneme activation state
  const [activePhonemeIdx, setActivePhonemeIdx] = useState<number | null>(null);
  const [blendedDone, setBlendedDone] = useState(false);

  // Say It state
  const [listeningMic, setListeningMic] = useState(false);
  const [heardText, setHeardText] = useState<string | null>(null);
  const micHandleRef = useRef<{ stop: () => void } | null>(null);

  const choices = useMemo(() => {
    const count = scaffolding === 'high' ? 2 : 3;
    const picked: LearningItem[] = [targetItem];
    const usedIcons = new Set<string>([targetItem.iconKey]);

    for (const d of distractors) {
      if (picked.length >= count + 1) break;
      if (d.id === targetItem.id || usedIcons.has(d.iconKey)) continue;
      picked.push(d);
      usedIcons.add(d.iconKey);
    }
    if (picked.length < count + 1) {
      for (const fallback of CURRICULUM_ITEMS) {
        if (picked.length >= count + 1) break;
        if (fallback.id === targetItem.id || usedIcons.has(fallback.iconKey)) continue;
        picked.push(fallback);
        usedIcons.add(fallback.iconKey);
      }
    }
    return shuffleDeterministic(picked, targetItem.id + profile.id);
  }, [targetItem, distractors, scaffolding, profile.id]);

  useEffect(() => {
    startMsRef.current = Date.now();
    soundService.speakEnglish(targetItem.english, profile.currentLevel <= 2);
    return () => {
      micHandleRef.current?.stop();
    };
  }, [targetItem.english, profile.currentLevel]);

  const mappedActivity: ActivityType =
    mode === 'mumbler' ? 'word_crafting' : mode;

  const logOutcome = (correct: boolean, userInput?: string) => {
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);
    onRecordEvent({
      itemId: targetItem.id,
      skill:
        mode === 'blend_it'
          ? 'phonics_decoding'
          : mode === 'word_crafting' || mode === 'mumbler'
          ? 'spelling'
          : mode === 'say_it'
          ? 'speaking'
          : 'listening_vocab',
      ability: activityToAbility(mappedActivity),
      activityType: mappedActivity,
      difficulty: scaffolding === 'minimal' ? 3 : scaffolding === 'medium' ? 2 : 1,
      correct,
      responseMs: Math.max(400, Date.now() - startMsRef.current),
      hintsUsed,
      attempt: nextAttempt,
      userInput,
      expectedInput: targetItem.english,
      sessionId,
    });
  };

  const handleSuccess = (praise: string) => {
    setSolved(true);
    setFeedbackMsg(praise);
    if (mode === 'mumbler') {
      soundService.playMumblerPop();
    } else {
      soundService.playWordLight();
    }
    setTimeout(() => {
      onComplete({ item: targetItem, success: true });
    }, 1050);
  };

  const handleGentleMiss = (userInput: string) => {
    logOutcome(false, userInput);
    if (mode === 'mumbler') {
      soundService.playMumblerGiggle();
    } else {
      soundService.playGentleHint();
    }
    const nextHints = hintsUsed + 1;
    setHintsUsed(nextHints);
    setShowHebrewHelp(true);
    soundService.speakEnglish(targetItem.english, true);

    if (nextHints >= 2) {
      setFeedbackMsg(
        `טיקו עוזר: המילה היא ${targetItem.english} (${targetItem.hebrew}). נסו לבחור או ללחוץ עליה עכשיו!`
      );
    } else {
      setFeedbackMsg(`כמעט! הקשיבו שוב לצליל של ${targetItem.english} — הנה רמז מטיקו.`);
    }
  };

  const handleOptionPick = (picked: LearningItem) => {
    if (solved) return;
    if (picked.id === targetItem.id) {
      logOutcome(true, picked.english);
      handleSuccess(
        `כל הכבוד! זיהיתם את ${targetItem.english} (${targetItem.hebrew})!`
      );
    } else {
      handleGentleMiss(picked.english);
    }
  };

  const handleTilePick = (tile: { id: string; ch: string }) => {
    if (solved || placedIds.includes(tile.id)) return;
    soundService.speakLetter(tile.ch);
    const next = [...placedIds, tile.id];
    setPlacedIds(next);

    if (next.length === targetLetters.length) {
      const spelled = next
        .map((id) => letterPool.find((t) => t.id === id)?.ch || '')
        .join('');
      if (spelled === targetItem.english.toLowerCase()) {
        logOutcome(true, spelled);
        handleSuccess(
          mode === 'mumbler'
            ? `בום של אור מילים! הרכבתם ${targetItem.english}!`
            : `יצרתם ${targetItem.craftable?.recipeHebrew || targetItem.hebrew} (${targetItem.english})!`
        );
      } else {
        handleGentleMiss(spelled);
        setTimeout(() => setPlacedIds([]), 550);
      }
    }
  };

  const handleBlendSequence = () => {
    const phonemes = targetItem.phonemes.length > 0 ? targetItem.phonemes : targetLetters;
    phonemes.forEach((ph, idx) => {
      setTimeout(() => {
        setActivePhonemeIdx(idx);
        soundService.speakPhoneme(ph);
      }, idx * 520);
    });
    setTimeout(() => {
      setActivePhonemeIdx(null);
      setBlendedDone(true);
      soundService.speakEnglish(targetItem.english, false);
    }, phonemes.length * 520 + 250);
  };

  const handleStartMic = () => {
    if (listeningMic || solved) return;
    setListeningMic(true);
    setHeardText(null);
    micHandleRef.current = startOnDeviceSpeechCheck(targetItem.english, {
      onTranscript: (heard, matched) => {
        setListeningMic(false);
        setHeardText(heard);
        if (matched) {
          logOutcome(true, heard);
          handleSuccess(`איזו הגייה נהדרת! אמרתם ${targetItem.english}!`);
        } else {
          const nextAtt = attempts + 1;
          logOutcome(false, heard);
          if (nextAtt >= 2) {
            // Lenient pass after 2 tries (§7.5)
            handleSuccess(`מאמץ נהדר! הקשיבו שוב ל-${targetItem.english} וממשיכים קדימה.`);
          } else {
            soundService.playGentleHint();
            soundService.speakEnglish(targetItem.english, true);
            setFeedbackMsg(`שמענו "${heard}". הקשיבו פעם נוספת ונסו שוב, או דלגו בחיוך!`);
          }
        }
      },
      onUnsupportedOrError: () => {
        setListeningMic(false);
        setFeedbackMsg('המיקרופון לא זמין כרגע בדפדפן — אפשר להאזין ולעבור הלאה.');
      },
    });
  };

  const readingFont = profile.dyslexiaSupport ? 'font-dyslexia' : 'font-reading';

  const headerTitle =
    mode === 'listen_and_tap'
      ? 'כריית אור מילים — האזינו ובחרו'
      : mode === 'blend_it'
      ? 'שילוב צלילים — קראו את המילה'
      : mode === 'word_crafting'
      ? 'שולחן היצירה — הרכיבו את המילה'
      : mode === 'mumbler'
      ? 'מפגש מַמְלֵל — סדרו את האותיות'
      : 'אמרו בקול — תרגול הגייה';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))]">
      <div className="w-full max-w-2xl max-h-[92dvh] bg-white rounded-3xl border border-slate-200 shadow-xl flex flex-col overflow-hidden animate-pop">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-amber-600" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg md:text-xl font-bold text-slate-900 truncate">
                {headerTitle}
              </h2>
              <p className="text-xs text-slate-500">
                טיקו לצידכם · אין נקודות עונש על טעויות
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="סגור"
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
          {/* Audio & Tiko Help strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-sky-50 border border-sky-200 rounded-2xl p-4">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => soundService.speakEnglish(targetItem.english, false)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm"
              >
                <Volume2 className="w-4 h-4" />
                <span>השמע מילה</span>
              </button>
              <button
                onClick={() => soundService.speakEnglish(targetItem.english, true)}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-sky-300 text-sky-900 font-semibold text-sm hover:bg-sky-100"
              >
                <span>לאט יותר</span>
              </button>
            </div>

            <button
              onClick={() => {
                setShowHebrewHelp(true);
                setHintsUsed((h) => h + 1);
                soundService.speakHebrew(`הפירוש של ${targetItem.english} הוא ${targetItem.hebrew}`);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-semibold text-sm"
            >
              <HelpCircle className="w-4 h-4" />
              <span>עזרה מטיקו</span>
            </button>
          </div>

          {showHebrewHelp && (
            <div className="px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-sm flex items-center justify-between">
              <span>
                פירוש בעברית: <strong>{targetItem.hebrew}</strong>
              </span>
              {profile.currentLevel <= 3 && (
                <span dir="ltr" className="font-mono text-xs text-amber-800">
                  {targetItem.ipa}
                </span>
              )}
            </div>
          )}

          {/* Mode: Listen & Tap */}
          {mode === 'listen_and_tap' && (
            <div className="space-y-4">
              {profile.currentLevel >= 3 && (
                <div dir="ltr" className="text-center">
                  <span className={`${readingFont} text-3xl font-bold text-slate-900`}>
                    {targetItem.english}
                  </span>
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {choices.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => handleOptionPick(opt)}
                    className="p-5 rounded-2xl border-2 border-slate-200 hover:border-sky-400 hover:bg-sky-50 transition-all flex flex-col items-center gap-3 min-h-[140px]"
                  >
                    <WordIllustration iconKey={opt.iconKey} size={72} />
                    {hintsUsed >= 2 && opt.id === targetItem.id && (
                      <span dir="ltr" className="text-sm font-bold text-emerald-700">
                        {opt.english}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mode: Blend It (Phonics Decoder) */}
          {mode === 'blend_it' && (
            <div className="space-y-5">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-center space-y-4">
                <p className="text-sm text-slate-600">
                  לחצו על כל צליל ואז על כפתור השילוב, ובחרו את התמונה המתאימה:
                </p>
                <div dir="ltr" className="flex items-center justify-center gap-2 flex-wrap">
                  {(targetItem.phonemes.length > 0 ? targetItem.phonemes : targetLetters).map(
                    (ph, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setActivePhonemeIdx(idx);
                          soundService.speakPhoneme(ph);
                        }}
                        className={`px-4 py-3 rounded-2xl border-2 text-2xl font-bold ${readingFont} transition-all ${
                          activePhonemeIdx === idx
                            ? 'bg-amber-200 border-amber-500 scale-105 text-slate-900'
                            : 'bg-white border-sky-300 text-sky-950 hover:bg-sky-50'
                        }`}
                      >
                        {ph}
                      </button>
                    )
                  )}
                </div>

                <button
                  onClick={handleBlendSequence}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
                >
                  {blendedDone ? `שמעו שוב: ${targetItem.english}` : 'חברו את הצלילים יחד!'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {choices.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => handleOptionPick(opt)}
                    className="p-4 rounded-2xl border-2 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50 transition-all flex flex-col items-center gap-2"
                  >
                    <WordIllustration iconKey={opt.iconKey} size={68} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mode: Word Crafting or Mumbler Battle */}
          {(mode === 'word_crafting' || mode === 'mumbler') && (
            <div className="space-y-5">
              <div className="flex items-center justify-center gap-5 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <WordIllustration iconKey={targetItem.iconKey} size={76} />
                <div className="text-right">
                  <div className="font-display text-lg font-bold text-slate-900">
                    {targetItem.craftable?.recipeHebrew || targetItem.hebrew}
                  </div>
                  <div className="text-sm text-slate-600">
                    {mode === 'mumbler'
                      ? 'המַמְלֵל ערבב את האותיות! סדרו אותן כדי לשחרר אור מילים'
                      : 'בחרו את האותיות לפי הסדר כדי ליצור את המילה'}
                  </div>
                </div>
              </div>

              {/* Letter Slots */}
              <div dir="ltr" className="flex items-center justify-center gap-2.5 flex-wrap">
                {targetLetters.map((expectedChar, idx) => {
                  const placedId = placedIds[idx];
                  const tile = letterPool.find((t) => t.id === placedId);
                  const showGhost =
                    (profile.currentLevel <= 2 && mode === 'word_crafting') || hintsUsed >= 2;
                  return (
                    <div
                      key={idx}
                      className={`w-14 h-16 rounded-2xl border-2 flex items-center justify-center text-3xl font-bold ${readingFont} ${
                        tile
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-slate-100 text-slate-400 border-dashed border-slate-300'
                      }`}
                    >
                      {tile ? tile.ch : showGhost ? expectedChar : ''}
                    </div>
                  );
                })}
              </div>

              {/* Letter Pool */}
              <div dir="ltr" className="flex items-center justify-center gap-2.5 flex-wrap pt-1">
                {letterPool.map((tile) => {
                  const used = placedIds.includes(tile.id);
                  return (
                    <button
                      key={tile.id}
                      disabled={used || solved}
                      onClick={() => handleTilePick(tile)}
                      className={`w-14 h-14 rounded-2xl border-2 text-2xl font-bold ${readingFont} transition-all ${
                        used
                          ? 'bg-slate-100 text-slate-300 border-slate-200'
                          : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400 shadow-sm active:scale-95'
                      }`}
                    >
                      {tile.ch}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setPlacedIds([])}
                  title="נקה אותיות"
                  className="w-14 h-14 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* Mode: Say It (Speaking) */}
          {mode === 'say_it' && (
            <div className="text-center space-y-4 py-3">
              <div className="inline-flex flex-col items-center gap-3 p-6 rounded-3xl bg-slate-50 border border-slate-200">
                <WordIllustration iconKey={targetItem.iconKey} size={84} />
                <div dir="ltr" className={`text-4xl font-bold text-slate-900 ${readingFont}`}>
                  {targetItem.english}
                </div>
              </div>

              {listeningMic && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm font-semibold">
                  המיקרופון פעיל עכשיו — אמרו בקול: {targetItem.english}
                </div>
              )}

              {heardText && (
                <div className="text-sm text-slate-600">
                  זוהה: <span dir="ltr" className="font-mono font-bold">{heardText}</span>
                </div>
              )}

              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={handleStartMic}
                  disabled={listeningMic || solved}
                  className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-base disabled:opacity-60"
                >
                  <Mic className="w-5 h-5" />
                  <span>{listeningMic ? 'מקשיב...' : 'לחצו ודברו באנגלית'}</span>
                </button>
                <button
                  onClick={() => onComplete({ item: targetItem, success: true })}
                  className="px-4 py-3.5 rounded-2xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-sm"
                >
                  דלגו הפעם
                </button>
              </div>
            </div>
          )}

          {/* Feedback banner (Never red X, never harsh!) */}
          {feedbackMsg && (
            <div
              className={`p-4 rounded-2xl border flex items-center gap-3 text-sm font-semibold ${
                solved
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}
            >
              {solved ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
              )}
              <MixedText text={feedbackMsg} dyslexiaSupport={profile.dyslexiaSupport} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
