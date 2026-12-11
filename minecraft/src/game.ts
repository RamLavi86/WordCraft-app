import { ItemStack, Player, Vector3, world } from '@minecraft/server';
import { CHAPTERS, HUSH_ID, TASKS, TASK_BY_ID, WORDS, WORD_BY_ID } from './data';
import { McWord, chapterProgress, dayKey, daysThisWeek, hashStr, idMatches, levelFromXp, pickDailyTasks, replacementTask, rollLoot, TITLES, weekKey, wordFor } from './logic';
import { runQuiz } from './quiz';
import { Session, addLog, allSessions, ensureEngineDay, session } from './store';
import { actionbar, countItems, give, sparkle, sfx, wait } from './ui';
import { hebrewHelp, line, praise, say, taskClips, wordEn, wordHe } from './voice';

// ---------------------------------------------------------------- rewards

export function addWordXp(player: Player, s: Session, n: number) {
  const before = levelFromXp(s.profile.xp).level;
  s.profile.xp += n;
  s.dirty = true;
  const after = levelFromXp(s.profile.xp).level;
  if (after > before) {
    const title = TITLES[Math.min(TITLES.length - 1, after - 1)];
    try {
      player.onScreenDisplay.setTitle(`§6Level ${after}!`, { subtitle: `§e${title}`, fadeInDuration: 5, stayDuration: 60, fadeOutDuration: 10 });
    } catch {
      /* ignore */
    }
    sfx(player, 'random.levelup');
    addLog(s, `Reached level ${after} (${title})`);
    give(player, after % 3 === 0 ? 'minecraft:golden_apple' : 'minecraft:emerald', after % 3 === 0 ? 1 : 3);
    void say(player, line(s.profile, 'level_up'));
  }
}

/** First time a word is met: picture card moment with its English and Hebrew sound. */
export async function newWordMoment(player: Player, s: Session, w: McWord) {
  sfx(player, 'random.pop', 1.4);
  actionbar(player, `§6New word: §l${w.en}`);
  player.sendMessage(`§6New word card: §l${w.en}§r`);
  addWordXp(player, s, 2);
  addLog(s, `New word: ${w.en} (${w.he})`);
  await say(player, ['wc.l.new_word.en', wordEn(w), ...(s.profile.hebrew ? [wordHe(w)] : []), wordEn(w)]);
}

// ---------------------------------------------------------------- story chapters

export async function checkChapter(player: Player, s: Session) {
  const p = s.profile;
  const ch = CHAPTERS.find((c) => c.n === p.chapter);
  if (!ch) return;
  if (!chapterProgress(s.engine.state, ch).complete) return;
  sfx(player, 'random.levelup');
  try {
    player.onScreenDisplay.setTitle(`§6${ch.en}`, { subtitle: '§aComplete!', fadeInDuration: 5, stayDuration: 70, fadeOutDuration: 10 });
  } catch {
    /* ignore */
  }
  addLog(s, `Finished book ${ch.n}: ${ch.en}`);
  await say(player, line(p, 'chapter_done'));
  give(player, 'minecraft:diamond', 2);
  give(player, 'minecraft:emerald', 5);
  give(player, 'minecraft:golden_apple', 1);
  addWordXp(player, s, 40);
  if (p.chapter < CHAPTERS.length) {
    p.chapter++;
    s.engine.state.level = p.chapter;
  } else {
    player.sendMessage('§6You brought back every word in Tiko\'s library! Keep playing to make every card gold.');
  }
  s.dirty = true;
  await chapterIntro(player, s);
}

export async function chapterIntro(player: Player, s: Session, force = false) {
  const p = s.profile;
  if (!force && p.chapterIntro >= p.chapter) return;
  p.chapterIntro = Math.max(p.chapterIntro, p.chapter);
  s.dirty = true;
  const ch = CHAPTERS.find((c) => c.n === p.chapter);
  if (!ch) return;
  try {
    player.onScreenDisplay.setTitle(`§l${ch.en}`, { subtitle: `§7Book ${ch.n} of ${CHAPTERS.length}`, fadeInDuration: 10, stayDuration: 80, fadeOutDuration: 10 });
  } catch {
    /* ignore */
  }
  await say(player, [...line(p, `chapter${ch.n}`), ...line(p, 'chapter_story')]);
}

// ---------------------------------------------------------------- practice from the Word Book

