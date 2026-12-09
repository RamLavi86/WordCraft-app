import React, { useState } from 'react';
import { Lock, Plus, Sparkles, Volume2, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { ChildProfile } from '../core/learning/types';
import { soundService } from '../services/audio';
import { WordIllustration } from './components/WordIllustration';

interface ProfilePickerProps {
  profiles: ChildProfile[];
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (params: {
    nickname: string;
    avatarId: ChildProfile['avatarId'];
    birthYear: number;
    startLevel: 1 | 2 | 3 | 4 | 5 | 6;
    speakingEnabled: boolean;
    dyslexiaSupport: boolean;
  }) => void;
  onOpenParentArea: () => void;
}

const AVATARS: { id: ChildProfile['avatarId']; labelHe: string; bg: string; iconKey: string }[] = [
  { id: 'owl', labelHe: 'טיקו הינשוף', bg: 'bg-amber-100 border-amber-300', iconKey: 'lamp' },
  { id: 'fox', labelHe: 'שועלון חוקר', bg: 'bg-orange-100 border-orange-300', iconKey: 'fox' },
  { id: 'turtle', labelHe: 'צב ספרייה', bg: 'bg-emerald-100 border-emerald-300', iconKey: 'tree' },
  { id: 'spark', labelHe: 'כוכב המילים', bg: 'bg-sky-100 border-sky-300', iconKey: 'sun' },
];

interface PlacementQuestion {
  promptHe: string;
  spokenWord: string;
  showText: boolean;
  options: { label: string; iconKey: string; isCorrect: boolean }[];
}

const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    promptHe: 'הקשיבו למילה ובחרו את התמונה המתאימה:',
    spokenWord: 'apple',
    showText: false,
    options: [
      { label: 'apple', iconKey: 'apple', isCorrect: true },
      { label: 'cat', iconKey: 'cat', isCorrect: false },
      { label: 'sun', iconKey: 'sun', isCorrect: false },
    ],
  },
  {
    promptHe: 'איזו תמונה מתאימה למילה הכתובה?',
    spokenWord: 'cat',
    showText: true,
    options: [
      { label: 'bed', iconKey: 'bed', isCorrect: false },
      { label: 'cat', iconKey: 'cat', isCorrect: true },
      { label: 'fish', iconKey: 'fish', isCorrect: false },
    ],
  },
  {
    promptHe: 'איזו מילה מתחילה בצליל sh?',
    spokenWord: 'ship',
    showText: true,
    options: [
      { label: 'ship', iconKey: 'ship', isCorrect: true },
      { label: 'tree', iconKey: 'tree', isCorrect: false },
      { label: 'cake', iconKey: 'cake', isCorrect: false },
    ],
  },
];

