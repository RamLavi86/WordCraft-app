import { Player } from '@minecraft/server';
import { ActionFormData, ActionFormResponse, MessageFormData, MessageFormResponse, ModalFormData, ModalFormResponse } from '@minecraft/server-ui';
import { cardTier } from '../../src/core/learning/mastery';
import { detectPatterns, PatternId } from '../../src/core/learning/errorPatterns';
import { ABILITIES } from '../../src/core/learning/types';
import { CHAPTERS, ICON, TASK_BY_ID, WORDS, WORD_BY_ID } from './data';
import { announceTasks, chapterIntro, ensureTasks, practice, skipTask } from './game';
import { bar, chapterProgress, dayKey, levelFromXp, TITLES } from './logic';
import { Session, ensureEngineDay, resetPlayer, save, session, setAge } from './store';
import { show } from './ui';
import { line, say, taskClips, wordEn, wordHe } from './voice';

const TIER_TEXT = { none: '', bronze: '§6bronze', silver: '§7silver', gold: '§eGOLD' } as const;
const PATTERN_EN: Record<PatternId, string> = {
  bd_reversal: 'mixes up b and d',
  dropped_digraph: 'drops letter pairs like sh / ch / th',
  vowel_confusion: 'swaps vowels (a / e / i / o / u)',
  letter_order: 'right letters in the wrong order',
  confusable_pair: 'confuses similar words (e.g. sheep / ship)',
  first_letter_guess: 'guesses from the first letter instead of reading the whole word',
};

/** First use: a grown-up picks the child\'s age (7-11). */
async function chooseAge(player: Player, s: Session): Promise<boolean> {
  void say(player, line(s.profile, 'who_plays', true));
  const f = new ActionFormData().title('§lWho is playing?').body('Grown-up: choose the child\'s age.\nYounger children only listen; older ones also read, spell and type.');
  const ages = [7, 8, 9, 10, 11];
  ages.forEach((a) => f.button(`§l${a} years old`, ICON.ui(a <= 8 ? 'little' : 'big')));
  const r = await show<ActionFormResponse>(player, f);
  if (!r || r.canceled || r.selection === undefined) return false;
  setAge(s, ages[r.selection]);
  save(player);
  return true;
}

export async function openBook(player: Player) {
  const s = session(player);
  if (s.busy) return;
  s.busy = true;
  try {
    if (!s.profile.age) {
      if (!(await chooseAge(player, s))) return;
      await chapterIntro(player, s);
      ensureTasks(s, player.id);
      await announceTasks(player, s);
    }
    await mainMenu(player, s);
  } finally {
    s.busy = false;
    s.dirty = true;
  }
}

async function mainMenu(player: Player, s: Session) {
  ensureEngineDay(s);
  while (true) {
    const p = s.profile;
    const ch = CHAPTERS.find((c) => c.n === p.chapter)!;
    const prog = chapterProgress(s.engine.state, ch);
    const lvl = levelFromXp(p.xp);
    const open = p.tasks.ids.filter((id) => !p.tasks.done.includes(id)).length;
    void say(player, line(p, 'menu'));
    const f = new ActionFormData()
      .title('§lWord Book')
      .body(`§lBook ${ch.n}: ${ch.en}§r\n${bar(prog.done, prog.total)}  ${prog.done}/${prog.total} words\n\nLevel ${lvl.level} §7${TITLES[Math.min(TITLES.length - 1, lvl.level - 1)]}§r\n${bar(lvl.into, lvl.need)}  ${lvl.into}/${lvl.need} XP`)
      .button('§lPlay!', ICON.ui('practice'))
      .button(`§lTiko\'s tasks§r  ${open ? `(${open})` : 'done!'}`, ICON.ui('tasks'))
      .button('§lMy word cards', ICON.ui('cards'))
      .button('§lStory books', ICON.ui('story'))
      .button('Parents', ICON.ui('parents'));
    const r = await show<ActionFormResponse>(player, f);
    if (!r || r.canceled || r.selection === undefined) return;
    if (r.selection === 0) await practice(player, s);
    else if (r.selection === 1) await tasksScreen(player, s);
    else if (r.selection === 2) await cardsScreen(player, s);
    else if (r.selection === 3) await storyScreen(player, s);
    else if (r.selection === 4) {
      if (await parentsScreen(player, s)) return;
    }
  }
}