export async function practice(player: Player, s: Session) {
  const p = s.profile;
  const res = await runQuiz(player, s, 5, (w) => newWordMoment(player, s, w));
  if (res.answered === 0) return;
  p.practiceToday++;
  const rewarded = p.practiceToday <= 4;
  player.addExperience(2 * res.answered + 3 * res.first);
  addWordXp(player, s, 10 * res.first + 4 * (res.answered - res.first));
  if (rewarded && res.answered >= 5) {
    give(player, 'minecraft:emerald', Math.max(1, res.first));
    if (res.first === 5 && p.diamondsToday < 1) {
      p.diamondsToday++;
      give(player, 'minecraft:diamond', 1);
      player.sendMessage('§bPerfect round! A diamond for you!');
    }
    sparkle(player);
    await say(player, line(p, 'practice_done'));
  } else if (!rewarded && res.answered >= 5) {
    await say(player, line(p, 'practice_tired'));
  }
  player.sendMessage(`§a${res.first} of ${res.answered} right on the first try!`);
  addLog(s, `Practice: ${res.first}/${res.answered} right first try`);
  s.dirty = true;
  await checkChapter(player, s);
}

// ---------------------------------------------------------------- Hush blocks

const key = (l: Vector3) => `${Math.floor(l.x)},${Math.floor(l.y)},${Math.floor(l.z)}`;
const parse = (k: string): Vector3 => {
  const [x, y, z] = k.split(',').map(Number);
  return { x, y, z };
};
const BAD_GROUND = ['water', 'lava', 'leaves', 'ice', 'fire', 'magma', 'cactus', 'hush_block'];

function trySpawnHush(player: Player, s: Session): boolean {
  const dim = player.dimension;
  if (dim.id !== 'minecraft:overworld') return false;
  for (let tries = 0; tries < 8; tries++) {
    const a = Math.random() * Math.PI * 2;
    const d = 6 + Math.random() * 6;
    const x = Math.floor(player.location.x + Math.cos(a) * d);
    const z = Math.floor(player.location.z + Math.sin(a) * d);
    try {
      const top = dim.getTopmostBlock({ x, z }, Math.floor(player.location.y) - 12);
      if (!top || BAD_GROUND.some((b) => top.typeId.includes(b))) continue;
      if (Math.abs(top.location.y - player.location.y) > 8) continue;
      const above = dim.getBlock({ x, y: top.location.y + 1, z });
      if (!above || !above.isAir) continue;
      above.setType(HUSH_ID);
      s.profile.hush.active = key(above.location);
      s.profile.hush.spawned++;
      s.profile.hush.lastSpawn = Date.now();
      s.dirty = true;
      sfx(player, 'beacon.activate', 1.5);
      actionbar(player, '§7A grey §lHush block§r§7 appeared nearby! Find it!');
      void say(player, line(s.profile, 'hush_appeared'));
      return true;
    } catch {
      /* chunk not loaded / out of world: try another spot */
    }
  }
  return false;
}

/** Every 30 seconds: a few Hush blocks a day appear near each player while they play. */
export function hushTick() {
  const now = Date.now();
  for (const player of world.getAllPlayers()) {
    const s = session(player);
    const h = s.profile.hush;
    const today = dayKey(now);
    if (h.day !== today) {
      h.day = today;
      h.spawned = 0;
      s.dirty = true;
    }
    if (h.active) {
      // still there? (sparkle so it can be found) — forget it if it vanished or was left far away for long
      try {
        const loc = parse(h.active);
        const b = player.dimension.getBlock(loc);
        if (b && b.typeId !== HUSH_ID) {
          h.active = null;
          s.dirty = true;
        } else if (b) {
          player.dimension.spawnParticle('minecraft:villager_happy', { x: loc.x + 0.5, y: loc.y + 1.3, z: loc.z + 0.5 });
        }
      } catch {
        /* not loaded */
      }
      if (h.active && now - h.lastSpawn > 20 * 60000) {
        h.active = null;
        s.dirty = true;
      }
      continue;
    }
    if (!s.profile.hushOn || !s.profile.age || s.busy) continue;
    const quota = 5;
    const gap = h.spawned === 0 ? 60000 : 4 * 60000;
    if (h.spawned < quota && now - h.lastSpawn > gap) trySpawnHush(player, s);
  }
}

const hushOpen = new Set<string>();