export const ProfilePicker: React.FC<ProfilePickerProps> = ({
  profiles,
  onSelectProfile,
  onCreateProfile,
  onOpenParentArea,
}) => {
  const [creating, setCreating] = useState(profiles.length === 0);
  const [step, setStep] = useState<'form' | 'placement'>('form');
  const [nickname, setNickname] = useState('');
  const [avatarId, setAvatarId] = useState<ChildProfile['avatarId']>('owl');
  const [birthYear, setBirthYear] = useState(2019);
  const [dyslexiaSupport, setDyslexiaSupport] = useState(false);
  const [speakingEnabled, setSpeakingEnabled] = useState(false);

  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);

  const handleStartPlacement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) return;
    setStep('placement');
    setQIndex(0);
    setScore(0);
    soundService.speakHebrew('שלום! בואו נשחק שלוש חידות קצרות כדי שאכיר אתכם.');
  };

  const handleSkipPlacement = () => {
    if (!nickname.trim()) return;
    const age = new Date().getFullYear() - birthYear;
    onCreateProfile({
      nickname,
      avatarId,
      birthYear,
      startLevel: age >= 9 ? 3 : 1,
      speakingEnabled,
      dyslexiaSupport,
    });
  };

  const handleAnswerPlacement = (isCorrect: boolean) => {
    const nextScore = isCorrect ? score + 1 : score;
    if (isCorrect) {
      soundService.playWordLight();
    } else {
      soundService.playGentleHint();
    }

    if (qIndex + 1 < PLACEMENT_QUESTIONS.length) {
      setScore(nextScore);
      setQIndex(qIndex + 1);
    } else {
      const startLevel: 1 | 2 | 3 = nextScore >= 3 ? 3 : nextScore === 2 ? 2 : 1;
      onCreateProfile({
        nickname,
        avatarId,
        birthYear,
        startLevel,
        speakingEnabled,
        dyslexiaSupport,
      });
    }
  };

  return (
    <div className="min-h-dvh w-full bg-gradient-to-b from-sky-100 via-amber-50/60 to-emerald-50 flex flex-col justify-between p-4 pt-[max(16px,env(safe-area-inset-top))] pb-[max(16px,env(safe-area-inset-bottom))] md:p-10">
      <header className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            WordCraft Island
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm md:text-base mt-0.5">
            האי שבו מילים באנגלית בונות ומאירות את העולם
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void soundService.playSoundCheck()}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 hover:bg-amber-200 font-bold text-xs sm:text-sm shadow-sm transition-colors whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4 text-amber-700" />
            <span>בדוק שמע</span>
          </button>

          <button
            onClick={onOpenParentArea}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 font-semibold text-xs sm:text-sm shadow-sm transition-colors whitespace-nowrap"
          >
            <Lock className="w-4 h-4 text-slate-500" />
            <span>אזור הורים</span>
          </button>
        </div>
      </header>

      <main className="max-w-4xl w-full mx-auto my-auto py-8">
        {!creating ? (
          <div className="bg-white/95 border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">מי משחק עכשיו?</h2>
                <p className="text-slate-500 text-sm mt-0.5">בחרו דמות כדי להיכנס לאי</p>
              </div>
              <button
                onClick={() => {
                  setCreating(true);
                  setStep('form');
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>פרופיל חדש</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {profiles.map((p) => {
                const av = AVATARS.find((a) => a.id === p.avatarId) || AVATARS[0];
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      soundService.playWordLight();
                      onSelectProfile(p.id);
                    }}
                    className="group text-right p-5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-sky-50 hover:border-sky-300 transition-all flex items-center gap-4"
                  >
                    <div className={`w-16 h-16 rounded-2xl border flex items-center justify-center shrink-0 ${av.bg}`}>
                      <WordIllustration iconKey={av.iconKey} size={44} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display text-xl font-bold text-slate-900 truncate">
                        {p.nickname}
                      </div>
                      <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 tabular-nums">
                        <span>רמה {p.currentLevel}</span>
                        <span>·</span>
                        <span>{p.xp} XP</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : step === 'form' ? (
          <form
            onSubmit={handleStartPlacement}
            className="bg-white/95 border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">יצירת דמות חדשה</h2>
                <p className="text-slate-500 text-sm">כינוי, דמות וגיל בלבד — ללא פרטים אישיים</p>
              </div>
              {profiles.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="text-sm font-semibold text-slate-600 hover:text-slate-900"
                >
                  חזרה לבחירה
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2">
                  כינוי במשחק
                </label>
                <input
                  type="text"
                  required
                  maxLength={18}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="לדוגמה: נועם או יעל"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-sky-500 focus:outline-none text-base bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2">
                  שנת לידה (להתאמת קצב)
                </label>
                <select
                  value={birthYear}
                  onChange={(e) => {
                    const y = Number(e.target.value);
                    setBirthYear(y);
                    const approxAge = new Date().getFullYear() - y;
                    setDyslexiaSupport(approxAge >= 9);
                    setSpeakingEnabled(approxAge >= 9);
                  }}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-sky-500 focus:outline-none text-base bg-white tabular-nums"
                >
                  {[2020, 2019, 2018, 2017, 2016, 2015].map((y) => (
                    <option key={y} value={y}>
                      {y} (גיל ~{new Date().getFullYear() - y})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">בחירת דמות</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarId(av.id)}
                    className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-2 ${
                      avatarId === av.id
                        ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-200'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className={`w-14 h-14 rounded-xl border flex items-center justify-center ${av.bg}`}>
                      <WordIllustration iconKey={av.iconKey} size={40} />
                    </div>
                    <span className="text-xs font-semibold text-slate-800">{av.labelHe}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dyslexiaSupport}
                  onChange={(e) => setDyslexiaSupport(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-sky-600"
                />
                <div className="text-sm">
                  <div className="font-semibold text-slate-800">מצב תמיכת קריאה מוגברת</div>
                  <div className="text-xs text-slate-500">גופן ברור יותר ומרווח מוגדל בין אותיות b/d/p/q</div>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={speakingEnabled}
                  onChange={(e) => setSpeakingEnabled(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-sky-600"
                />
                <div className="text-sm">
                  <div className="font-semibold text-slate-800">הפעלת תרגילי דיבור במיקרופון</div>
                  <div className="text-xs text-slate-500">אופציונלי — ניתן לדילוג בכל רגע ללא חסימה</div>
                </div>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleSkipPlacement}
                disabled={!nickname.trim()}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-sm disabled:opacity-50"
              >
                התחלה ישירה (ללא מבדק)
              </button>

              <button
                type="submit"
                disabled={!nickname.trim()}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-base shadow-sm disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>הרפתקת ההיכרות של טיקו (3 שאלות)</span>
                <ArrowRight className="w-4 h-4 rotate-180" />
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-white/95 border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <WordIllustration iconKey="lamp" size={40} />
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    מבדק ההרפתקה של טיקו ({qIndex + 1} / {PLACEMENT_QUESTIONS.length})
                  </h2>
                  <p className="text-slate-600 text-sm">
                    {PLACEMENT_QUESTIONS[qIndex].promptHe}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => soundService.speakEnglish(PLACEMENT_QUESTIONS[qIndex].spokenWord, true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-sm"
              >
                <Volume2 className="w-4 h-4" />
                <span>השמע מילה</span>
              </button>
            </div>

            {PLACEMENT_QUESTIONS[qIndex].showText && (
              <div dir="ltr" className="text-center py-4 bg-sky-50 rounded-2xl border border-sky-200">
                <span className="font-reading text-4xl font-bold text-sky-950">
                  {PLACEMENT_QUESTIONS[qIndex].spokenWord}
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {PLACEMENT_QUESTIONS[qIndex].options.map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => handleAnswerPlacement(opt.isCorrect)}
                  className="p-5 rounded-2xl border-2 border-slate-200 hover:border-sky-400 hover:bg-sky-50 transition-all flex flex-col items-center gap-3"
                >
                  <WordIllustration iconKey={opt.iconKey} size={72} />
                  {!PLACEMENT_QUESTIONS[qIndex].showText && (
                    <span dir="ltr" className="font-reading text-lg font-bold text-slate-800">
                      {opt.label}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                המטרה היא להתאים את נקודת הפתיחה הנכונה — אין טעויות!
              </span>
              <button
                type="button"
                onClick={handleSkipPlacement}
                className="underline hover:text-slate-800"
              >
                דלג להתחלה
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center text-xs text-slate-500">
        פרטיות מלאה: כל הנתונים נשמרים מקומית במכשיר · ללא פרסומות · ללא צ׳אט חיצוני
      </footer>
    </div>
  );
};