async function tasksScreen(player: Player, s: Session) {
  ensureTasks(s, player.id);
  void say(player, line(s.profile, 'tasks_intro'));
  while (true) {
    const t = s.profile.tasks;
    const f = new ActionFormData().title("§lTiko\'s tasks").body('Tap a task to hear it.');
    for (const id of t.ids) {
      const task = TASK_BY_ID.get(id)!;
      const w = WORD_BY_ID.get(task.word)!;
      f.button(`${t.done.includes(id) ? '§a[done] ' : ''}§l${task.en}`, ICON.word(w));
    }
    f.button('Back', ICON.ui('back'));
    const r = await show<ActionFormResponse>(player, f);
    if (!r || r.canceled || r.selection === undefined || r.selection >= t.ids.length) return;
    const id = t.ids[r.selection];
    await say(player, taskClips(s.profile, id));
    if (t.done.includes(id)) continue;
    const d = new ActionFormData().title('§lTask').body(TASK_BY_ID.get(id)!.en).button('Listen again', ICON.ui('speaker')).button('Change this task', ICON.ui('gift')).button('Back', ICON.ui('back'));
    const r2 = await show<ActionFormResponse>(player, d);
    if (!r2 || r2.canceled) continue;
    if (r2.selection === 0) await say(player, taskClips(s.profile, id));
    if (r2.selection === 1) {
      const nid = skipTask(s, player.id, id);
      if (nid) {
        player.sendMessage(`§b[Tiko]§r ${TASK_BY_ID.get(nid)!.en}`);
        await say(player, [...line(s.profile, 'task_new'), ...taskClips(s.profile, nid)]);
      } else player.sendMessage('§7No more changes today.');
    }
  }
}

async function cardsScreen(player: Player, s: Session) {
  void say(player, line(s.profile, 'cards_intro'));
  const rank = { gold: 0, silver: 1, bronze: 2, none: 3 } as const;
  while (true) {
    const met = WORDS.filter((w) => cardTier(s.engine.progress(w.id)) !== 'none').sort((a, b) => rank[cardTier(s.engine.progress(a.id))] - rank[cardTier(s.engine.progress(b.id))]);
    const f = new ActionFormData().title(`§lWord cards  ${met.length}/${WORDS.length}`).body(`${bar(met.length, WORDS.length)}\n` + (met.length ? 'Tap a card to hear it. Practise to turn cards silver and gold!' : 'No cards yet. Play, or hit a cow, to find your first word!'));
    met.forEach((w) => f.button(`§l${w.en}§r  ${TIER_TEXT[cardTier(s.engine.progress(w.id))]}`, ICON.word(w)));
    f.button('Back', ICON.ui('back'));
    const r = await show<ActionFormResponse>(player, f);
    if (!r || r.canceled || r.selection === undefined || r.selection >= met.length) return;
    const w = met[r.selection];
    await say(player, [wordEn(w), ...(s.profile.hebrew ? [wordHe(w)] : []), wordEn(w)]);
  }
}

async function storyScreen(player: Player, s: Session) {
  const f = new ActionFormData().title('§lTiko\'s Library').body('The Hush stole the words from Tiko\'s books. Learn the words to bring each book back!');
  for (const ch of CHAPTERS) {
    const prog = chapterProgress(s.engine.state, ch);
    const first = WORD_BY_ID.get(ch.words[0])!;
    const state = ch.n < s.profile.chapter ? '§a[done]' : ch.n === s.profile.chapter ? `${bar(prog.done, prog.total, 6)} §e${prog.done}/${prog.total}` : '§8[locked]';
    f.button(`§lBook ${ch.n}: ${ch.en}§r  ${state}`, ch.n > s.profile.chapter ? ICON.ui('lock') : ICON.word(first));
  }
  const r = await show<ActionFormResponse>(player, f);
  if (!r || r.canceled || r.selection === undefined) return;
  const ch = CHAPTERS[r.selection];
  if (ch.n === s.profile.chapter) {
    await chapterIntro(player, s, true);
    await say(player, line(s.profile, 'chapter_progress'));
  } else if (ch.n < s.profile.chapter) {
    await say(player, line(s.profile, `chapter${ch.n}`));
  }
}