/** Tapping or hitting a Hush block: two questions, then the block pops and drops treasure. */
export async function openHush(player: Player, loc: Vector3) {
  const k = key(loc);
  if (hushOpen.has(k)) return;
  const s = session(player);
  if (s.busy) return;
  if (!s.profile.age) {
    player.sendMessage('§eOpen the §lWord Book§r§e first to choose who is playing!');
    return;
  }
  hushOpen.add(k);
  s.busy = true;
  try {
    await say(player, line(s.profile, 'hush_intro'));
    const res = await runQuiz(player, s, 2, (w) => newWordMoment(player, s, w));
    if (res.closed || res.answered < 2) return;
    const b = player.dimension.getBlock(loc);
    if (!b || b.typeId !== HUSH_ID) return;
    b.setType('minecraft:air');
    const center = { x: loc.x + 0.5, y: loc.y + 0.5, z: loc.z + 0.5 };
    sfx(player, 'random.levelup', 1.3);
    for (let i = 0; i < 12; i++) {
      try {
        player.dimension.spawnParticle('minecraft:villager_happy', { x: center.x + (Math.random() - 0.5) * 2, y: center.y + Math.random() * 2, z: center.z + (Math.random() - 0.5) * 2 });
      } catch {
        /* ignore */
      }
    }
    const rnd = Math.random;
    for (const l of rollLoot(rnd)) {
      try {
        player.dimension.spawnItem(new ItemStack(l.item, l.count), center);
      } catch {
        give(player, l.item, l.count);
      }
    }
    player.addExperience(10);
    addWordXp(player, s, 10 * res.first + 4 * (res.answered - res.first) + 5);
    for (const other of allSessions().values()) if (other.profile.hush.active === k) {
      other.profile.hush.active = null;
      other.dirty = true;
    }
    addLog(s, `Cleared a Hush block (${res.first}/${res.answered} first try)`);
    await say(player, line(s.profile, 'hush_cleared'));
    await checkChapter(player, s);
  } finally {
    hushOpen.delete(k);
    s.busy = false;
    s.dirty = true;
  }
}

// ---------------------------------------------------------------- the world names itself

/** When a child hits a mob, breaks a block or picks up an item, Tiko says its English name. */
export function label(player: Player, kind: 'e' | 'b' | 'i', typeId: string, quietSeconds = 25) {
  const w = wordFor(WORDS, kind, typeId);
  if (!w) return;
  const s = session(player);
  if (!s.profile.age || s.busy) return;
  const now = Date.now();
  if (now - (s.lastLabel.get(w.id) ?? 0) < quietSeconds * 1000) return;
  s.lastLabel.set(w.id, now);
  const isNew = s.engine.state.items[w.id]?.introducedAt == null;
  if (isNew) {
    s.engine.introduce(w.id);
    s.dirty = true;
    void newWordMoment(player, s, w);
    return;
  }
  actionbar(player, `§e§l${w.en}`);
  // Hebrew meaning the first few times, then English only
  const heard = s.profile.heardHe[w.id] ?? 0;
  const clips = [wordEn(w)];
  if (s.profile.hebrew && heard < 3) {
    clips.push(wordHe(w));
    s.profile.heardHe[w.id] = heard + 1;
    s.dirty = true;
  }
  void say(player, clips);
}

/** Watch the held item: switching to a known item says its name. */
export function heldItemTick() {
  for (const player of world.getAllPlayers()) {
    const s = session(player);
    try {
      const it = player.getComponent('minecraft:inventory')?.container?.getItem(player.selectedSlotIndex);
      const id = it?.typeId ?? '';
      if (id !== s.heldItem) {
        s.heldItem = id;
        if (id) label(player, 'i', id, 90);
      }
    } catch {
      /* ignore */
    }
  }
}

// ---------------------------------------------------------------- Tiko\'s daily tasks

export function ensureTasks(s: Session, playerId: string) {
  const t = s.profile.tasks;
  const today = dayKey(Date.now());
  if (t.day === today && t.ids.length) return false;
  const yesterday = t.ids;
  const picked = pickDailyTasks(TASKS, s.profile.chapter, hashStr(playerId + today), yesterday);
  s.profile.tasks = { day: today, ids: picked.map((x) => x.id), done: [], skips: 0, yesterday };
  s.dirty = true;
  return true;
}

export function skipTask(s: Session, playerId: string, id: string): string | undefined {
  const t = s.profile.tasks;
  if (t.skips >= 3 || t.done.includes(id)) return undefined;
  const r = replacementTask(TASKS, s.profile.chapter, [...t.ids, ...t.yesterday], hashStr(playerId + id + t.skips));
  if (!r) return undefined;
  t.ids = t.ids.map((x) => (x === id ? r.id : x));
  t.skips++;
  s.dirty = true;
  return r.id;
}

export async function announceTasks(player: Player, s: Session) {
  const open = s.profile.tasks.ids.filter((id) => !s.profile.tasks.done.includes(id));
  if (!open.length) return;
  await say(player, line(s.profile, 'tasks_intro'));
  for (const id of open) {
    const t = TASK_BY_ID.get(id);
    if (!t) continue;
    player.sendMessage(`§b[Tiko]§r ${t.en}`);
    await say(player, taskClips(s.profile, id));
    await wait(10);
  }
}

