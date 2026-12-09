import { formatMixedBidiText } from './bidi';
import { detectErrorPatterns } from './errorPatterns';
import { buildProgressMap, DAY_MS, getFourAbilitySummary, toDateKey } from './mastery';
import type {
  ChildProfile,
  FamilyGoal,
  LearningEvent,
  LearningItem,
  SessionSummary,
} from './types';

export interface ChildDailyReportData {
  profile: ChildProfile;
  dateKey: string;
  minutesPlayed: number;
  sessionsCount: number;
  newWordsCount: number;
  knownOrMasteredCount: number;
  accuracyPercent: number;
  itemsReviewedCount: number;
  wins: string[];
  struggles: string[];
  parentSuggestion: string;
  inactiveDays: number;
  goalProgressText: string;
}

export interface GeneratedFamilyReport {
  dateKey: string;
  language: 'he' | 'en';
  subject: string;
  html: string;
  plainText: string;
  childrenReports: ChildDailyReportData[];
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildChildDailyReportData(
  profile: ChildProfile,
  allItems: readonly LearningItem[],
  allEvents: readonly LearningEvent[],
  sessions: readonly SessionSummary[],
  goal: FamilyGoal,
  dateKey: string,
  language: 'he' | 'en',
  nowMs: number
): ChildDailyReportData {
  const items = [...allItems, ...(profile.customWords || [])];
  const itemsById: Record<string, LearningItem> = {};
  for (const it of items) itemsById[it.id] = it;

  const childEvents = allEvents.filter((e) => e.profileId === profile.id);
  const todayEvents = childEvents.filter((e) => toDateKey(e.timestamp) === dateKey);
  const todaySessions = sessions.filter(
    (s) => s.profileId === profile.id && s.dateKey === dateKey
  );

  const minutesPlayed =
    todaySessions.reduce((sum, s) => sum + s.durationMinutes, 0) ||
    (profile.lastPlayDate === dateKey ? profile.todayMinutesPlayed : 0);

  const progressMap = buildProgressMap(items, childEvents, nowMs);
  const abilitySummary = getFourAbilitySummary(items, progressMap);

  const uniqueReviewed = new Set(todayEvents.map((e) => e.itemId));
  const correctToday = todayEvents.filter((e) => e.correct).length;
  const accuracyPercent =
    todayEvents.length > 0 ? Math.round((correctToday / todayEvents.length) * 100) : 0;

  let newWordsCount = 0;
  for (const itemId of uniqueReviewed) {
    const p = progressMap[itemId];
    if (p && p.introducedAt !== null && toDateKey(p.introducedAt) === dateKey) {
      newWordsCount += 1;
    }
  }

  // Days since last activity
  const lastEventTs =
    childEvents.length > 0
      ? Math.max(...childEvents.map((e) => e.timestamp))
      : profile.createdAt;
  const inactiveDays = Math.max(0, Math.floor((nowMs - lastEventTs) / DAY_MS));

  // Detect error patterns
  const patterns = detectErrorPatterns(childEvents, itemsById);

  // Wins
  const wins: string[] = [];
  const masteredToday = Array.from(uniqueReviewed)
    .map((id) => itemsById[id]?.english)
    .filter(Boolean)
    .slice(0, 3);

  if (language === 'he') {
    if (masteredToday.length > 0) {
      wins.push(
        formatMixedBidiText(
          `תרגול ממוקד של ${masteredToday.join(', ')} עם ${accuracyPercent}% דיוק.`
        )
      );
    }
    if (profile.bridgeBuilt) {
      wins.push('בנה את הגשר של קפטן מירה בעזרת הוראות מיקום באנגלית.');
    }
    if (profile.petUnlocked) {
      wins.push(
        formatMixedBidiText(
          `אימץ את חיית המחמד ${profile.petName} והשלים ${profile.completedQuests.length} משימות.`
        )
      );
    }
    if (wins.length === 0) {
      wins.push(
        `זיהוי שמיעתי של ${abilitySummary.recognitionKnown} מילים וקריאה של ${abilitySummary.readingKnown} מילים.`
      );
    }
  } else {
    if (masteredToday.length > 0) {
      wins.push(`Practiced ${masteredToday.join(', ')} with ${accuracyPercent}% accuracy.`);
    }
    if (profile.bridgeBuilt) {
      wins.push("Built Captain Mira's bridge using English spatial instructions.");
    }
    if (wins.length === 0) {
      wins.push(
        `Recognizes ${abilitySummary.recognitionKnown} words by audio and reads ${abilitySummary.readingKnown} words.`
      );
    }
  }

  // Struggles (up to 5)
  const struggles: string[] = [];
  for (const p of patterns.slice(0, 3)) {
    const ex = p.examples[0] ? ` (${p.examples[0]})` : '';
    struggles.push(
      language === 'he'
        ? formatMixedBidiText(`${p.titleHebrew}${ex}`)
        : `${p.titleEnglish}${ex}`
    );
  }
  const hardItems = Object.values(progressMap)
    .filter((p) => p.totalAttempts >= 2 && p.totalCorrect / p.totalAttempts < 0.6)
    .sort((a, b) => a.totalCorrect / a.totalAttempts - b.totalCorrect / b.totalAttempts)
    .slice(0, Math.max(0, 5 - struggles.length));

  for (const h of hardItems) {
    const item = itemsById[h.itemId];
    if (!item) continue;
    const acc = Math.round((h.totalCorrect / h.totalAttempts) * 100);
    struggles.push(
      language === 'he'
        ? formatMixedBidiText(`המילה ${item.english} (${item.hebrew}) — ${acc}% הצלחה`)
        : `${item.english} (${item.hebrew}) — ${acc}% accuracy`
    );
  }

  // Concrete 2-minute offline suggestion
  let parentSuggestion =
    language === 'he'
      ? 'שחקו בבית משחק "מצא צבע": בקשו למצוא 3 חפצים בצבע red או blue תוך 2 דקות.'
      : 'Play a 2-minute home treasure hunt: find 3 objects that are red or blue.';

  if (patterns.some((p) => p.patternId === 'dropped_digraph')) {
    parentSuggestion =
      language === 'he'
        ? formatMixedBidiText(
            'פעילות ביתית של 2 דקות: בקשו למצוא 3 חפצים בבית שמתחילים בצליל sh (כמו shoe, shirt, shelf).'
          )
        : '2-minute offline activity: find 3 objects at home starting with the "sh" sound (shoe, shirt, shelf).';
  } else if (patterns.some((p) => p.patternId === 'b_d_reversal')) {
    parentSuggestion =
      language === 'he'
        ? formatMixedBidiText(
            'טיפ קצר של 2 דקות: הראו את טריק ה-"bed" עם שתי כפות הידיים (יד שמאל b, יד ימין d).'
          )
        : '2-minute trick: make the word "bed" with thumbs-up fists (left hand = b, right hand = d).';
  }

  const goalProgressText =
    language === 'he'
      ? `${abilitySummary.fullyKnownWords} מתוך ${goal.targetMasteredWords} מילים ליעד "${goal.titleHebrew}"`
      : `${abilitySummary.fullyKnownWords} / ${goal.targetMasteredWords} words toward "${goal.titleEnglish}"`;

  return {
    profile,
    dateKey,
    minutesPlayed,
    sessionsCount: todaySessions.length || (minutesPlayed > 0 ? 1 : 0),
    newWordsCount,
    knownOrMasteredCount: abilitySummary.fullyKnownWords,
    accuracyPercent,
    itemsReviewedCount: uniqueReviewed.size,
    wins,
    struggles,
    parentSuggestion,
    inactiveDays,
    goalProgressText,
  };
}

/**
 * Generates an idempotent, responsive HTML + plain-text daily email report (§8.3).
 * Uses zero external images or tracking pixels.
 */
export function generateDailyEmailReport(params: {
  children: readonly ChildProfile[];
  allItems: readonly LearningItem[];
  events: readonly LearningEvent[];
  sessions: readonly SessionSummary[];
  goal: FamilyGoal;
  dateKey: string;
  language: 'he' | 'en';
  nowMs?: number;
}): GeneratedFamilyReport {
  const {
    children,
    allItems,
    events,
    sessions,
    goal,
    dateKey,
    language,
    nowMs = Date.now(),
  } = params;

  const reports = children.map((c) =>
    buildChildDailyReportData(
      c,
      allItems,
      events,
      sessions,
      goal,
      dateKey,
      language,
      nowMs
    )
  );

  const isHe = language === 'he';
  const subject = isHe
    ? `דוח WordCraft Island יומי — ${dateKey}`
    : `WordCraft Island Daily Report — ${dateKey}`;

  const sectionsHtml = reports
    .map((r) => {
      const headline = isHe
        ? `${r.profile.nickname} שיחק/ה ${r.minutesPlayed} דקות ולמד/ה ${r.newWordsCount} מילים חדשות.`
        : `${r.profile.nickname} played ${r.minutesPlayed} minutes and learned ${r.newWordsCount} new words.`;

      const absenceNote =
        r.inactiveDays >= 3
          ? `<p style="color:#475569;font-size:13px;background:#f8fafc;padding:10px 12px;border-radius:8px;border:1px solid #e2e8f0;">${
              isHe
                ? `${escapeHtml(r.profile.nickname)} לא שיחק/ה ב-${r.inactiveDays} הימים האחרונים. הכל נשמר ומחכה להמשך כשיבוא החשק.`
                : `${escapeHtml(r.profile.nickname)} has not played in ${r.inactiveDays} days. Progress is safely waiting whenever they feel ready.`
            }</p>`
          : '';

      const allItemsChild = [...allItems, ...(r.profile.customWords || [])];
      const childEvents = events.filter((e) => e.profileId === r.profile.id);
      const ab = getFourAbilitySummary(
        allItemsChild,
        buildProgressMap(allItemsChild, childEvents, nowMs)
      );
      const maxBar = Math.max(10, ab.recognitionKnown, ab.readingKnown, ab.productionKnown, ab.applicationKnown);

      const barRow = (label: string, val: number, color: string) => {
        const pct = Math.min(100, Math.round((val / maxBar) * 100));
        return `<div style="margin:6px 0;">
          <div style="display:flex;justify-content:space-between;font-size:12px;color:#334155;margin-bottom:2px;">
            <span>${escapeHtml(label)}</span><strong>${val}</strong>
          </div>
          <div style="height:8px;background:#e2e8f0;border-radius:4px;overflow:hidden;">
            <div style="height:8px;width:${pct}%;background:${color};"></div>
          </div>
        </div>`;
      };

      return `
      <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:20px;margin-bottom:16px;">
        <h2 style="margin:0 0 8px 0;font-size:18px;color:#0f172a;">${escapeHtml(r.profile.nickname)}</h2>
        <p style="margin:0 0 14px 0;font-size:15px;font-weight:600;color:#0369a1;">${escapeHtml(headline)}</p>
        ${absenceNote}
        <table style="width:100%;border-collapse:collapse;margin-bottom:14px;font-size:13px;">
          <tr>
            <td style="padding:8px;background:#f8fafc;border:1px solid #e2e8f0;">${isHe ? 'דקות' : 'Minutes'}: <strong>${r.minutesPlayed}</strong></td>
            <td style="padding:8px;background:#f8fafc;border:1px solid #e2e8f0;">${isHe ? 'מילים חדשות' : 'New words'}: <strong>${r.newWordsCount}</strong></td>
            <td style="padding:8px;background:#f8fafc;border:1px solid #e2e8f0;">${isHe ? 'דיוק' : 'Accuracy'}: <strong>${r.accuracyPercent}%</strong></td>
            <td style="padding:8px;background:#f8fafc;border:1px solid #e2e8f0;">${isHe ? 'מילים מוכרות' : 'Known words'}: <strong>${r.knownOrMasteredCount}</strong></td>
          </tr>
        </table>
        <div style="margin-bottom:14px;">
          <strong style="font-size:13px;color:#0f172a;">${isHe ? 'ארבע היכולות (נמדדות בנפרד)' : 'Four Abilities (Tracked Separately)'}</strong>
          ${barRow(isHe ? 'הבנה משמיעה (Recognition)' : 'Listening Recognition', ab.recognitionKnown, '#0ea5e9')}
          ${barRow(isHe ? 'קריאה (Reading)' : 'Reading', ab.readingKnown, '#10b981')}
          ${barRow(isHe ? 'איות ודיבור (Production)' : 'Spelling & Speaking', ab.productionKnown, '#f59e0b')}
          ${barRow(isHe ? 'שימוש במשפטים (Application)' : 'Sentence Application', ab.applicationKnown, '#6366f1')}
        </div>
        <div style="margin-bottom:10px;">
          <strong style="font-size:13px;color:#059669;">${isHe ? 'מה הלך מצוין:' : 'What went well:'}</strong>
          <ul style="margin:4px 0 0 0;padding-${isHe ? 'right' : 'left'}:18px;font-size:13px;color:#334155;">
            ${r.wins.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}
          </ul>
        </div>
        ${
          r.struggles.length > 0
            ? `<div style="margin-bottom:10px;">
          <strong style="font-size:13px;color:#b45309;">${isHe ? 'מה דורש עוד חיזוק:' : 'What was challenging:'}</strong>
          <ul style="margin:4px 0 0 0;padding-${isHe ? 'right' : 'left'}:18px;font-size:13px;color:#334155;">
            ${r.struggles.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ul>
        </div>`
            : ''
        }
        <p style="margin:10px 0 6px 0;font-size:13px;background:#f0fdf4;border:1px solid #bbf7d0;padding:10px;border-radius:8px;color:#166534;">
          <strong>${isHe ? 'הצעה להורה (2 דקות):' : '2-minute parent idea:'}</strong> ${escapeHtml(r.parentSuggestion)}
        </p>
        <p style="margin:6px 0 0 0;font-size:12px;color:#475569;">${escapeHtml(r.goalProgressText)}</p>
      </div>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="${language}" dir="${isHe ? 'rtl' : 'ltr'}">
<body style="margin:0;padding:20px;background:#f1f5f9;font-family:Heebo,Arial,sans-serif;color:#0f172a;">
  <div style="max-width:620px;margin:0 auto;">
    <h1 style="font-size:20px;margin:0 0 12px 0;color:#0f172a;">${escapeHtml(subject)}</h1>
    ${sectionsHtml}
  </div>
</body>
</html>`;

  const plainText = reports
    .map((r) => {
      const lines = [
        `=== ${r.profile.nickname} (${r.dateKey}) ===`,
        isHe
          ? `${r.profile.nickname} שיחק/ה ${r.minutesPlayed} דקות, ${r.newWordsCount} מילים חדשות, דיוק ${r.accuracyPercent}%.`
          : `${r.profile.nickname} played ${r.minutesPlayed} min, ${r.newWordsCount} new words, ${r.accuracyPercent}% accuracy.`,
        ...r.wins.map((w) => `+ ${w}`),
        ...r.struggles.map((s) => `- ${s}`),
        `* ${r.parentSuggestion}`,
        `> ${r.goalProgressText}`,
      ];
      return lines.join('\n');
    })
    .join('\n\n');

  return {
    dateKey,
    language,
    subject,
    html,
    plainText,
    childrenReports: reports,
  };
}