function report(s: Session): string {
  const e = s.engine;
  const st = e.countByState();
  const known = e.knownByAbility();
  const acc = e.accuracy();
  const today = dayKey(Date.now());
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const k = dayKey(Date.now() - i * 86400000);
    days.push(`${k.slice(5)}: ${Math.round((s.profile.playSeconds[k] ?? 0) / 60)}m`);
  }
  const hard = e.hardestItems(5).map((x) => `${x.word.en} (${x.errors}/${x.tries} wrong)`);
  const pats = detectPatterns(e.state.events, e.byId).map((x) => `${PATTERN_EN[x.id]}: ${x.examples.join(', ')}`);
  const abil = { recognition: 'listening', reading: 'reading', production: 'spelling', application: 'using (tasks)' } as const;
  return [
    `§lAge ${s.profile.age}  |  Book ${s.profile.chapter} of ${CHAPTERS.length}  |  Level ${levelFromXp(s.profile.xp).level}`,
    `Played today: ${Math.round((s.profile.playSeconds[today] ?? 0) / 60)} min`,
    `Last 7 days: ${days.join('  ')}`,
    '',
    `§lWords§r met ${st.introduced + st.learning + st.known + st.mastered} / ${WORDS.length}   known ${st.known + st.mastered}   mastered ${st.mastered}`,
    `Known by skill: ${ABILITIES.map((a) => `${abil[a]} ${known[a]}`).join(', ')}`,
    '§7(known = right without help on 3 different days; mastered = still right after 2 weeks)§r',
    `First-try accuracy (recent): ${acc.n ? Math.round(acc.acc * 100) + '%' : 'not enough data yet'}`,
    `Tasks today: ${s.profile.tasks.done.length}/${s.profile.tasks.ids.length}`,
    '',
    `§lHardest words:§r ${hard.length ? hard.join(', ') : 'none yet'}`,
    pats.length ? `§lPatterns:§r ${pats.join('; ')}` : '',
  ].join('\n');
}

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Play time for the last 14 days and the progress log, for grown-ups. */
function logText(s: Session): string {
  const p = s.profile;
  const days: { label: string; min: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const t = Date.now() - i * 86400000;
    const k = dayKey(t);
    days.push({ label: `${WEEKDAY[new Date(t).getDay()]} ${k.slice(8)}/${k.slice(5, 7)}`, min: Math.round((p.playSeconds[k] ?? 0) / 60) });
  }
  const max = Math.max(30, ...days.map((d) => d.min));
  const week = days.slice(-7).reduce((a, d) => a + d.min, 0);
  const books = CHAPTERS.map((ch) => {
    const pr = chapterProgress(s.engine.state, ch);
    const done = ch.n < p.chapter;
    return `Book ${ch.n} ${ch.en}: ${done ? bar(1, 1, 8) + ' §adone§r' : ch.n === p.chapter ? `${bar(pr.done, pr.total, 8)} ${pr.done}/${pr.total}` : '§8locked§r'}`;
  });
  const recent = [...p.log].reverse().slice(0, 25).map((l) => {
    const k = dayKey(l.t);
    return `§7${k.slice(8)}/${k.slice(5, 7)}§r  ${l.e}`;
  });
  return [
    '§lPlay time (last 14 days)§r',
    ...days.map((d) => `${d.label}  ${bar(d.min, max, 10)} ${d.min} min`),
    `This week: ${week} min   |   Days played this week: ${days.slice(-7).filter((d) => d.min > 0).length}`,
    '',
    '§lBooks§r',
    ...books,
    '',
    '§lProgress log (newest first)§r',
    ...(recent.length ? recent : ['Nothing yet.']),
  ].join('\n');
}

/** Grown-ups only (simple multiplication check). Returns true if the book should close. */
async function parentsScreen(player: Player, s: Session): Promise<boolean> {
  const a = 6 + Math.floor(Math.random() * 7), b = 6 + Math.floor(Math.random() * 7);
  const q = await show<ModalFormResponse>(player, new ModalFormData().title('Grown-ups only').textField(`What is ${a} x ${b}?`, 'answer'));
  if (!q || q.canceled || Number(String(q.formValues?.[0] ?? '').trim()) !== a * b) return false;
  while (true) {
    const p = s.profile;
    const f = new ActionFormData().title('Parents').body(report(s))
      .button('Play time and progress log')
      .button(`Age: ${p.age} (change)`)
      .button(`Hebrew help: ${p.hebrew ? 'ON' : 'OFF'}`)
      .button(`Hush blocks: ${p.hushOn ? 'ON' : 'OFF'}`)
      .button(`Break reminder: ${p.restMin ? `${p.restMin} min` : 'OFF'}`)
      .button('Reset this child\'s progress')
      .button('Back', ICON.ui('back'));
    const r = await show<ActionFormResponse>(player, f);
    if (!r || r.canceled || r.selection === undefined || r.selection === 6) return false;
    if (r.selection === 0) await show(player, new ActionFormData().title('Play time and progress').body(logText(s)).button('Back', ICON.ui('back')));
    if (r.selection === 1) await chooseAge(player, s);
    if (r.selection === 2) p.hebrew = !p.hebrew;
    if (r.selection === 3) p.hushOn = !p.hushOn;
    if (r.selection === 4) p.restMin = ({ 0: 30, 30: 45, 45: 60, 60: 0 } as Record<number, number>)[p.restMin] ?? 45;
    if (r.selection === 5) {
      const c = await show<MessageFormResponse>(player, new MessageFormData().title('Reset progress?').body('All words, cards, books and levels for this child in this world will be deleted. This cannot be undone.').button1('Keep progress').button2('Delete progress'));
      if (c && !c.canceled && c.selection === 1) {
        resetPlayer(player);
        player.sendMessage('§cWordCraft progress was reset.');
        return true;
      }
    }
    s.dirty = true;
  }
}
