import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FlaskConical,
  Mail,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { CURRICULUM_ITEMS } from '../content/words';
import { detectErrorPatterns } from '../core/learning/errorPatterns';
import { buildProgressMap, getFourAbilitySummary, toDateKey } from '../core/learning/mastery';
import { generateDailyEmailReport } from '../core/learning/reportGenerator';
import { runLearningEngineTests } from '../core/learning/tests';
import type { ChildProfile, FamilyState, LearningItem } from '../core/learning/types';
import { exportEventsCsv, exportFamilyJson } from '../services/storage';

interface ParentDashboardProps {
  family: FamilyState;
  onUpdateFamily: (updater: (prev: FamilyState) => FamilyState) => void;
  onResetAll: () => void;
  onBack: () => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  family,
  onUpdateFamily,
  onResetAll,
  onBack,
}) => {
  // Parent Gate: 4-digit PIN + Adult Arithmetic check (§2.2)
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [mathInput, setMathInput] = useState('');
  const [gateError, setGateError] = useState<string | null>(null);

  const [tab, setTab] = useState<'progress' | 'settings' | 'custom_words' | 'email' | 'tests'>(
    'progress'
  );
  const [selectedChildId, setSelectedChildId] = useState<string>(
    family.children[0]?.id || ''
  );

  // Custom word list form
  const [customInput, setCustomInput] = useState('rocket = טיל\nplanet = כוכב לכת');
  const [customStatus, setCustomStatus] = useState<string | null>(null);
  const [emailSentToast, setEmailSentToast] = useState<string | null>(null);

  const selectedChild =
    family.children.find((c) => c.id === selectedChildId) || family.children[0] || null;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput !== family.parentPin) {
      setGateError('קוד PIN שגוי (ברירת מחדל ראשונית: 1234).');
      return;
    }
    if (mathInput.trim() !== '141') {
      setGateError('תשובת אימות המבוגר (47 × 3) אינה נכונה.');
      return;
    }
    setGateError(null);
    setUnlocked(true);
  };

  const todayKey = toDateKey(Date.now());

  const childAnalytics = useMemo(() => {
    if (!selectedChild) return null;
    const allItems = [...CURRICULUM_ITEMS, ...(selectedChild.customWords || [])];
    const byId: Record<string, LearningItem> = {};
    for (const it of allItems) byId[it.id] = it;

    const events = family.events.filter((e) => e.profileId === selectedChild.id);
    const pMap = buildProgressMap(allItems, events);
    const summary = getFourAbilitySummary(allItems, pMap);
    const patterns = detectErrorPatterns(events, byId);

    const hardest = Object.values(pMap)
      .filter((p) => p.totalAttempts >= 1 && p.totalCorrect < p.totalAttempts)
      .sort((a, b) => a.totalCorrect / a.totalAttempts - b.totalCorrect / b.totalAttempts)
      .slice(0, 10)
      .map((p) => ({
        item: byId[p.itemId],
        accuracy: Math.round((p.totalCorrect / p.totalAttempts) * 100),
        attempts: p.totalAttempts,
      }))
      .filter((x) => Boolean(x.item));

    return { summary, patterns, hardest, totalEvents: events.length };
  }, [selectedChild, family.events]);

  const dailyReport = useMemo(() => {
    return generateDailyEmailReport({
      children: family.children,
      allItems: CURRICULUM_ITEMS,
      events: family.events,
      sessions: family.sessions,
      goal: family.goal,
      dateKey: todayKey,
      language: family.reportLanguage,
    });
  }, [family, todayKey]);

  const testResults = useMemo(() => {
    if (tab !== 'tests') return [];
    return runLearningEngineTests(CURRICULUM_ITEMS);
  }, [tab]);

  const handleAddCustomWords = () => {
    if (!selectedChild) return;
    const lines = customInput
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const parsed: LearningItem[] = [];
    for (const line of lines) {
      const [enRaw, heRaw] = line.split(/[=,:|-]/).map((s) => s.trim());
      if (!enRaw || !/^[A-Za-z\s]+$/.test(enRaw)) continue;
      const eng = enRaw.toLowerCase();
      parsed.push({
        id: `custom_${eng.replace(/\s+/g, '_')}`,
        english: eng,
        hebrew: heRaw || 'מילה מותאמת',
        ipa: `/${eng}/`,
        level: selectedChild.currentLevel,
        topic: 'custom',
        kind: 'word',
        phonics: ['custom'],
        phonemes: eng.split(''),
        confusables: [],
        example: `Look at the ${eng}.`,
        exampleHebrew: `הביטו על ${heRaw || eng}.`,
        funFact: 'Added from your family school word list!',
        funFactHebrew: 'נוסף מרשימת המילים המשפחתית מבית הספר!',
        iconKey: 'sight',
      });
    }

    if (parsed.length === 0) {
      setCustomStatus('לא זוהו מילים תקינות באנגלית. השתמשו בפורמט: word = תרגום');
      return;
    }

    onUpdateFamily((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === selectedChild.id
          ? {
              ...c,
              customWords: [
                ...(c.customWords || []).filter(
                  (old) => !parsed.some((n) => n.id === old.id)
                ),
                ...parsed,
              ],
            }
          : c
      ),
    }));
    setCustomStatus(`נוספו ${parsed.length} מילים לתור הלמידה של ${selectedChild.nickname}!`);
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen w-full bg-slate-100 flex items-center justify-center p-6">
        <form
          onSubmit={handleUnlock}
          className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-6 h-6 text-sky-600" />
              <h1 className="font-display text-2xl font-bold text-slate-900">כניסת הורים</h1>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="text-sm font-semibold text-slate-600 hover:text-slate-900"
            >
              חזרה למשחק
            </button>
          </div>

          <p className="text-sm text-slate-600">
            הגדרות, מגבלות זמן, דוחות וייצוא נתונים מוגנים בשער הורים.
          </p>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              קוד הורה (4 ספרות · ברירת מחדל 1234)
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 font-mono text-lg"
              placeholder="1234"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              אימות מבוגר: כמה זה <span dir="ltr" className="font-mono font-bold">47 × 3</span>?
            </label>
            <input
              type="number"
              value={mathInput}
              onChange={(e) => setMathInput(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 font-mono text-lg"
              placeholder="הזינו תשובה"
            />
          </div>

          {gateError && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
              {gateError}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold"
          >
            פתח אזור הורים
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold"
            >
              <ArrowRight className="w-4 h-4" />
              <span>חזרה לאי</span>
            </button>
            <h1 className="font-display text-xl md:text-2xl font-bold">
              לוח בקרה להורים — WordCraft Island
            </h1>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto">
            {(
              [
                ['progress', 'התקדמות ויכולות'],
                ['settings', 'מגבלות ויעדים'],
                ['custom_words', 'מילים מהבית'],
                ['email', 'דוח יומי במייל'],
                ['tests', 'בדיקות מנוע'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`px-3.5 py-2 rounded-xl text-xs md:text-sm font-bold whitespace-nowrap ${
                  tab === key
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        {family.children.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-slate-600">פרופיל נבחר:</span>
            {family.children.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedChildId(c.id)}
                className={`px-4 py-2 rounded-xl text-sm font-bold border ${
                  selectedChild?.id === c.id
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {c.nickname} (רמה {c.currentLevel})
              </button>
            ))}
          </div>
        )}

        {tab === 'progress' && selectedChild && childAnalytics && (
          <div className="space-y-6">
            {/* Four-Ability Breakdown (§5.3) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold">
                  פירוט לפי 4 יכולות נפרדות (ללא ערבוב זיהוי עם שליטה מלאה)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  מילה נחשבת מוכרת במלואה רק לאחר הצלחה ב-3 ימים נפרדים ובמשימת הפקה (איות/דיבור).
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 tabular-nums">
                {[
                  {
                    label: 'הבנה משמיעה (Recognition)',
                    val: childAnalytics.summary.recognitionKnown,
                    color: 'bg-sky-500',
                  },
                  {
                    label: 'קריאה ופענוח (Reading)',
                    val: childAnalytics.summary.readingKnown,
                    color: 'bg-emerald-500',
                  },
                  {
                    label: 'איות ודיבור (Production)',
                    val: childAnalytics.summary.productionKnown,
                    color: 'bg-amber-500',
                  },
                  {
                    label: 'שימוש במשפטים (Application)',
                    val: childAnalytics.summary.applicationKnown,
                    color: 'bg-indigo-500',
                  },
                ].map((ab) => (
                  <div key={ab.label} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-xs text-slate-600 font-semibold">{ab.label}</div>
                    <div className="font-display text-2xl font-extrabold text-slate-900 mt-1">
                      {ab.val}
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 mt-2 overflow-hidden">
                      <div
                        className={`h-full ${ab.color}`}
                        style={{
                          width: `${Math.min(100, Math.round((ab.val / 25) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Error Patterns (§5.9) & Hardest Items */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <h3 className="font-display text-lg font-bold">דפוסי טעויות שזוהו</h3>
                {childAnalytics.patterns.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    טרם זוהו דפוסי טעות חוזרים ({childAnalytics.totalEvents} תיעודי תרגול נצברו).
                  </p>
                ) : (
                  <div className="space-y-3">
                    {childAnalytics.patterns.map((p) => (
                      <div
                        key={p.patternId}
                        className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1"
                      >
                        <div className="font-bold text-sm text-amber-950">{p.titleHebrew}</div>
                        <div className="text-xs text-amber-900">{p.descriptionHebrew}</div>
                        <div dir="ltr" className="text-xs font-mono text-amber-800">
                          {p.examples.join(' · ')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <h3 className="font-display text-lg font-bold">מילים לחיזוק נוסף</h3>
                {childAnalytics.hardest.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    אין כרגע מילים עם אחוז שגיאות גבוה.
                  </p>
                ) : (
                  <div className="space-y-2 tabular-nums">
                    {childAnalytics.hardest.map((h) => (
                      <div
                        key={h.item.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                      >
                        <span dir="ltr" className="font-reading font-bold">
                          {h.item.english} ({h.item.hebrew})
                        </span>
                        <span className="text-xs text-slate-600">
                          {h.accuracy}% דיוק · {h.attempts} ניסיונות
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <div className="space-y-6">
            {selectedChild && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold">
                  הגדרות עבור {selectedChild.nickname}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      רמת למידה (1–6)
                    </label>
                    <select
                      value={selectedChild.currentLevel}
                      onChange={(e) => {
                        const lvl = Number(e.target.value) as ChildProfile['currentLevel'];
                        onUpdateFamily((prev) => ({
                          ...prev,
                          children: prev.children.map((c) =>
                            c.id === selectedChild.id ? { ...c, currentLevel: lvl } : c
                          ),
                        }));
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    >
                      {[1, 2, 3, 4, 5, 6].map((l) => (
                        <option key={l} value={l}>
                          רמה {l}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      מגבלת דקות יומית
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={120}
                      value={selectedChild.dailyLimitMinutes}
                      onChange={(e) => {
                        const mins = Math.max(5, Number(e.target.value));
                        onUpdateFamily((prev) => ({
                          ...prev,
                          children: prev.children.map((c) =>
                            c.id === selectedChild.id ? { ...c, dailyLimitMinutes: mins } : c
                          ),
                        }));
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm tabular-nums"
                    />
                  </div>

                  <div className="flex flex-col justify-end gap-2">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedChild.dyslexiaSupport}
                        onChange={(e) => {
                          const v = e.target.checked;
                          onUpdateFamily((prev) => ({
                            ...prev,
                            children: prev.children.map((c) =>
                              c.id === selectedChild.id ? { ...c, dyslexiaSupport: v } : c
                            ),
                          }));
                        }}
                      />
                      <span>תמיכת קריאה (גופן ומרווח מוגדל)</span>
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedChild.speakingEnabled}
                        onChange={(e) => {
                          const v = e.target.checked;
                          onUpdateFamily((prev) => ({
                            ...prev,
                            children: prev.children.map((c) =>
                              c.id === selectedChild.id ? { ...c, speakingEnabled: v } : c
                            ),
                          }));
                        }}
                      />
                      <span>הפעלת תרגילי דיבור במיקרופון</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold">יעד פרס אמיתי ומשפחה</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    כותרת היעד לילד
                  </label>
                  <input
                    type="text"
                    value={family.goal.titleHebrew}
                    onChange={(e) =>
                      onUpdateFamily((prev) => ({
                        ...prev,
                        goal: { ...prev.goal, titleHebrew: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    מספר מילים מוכרות ליעד
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={500}
                    value={family.goal.targetMasteredWords}
                    onChange={(e) =>
                      onUpdateFamily((prev) => ({
                        ...prev,
                        goal: {
                          ...prev.goal,
                          targetMasteredWords: Math.max(5, Number(e.target.value)),
                        },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    קוד PIN הורים (4 ספרות)
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={family.parentPin}
                    onChange={(e) =>
                      onUpdateFamily((prev) => ({ ...prev, parentPin: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-200">
                <button
                  onClick={() =>
                    downloadFile(
                      exportFamilyJson(family),
                      `wordcraft_backup_${todayKey}.json`,
                      'application/json'
                    )
                  }
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 text-white font-semibold text-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>ייצוא נתונים JSON</span>
                </button>
                <button
                  onClick={() =>
                    downloadFile(
                      exportEventsCsv(family),
                      `wordcraft_events_${todayKey}.csv`,
                      'text/csv'
                    )
                  }
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 text-white font-semibold text-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>ייצוא אירועים CSV</span>
                </button>
                <button
                  onClick={onResetAll}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>מחיקת כל נתוני המשפחה</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'custom_words' && selectedChild && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">
              הוספת רשימת מילים מביה״ס עבור {selectedChild.nickname}
            </h2>
            <p className="text-sm text-slate-600">
              הדביקו שורה לכל מילה בפורמט <span dir="ltr" className="font-mono">english = עברית</span> והן ייכנסו מיד למערכת החזרה המרווחת.
            </p>
            <textarea
              dir="ltr"
              rows={5}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              className="w-full p-4 rounded-xl border border-slate-300 font-mono text-sm"
            />
            <div className="flex items-center gap-3">
              <button
                onClick={handleAddCustomWords}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm"
              >
                <Plus className="w-4 h-4" />
                <span>הוסף לרשימת הילד</span>
              </button>
              {customStatus && <span className="text-sm font-semibold text-emerald-700">{customStatus}</span>}
            </div>
          </div>
        )}

        {tab === 'email' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold">
                  תצוגה מקדימה של דוח המייל היומי ({dailyReport.subject})
                </h2>
                <p className="text-xs text-slate-500">
                  מופק דטרמיניסטית מיומן הלמידה · ללא פיקסלי מעקב · גרסת RTL עברית ואנגלית
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={family.reportLanguage}
                  onChange={(e) =>
                    onUpdateFamily((prev) => ({
                      ...prev,
                      reportLanguage: e.target.value as 'he' | 'en',
                    }))
                  }
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
                >
                  <option value="he">עברית (RTL)</option>
                  <option value="en">English (LTR)</option>
                </select>
                <button
                  onClick={() =>
                    setEmailSentToast(
                      `נוצר דוח בדיקה עבור ${family.parentEmail} (ראו תצוגה מקדימה וטקסט למטה).`
                    )
                  }
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-sm"
                >
                  <Mail className="w-4 h-4" />
                  <span>הפק דוח בדיקה עכשיו</span>
                </button>
              </div>
            </div>

            {emailSentToast && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">
                {emailSentToast}
              </div>
            )}

            <iframe
              title="Daily Report Preview"
              srcDoc={dailyReport.html}
              className="w-full h-[520px] rounded-xl border border-slate-200 bg-slate-100"
            />

            <details className="text-xs text-slate-600">
              <summary className="cursor-pointer font-semibold">צפייה בגרסת Plain-Text fallback</summary>
              <pre className="mt-2 p-4 rounded-xl bg-slate-900 text-slate-100 overflow-x-auto whitespace-pre-wrap">
                {dailyReport.plainText}
              </pre>
            </details>
          </div>
        )}

        {tab === 'tests' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-sky-600" />
              <h2 className="font-display text-lg font-bold">
                חבילת בדיקות אוטומטיות למנוע הלמידה (סעיף 11.1)
              </h2>
            </div>
            <div className="space-y-2.5">
              {testResults.map((t) => (
                <div
                  key={t.name}
                  className={`p-4 rounded-xl border flex items-start justify-between gap-4 ${
                    t.passed ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'
                  }`}
                >
                  <div>
                    <div className="font-bold text-sm text-slate-900">{t.name}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{t.details}</div>
                  </div>
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-800 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    {t.passed ? 'PASS' : 'FAIL'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
