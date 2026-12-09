import React, { useMemo, useState } from 'react';
import { Award, Flame, Map, Search, Volume2, X } from 'lucide-react';
import { ACHIEVEMENTS } from '../../content/quests';
import type {
  ChildProfile,
  FamilyGoal,
  ItemProgress,
  LearningItem,
} from '../../core/learning/types';
import { soundService } from '../../services/audio';
import { WordIllustration } from '../components/WordIllustration';

interface WordexModalProps {
  items: LearningItem[];
  progressMap: Record<string, ItemProgress>;
  profile: ChildProfile;
  goal: FamilyGoal;
  knownCount: number;
  onClose: () => void;
}

export const WordexModal: React.FC<WordexModalProps> = ({
  items,
  progressMap,
  profile,
  goal,
  knownCount,
  onClose,
}) => {
  const [tab, setTab] = useState<'cards' | 'lanterns' | 'trophies'>('cards');
  const [flippedId, setFlippedId] = useState<string | null>(null);
  const [levelFilter, setLevelFilter] = useState<'all' | 1 | 2 | 3 | 4 | 5 | 6>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const combinedItems = useMemo(
    () => [...items, ...(profile.customWords || [])],
    [items, profile.customWords]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return combinedItems.filter((it) => {
      if (levelFilter !== 'all' && it.level !== levelFilter) return false;
      if (!q) return true;
      return it.english.toLowerCase().includes(q) || it.hebrew.includes(q);
    });
  }, [combinedItems, levelFilter, searchQuery]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))]">
      <div className="w-full max-w-4xl max-h-[90dvh] bg-white rounded-3xl border border-slate-200 shadow-xl flex flex-col overflow-hidden animate-pop">
        <div className="px-4 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              onClick={() => setTab('cards')}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                tab === 'cards' ? 'bg-sky-600 text-white' : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              אלבום מילים (Wordex)
            </button>
            <button
              onClick={() => setTab('lanterns')}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                tab === 'lanterns' ? 'bg-amber-500 text-white' : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              פנסים ומפת יעד
            </button>
            <button
              onClick={() => setTab('trophies')}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                tab === 'trophies' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              מדף גביעים
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {tab === 'cards' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {(['all', 1, 2, 3, 4, 5, 6] as const).map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setLevelFilter(lvl)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                        levelFilter === lvl
                          ? 'bg-sky-600 text-white'
                          : 'bg-white text-slate-700 border border-slate-200'
                      }`}
                    >
                      {lvl === 'all' ? `הכל (${combinedItems.length})` : `רמה ${lvl}`}
                    </button>
                  ))}
                </div>
                <div className="relative min-w-[180px]">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="חפשו מילה בעברית או באנגלית..."
                    className="w-full bg-white border border-slate-200 rounded-xl pr-9 pl-3 py-1.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredItems.map((item) => {
                const prog = progressMap[item.id];
                const stage = prog?.stage || 'new';
                const tierColor =
                  stage === 'mastered'
                    ? 'border-amber-400 bg-amber-50/70'
                    : stage === 'known'
                    ? 'border-slate-300 bg-slate-50'
                    : stage === 'learning' || stage === 'introduced'
                    ? 'border-orange-300 bg-orange-50/50'
                    : 'border-slate-200 bg-white opacity-75';

                const isFlipped = flippedId === item.id;
                const tierLabel =
                  stage === 'mastered'
                    ? 'זהב'
                    : stage === 'known'
                    ? 'כסף'
                    : stage === 'learning' || stage === 'introduced'
                    ? 'ארד'
                    : 'חדש';

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      soundService.playCardFlip();
                      soundService.speakEnglish(item.english);
                      setFlippedId(isFlipped ? null : item.id);
                    }}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all hover:shadow-sm ${tierColor}`}
                  >
                    {!isFlipped ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>דרגה: {tierLabel}</span>
                          <span>רמה {item.level}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <WordIllustration iconKey={item.iconKey} size={56} />
                          <div>
                            <div dir="ltr" className="font-reading text-xl font-bold text-slate-900">
                              {item.english}
                            </div>
                            <div className="text-sm text-slate-600">{item.hebrew}</div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-200/70">
                          <span>לחצו להפיכת הכרטיסייה</span>
                          <Volume2 className="w-4 h-4 text-sky-600" />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 text-sm">
                        <div className="font-bold text-slate-900" dir="ltr">
                          {item.example}
                        </div>
                        <div className="text-slate-600 text-xs">{item.exampleHebrew}</div>
                        <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                          {item.funFactHebrew}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                          <span>הבנה: {prog?.abilities.recognition.correct || 0}</span>
                          <span>קריאה: {prog?.abilities.reading.correct || 0}</span>
                          <span>איות: {prog?.abilities.production.correct || 0}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              </div>
            </>
          )}

          {tab === 'lanterns' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 space-y-4">
                <div className="flex items-center gap-3">
                  <Flame className="w-6 h-6 text-amber-600" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      הפנסים של השבוע (4 פנסים = תיבת בונוס!)
                    </h3>
                    <p className="text-sm text-slate-600">
                      כל יום שבו משחקים מדליק פנס. ימים בלי משחק נשארים רגועים — שום התקדמות לא נמחקת!
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {Array.from({ length: 7 }).map((_, i) => {
                    const lit = i < Math.min(7, profile.lanternsLitDates.length);
                    return (
                      <div
                        key={i}
                        className={`h-20 rounded-2xl border flex flex-col items-center justify-center gap-1 ${
                          lit
                            ? 'bg-amber-200 border-amber-400 text-amber-950'
                            : 'bg-white border-slate-200 text-slate-400'
                        }`}
                      >
                        <WordIllustration iconKey="lamp" size={32} />
                        <span className="text-xs font-bold tabular-nums">יום {i + 1}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-sky-50 border border-sky-200 space-y-3">
                <div className="flex items-center gap-3">
                  <Map className="w-6 h-6 text-sky-700" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      מפת האוצר המשפחתית: {goal.titleHebrew}
                    </h3>
                    <p className="text-sm text-slate-600">{goal.rewardTextHebrew}</p>
                  </div>
                </div>
                <div className="h-4 rounded-full bg-white border border-sky-200 overflow-hidden">
                  <div
                    className="h-full bg-sky-600 transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((knownCount / Math.max(1, goal.targetMasteredWords)) * 100)
                      )}%`,
                    }}
                  />
                </div>
                <div className="text-xs font-bold text-sky-900 tabular-nums">
                  {knownCount} מתוך {goal.targetMasteredWords} מילים מוכרות
                </div>
              </div>
            </div>
          )}

          {tab === 'trophies' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = profile.achievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`p-4 rounded-2xl border flex items-center gap-4 ${
                      unlocked
                        ? 'bg-emerald-50 border-emerald-300'
                        : 'bg-slate-50 border-slate-200 opacity-60'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        unlocked ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      <Award className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-display font-bold text-slate-900">
                        {ach.titleHebrew}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">{ach.descriptionHebrew}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