function taskMet(player: Player, id: string): boolean {
  const t = TASK_BY_ID.get(id);
  if (!t) return false;
  if (t.kind === 'find') {
    const ents = player.dimension.getEntities({ location: player.location, maxDistance: 10 });
    const n = ents.filter((e) => t.targets.some((tg) => idMatches(e.typeId, tg))).length;
    return n >= t.count;
  }
  return countItems(player, (typeId) => t.targets.some((tg) => idMatches(typeId, tg))) >= t.count;
}

/** Every 2 seconds: check open tasks; completing one gives a reward and counts as using the word. */
export function taskTick() {
  for (const player of world.getAllPlayers()) {
    const s = session(player);
    if (!s.profile.age || s.busy) continue;
    ensureTasks(s, player.id);
    const t = s.profile.tasks;
    for (const id of t.ids) {
      if (t.done.includes(id)) continue;
      let met = false;
      try {
        met = taskMet(player, id);
      } catch {
        met = false;
      }
      if (!met) continue;
      t.done.push(id);
      s.dirty = true;
      const task = TASK_BY_ID.get(id)!;
      const w = WORD_BY_ID.get(task.word);
      if (w) {
        ensureEngineDay(s);
        s.engine.record({ itemId: w.id, activity: 'conversation', correct: true, attempt: 1 });
      }
      give(player, 'minecraft:emerald', 2);
      player.addExperience(15);
      addWordXp(player, s, 15);
      sparkle(player);
      sfx(player, 'random.levelup', 1.2);
      try {
        player.onScreenDisplay.setTitle('§aDone!', { subtitle: `§f${task.en}`, fadeInDuration: 5, stayDuration: 50, fadeOutDuration: 10 });
      } catch {
        /* ignore */
      }
      player.sendMessage(`§aTask done: ${task.en}`);
      addLog(s, `Task done: ${task.en}`);
      const all = t.done.length >= t.ids.length;
      void say(player, [...line(s.profile, 'task_done'), praise(), ...(all ? line(s.profile, 'tasks_all_done') : [])]).then(() => checkChapter(player, s));
      break;
    }
  }
}

// ---------------------------------------------------------------- daily rhythm

export function playTimeTick() {
  const today = dayKey(Date.now());
  for (const player of world.getAllPlayers()) {
    const s = session(player);
    const p = s.profile;
    p.playSeconds[today] = (p.playSeconds[today] ?? 0) + 10;
    const keys = Object.keys(p.playSeconds).sort();
    while (keys.length > 31) delete p.playSeconds[keys.shift()!];
    s.dirty = true;
    if (p.restMin > 0 && p.restSaid !== today && p.playSeconds[today] >= p.restMin * 60 && !s.busy) {
      p.restSaid = today;
      void say(player, line(p, 'goodnight', true));
      player.sendMessage('§b[Tiko]§r You played a lot today! Time for a break soon.');
    }
  }
}

/** Called when a player joins: greeting, lantern day, weekly treasure, today's tasks. */
export async function greet(player: Player) {
  const s = session(player);
  const p = s.profile;
  await wait(100);
  if (!player.isValid) return;
  const today = dayKey(Date.now());
  const newDay = p.day !== today;
  if (newDay) {
    p.day = today;
    p.practiceToday = 0;
    p.diamondsToday = 0;
    if (!p.lanternDays.includes(today)) p.lanternDays.push(today);
    while (p.lanternDays.length > 60) p.lanternDays.shift();
    s.dirty = true;
  }
  if (s.isNew || !p.age) {
    await say(player, [...line(p, 'welcome_first', true), ...line(p, 'got_book', true)]);
    player.sendMessage('§b[Tiko]§r Hi! I am Tiko the owl. Use your §lWord Book§r to play with me! (A grown-up chooses the age the first time.)');
    return;
  }
  if (newDay) await say(player, line(p, 'welcome_back'));
  const wk = weekKey(Date.now());
  if (p.weeklyClaimed !== wk && daysThisWeek(p.lanternDays, Date.now()) >= 4) {
    p.weeklyClaimed = wk;
    s.dirty = true;
    give(player, 'minecraft:diamond', 1);
    give(player, 'minecraft:emerald', 4);
    addLog(s, 'Weekly treasure: played 4 days this week');
    sfx(player, 'random.levelup');
    await say(player, line(p, 'weekly'));
  }
  await chapterIntro(player, s);
  if (ensureTasks(s, player.id) || newDay) await announceTasks(player, s);
}

export { hebrewHelp };
