import wordsJson from '../content/words.json';
import { LearningEngine } from '../core/learning/engine';
import { detectPatterns, PATTERN_TEXT_HE } from '../core/learning/errorPatterns';
import { dayKey } from '../core/learning/mastery';
import type { Ability, WordItem } from '../core/learning/types';
import type { FamilySave, ProfileSave } from '../services/storage';
import { deleteProfile, levelFromXp, loadProfile, newProfile, saveFamily, saveProfile } from '../services/storage';
import { btn, clear, en, h } from './dom';

const WORDS = wordsJson as WordItem[];

/** 4-digit keypad. Resolves the entered code, or null if cancelled. */
function keypad(host: HTMLElement, title: string, sub = ''): Promise<string | null> {
  return new Promise((resolve) => {
    let code = '';
    const boxes = [0, 1, 2, 3].map(() => h('span'));
    const draw = () => boxes.forEach((b, i) => (b.textContent = i < code.length ? '●' : ''));
    const keys = h('div.keypad');
    const done = (v: string | null) => {
      ov.remove();
      resolve(v);
    };
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✕'].forEach((k) =>
      keys.append(
        btn(k, () => {
          if (k === '✕') return done(null);
          if (k === '⌫') code = code.slice(0, -1);
          else if (code.length < 4) code += k;
          draw();
          if (code.length === 4) setTimeout(() => done(code), 150);
        }, 'small'),
      ),
    );
    const ov = h('div.overlay', null, h('div.panel', { style: { width: 'min(420px, 94vw)' } }, h('h2', null, title), sub ? h('div.sub', null, sub) : null, h('div.pin', null, ...boxes), keys));
    ov.style.zIndex = '60';
    host.append(ov);
  });
}

/** Simple adult check (spec 2.2): a multiplication a 7-year-old is unlikely to solve. */
async function adultCheck(host: HTMLElement): Promise<boolean> {
  const a = 12 + Math.floor(Math.random() * 40), b = 3 + Math.floor(Math.random() * 6);
  return new Promise((resolve) => {
    const input = h('input', { type: 'number', inputmode: 'numeric', style: { fontSize: '30px', width: '160px', textAlign: 'center' } }) as HTMLInputElement;
    const ov = h(
      'div.overlay',
      null,
      h(
        'div.panel',
        { style: { width: 'min(460px, 94vw)' } },
        h('h2', null, 'בדיקת מבוגר'),
        h('div.sub', null, `כמה זה ${a} × ${b}?`),
        input,
        h('div.opts', { style: { marginTop: '14px' } }, btn('ביטול', () => (ov.remove(), resolve(false))), btn('אישור', () => (ov.remove(), resolve(Number(input.value) === a * b)), 'primary')),
      ),
    );
    ov.style.zIndex = '60';
    host.append(ov);
    setTimeout(() => input.focus(), 50);
  });
}

/** Parent gate: adult check, then PIN (set on first use). */
export async function parentGate(host: HTMLElement, family: FamilySave): Promise<boolean> {
  if (!(await adultCheck(host))) return false;
  if (!family.pin) {
    const p1 = await keypad(host, 'בחרו קוד הורים', '4 ספרות');
    if (!p1) return false;
    const p2 = await keypad(host, 'הקלידו שוב את הקוד');
    if (p1 !== p2) return false;
    family.pin = p1;
    saveFamily(family);
    return true;
  }
  const p = await keypad(host, 'קוד הורים');
  return p === family.pin;
}

const ABILITY_HE: Record<Ability, string> = { recognition: 'הבנת הנשמע (מזהה)', reading: 'קריאה', production: 'איות', application: 'שימוש במשפט' };

function minutesByDay(save: ProfileSave, days = 7) {
  const out: { label: string; min: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    out.push({ label: `${d.getDate()}/${d.getMonth() + 1}`, min: Math.round((save.playSeconds[dayKey(d.getTime())] ?? 0) / 60) });
  }
  return out;
}

/** Parent area: progress per child and settings. */
export function parentArea(host: HTMLElement, family: FamilySave, onChange: () => void, onAddChild: () => void) {
  const ov = h('div.overlay');
  ov.style.zIndex = '55';
  const panel = h('div.panel.parent', { style: { width: 'min(980px, 96vw)' } });
  ov.append(panel);
  host.append(ov);
  let current = family.profiles[0]?.id ?? null;

  const draw = () => {
    clear(panel);
    panel.append(btn('✕ סגירה', () => (ov.remove(), onChange()), 'small ghost close'), h('h2', null, 'אזור הורים'));
    const tabs = h('div.row');
    family.profiles.forEach((p) => tabs.append(btn(`${p.avatar} ${p.name}`, () => ((current = p.id), draw()), `small ${p.id === current ? 'primary' : ''}`)));
    tabs.append(btn('＋ שחקן חדש', () => (ov.remove(), onAddChild()), 'small'));
    panel.append(tabs);
    const save = current ? loadProfile(current) : null;
    if (!save) {
      panel.append(h('p', null, 'עדיין אין שחקנים.'));
      return;
    }
    const eng = new LearningEngine(WORDS, save.learner);
    const known = eng.knownByAbility();
    const states = eng.countByState();
    const today = Math.round((save.playSeconds[dayKey(Date.now())] ?? 0) / 60);
    const acc = eng.accuracy();
    const lvl = levelFromXp(save.xp);

    panel.append(
      h('h3', null, `${save.meta.avatar} ${save.meta.name}`),
      h(
        'div.row',
        null,
        h('div.stat', null, 'דקות היום', h('b', null, String(today))),
        h('div.stat', null, 'מילים שנפגשו', h('b', null, String(states.introduced + states.learning + states.known + states.mastered))),
        h('div.stat', null, 'יודע/ת', h('b', null, String(states.known + states.mastered))),
        h('div.stat', null, 'שולט/ת (אחרי 14 יום)', h('b', null, String(states.mastered))),
        h('div.stat', null, 'דיוק בניסיון ראשון', h('b', null, acc.n ? `${Math.round(acc.acc * 100)}%` : '—')),
        h('div.stat', null, 'רמת משחק', h('b', null, String(lvl.level))),
      ),
      h('h3', null, 'מילים לפי יכולת'),
      h('div.sub', null, 'מילה נחשבת "ידועה" ביכולת מסוימת אחרי תשובה נכונה בלי רמזים ב-3 ימים שונים.'),
      h('div.row', null, ...(Object.keys(known) as Ability[]).map((a) => h('div.stat', null, ABILITY_HE[a], h('b', null, String(known[a]))))),
      h('h3', null, 'זמן משחק – 7 ימים אחרונים'),
    );
    const mins = minutesByDay(save);
    const max = Math.max(10, ...mins.map((m) => m.min));
    panel.append(h('div.bars', { style: { marginBottom: '26px' } }, ...mins.map((m) => h('div', { style: { height: `${Math.max(3, (m.min / max) * 90)}px` } }, h('span', null, `${m.label} · ${m.min}`)))));

    const hard = eng.hardestItems(6);
    panel.append(h('h3', null, 'מה עוד קשה'));
    panel.append(hard.length ? h('ul', null, ...hard.map((x) => h('li', null, `${x.word.emoji} `, en(x.word.en), ` (${x.word.he}) – ${x.errors} טעויות מתוך ${x.tries}`))) : h('div.sub', null, 'עדיין אין מספיק נתונים.'));
    const patterns = detectPatterns(save.learner.events, eng.byId);
    if (patterns.length) {
      panel.append(h('h3', null, 'דפוסי טעויות'), h('ul', null, ...patterns.map((p) => h('li', null, `${PATTERN_TEXT_HE[p.id]} – `, en(p.examples.join(', '))))));
    }

    // settings
    const sel = (values: [string, string][], cur: string, on: (v: string) => void) => {
      const s = h('select') as HTMLSelectElement;
      values.forEach(([v, l]) => s.append(h('option', { value: v, selected: v === cur }, l)));
      s.addEventListener('change', () => on(s.value));
      return s;
    };
    panel.append(
      h('h3', null, 'הגדרות'),
      h('div.row', null, 'זמן משחק יומי: ', sel([['15', '15 דק׳'], ['20', '20 דק׳'], ['30', '30 דק׳'], ['45', '45 דק׳'], ['60', '60 דק׳'], ['0', 'ללא הגבלה']], String(save.settings.dailyLimitMin), (v) => ((save.settings.dailyLimitMin = Number(v)), saveProfile(save)))),
      h('div.row', null, 'לא לשחק אחרי: ', sel([['', 'אין הגבלה'], ['19:00', '19:00'], ['20:00', '20:00'], ['21:00', '21:00']], save.settings.noPlayAfter ?? '', (v) => ((save.settings.noPlayAfter = v || null), saveProfile(save)))),
      h('div.row', null, 'רמת אנגלית: ', sel([['1', '1 – התחלה'], ['2', '2'], ['3', '3']], String(save.learner.level), (v) => ((save.learner.level = Number(v)), saveProfile(save)))),
      h('div.row', null, 'תמיכה בעברית: ', sel([['1', 'כן'], ['0', 'לא']], save.settings.hebrewHelp ? '1' : '0', (v) => ((save.settings.hebrewHelp = v === '1'), saveProfile(save)))),
      h(
        'div.row',
        null,
        btn('איפוס התקדמות', () => {
          if (!confirm(`לאפס את כל ההתקדמות של ${save.meta.name}?`)) return;
          saveProfile(newProfile(save.meta));
          draw();
        }, 'small'),
        btn('מחיקת שחקן', () => {
          if (!confirm(`למחוק את ${save.meta.name}? אי אפשר לבטל.`)) return;
          deleteProfile(save.meta.id);
          family.profiles = family.profiles.filter((p) => p.id !== save.meta.id);
          saveFamily(family);
          current = family.profiles[0]?.id ?? null;
          draw();
        }, 'small'),
        btn('שינוי קוד הורים', async () => {
          const p = await keypad(host, 'קוד חדש');
          if (p) {
            family.pin = p;
            saveFamily(family);
          }
        }, 'small'),
      ),
    );
  };
  draw();
}
