import * as THREE from 'three';
import wordsJson from './content/words.json';
import { DIALOGUES, IDLE_CHATS } from './content/dialogues';
import { ACHIEVEMENTS, MAIN_QUEST, NUMBER_WORDS, PET_NAMES, WOOD_NEEDED } from './content/quest';
import { LearningEngine } from './core/learning/engine';
import { dayKey } from './core/learning/mastery';
import type { WordItem } from './core/learning/types';
import { ABILITIES } from './core/learning/types';
import { blendIt } from './activities/blendIt';
import { ActivityCtx } from './activities/common';
import { conversation } from './activities/conversation';
import { listenTap, capital } from './activities/listenTap';
import { wordCraft } from './activities/wordCraft';
import { BLOCKS, B } from './game/blocks';
import { EntityName, Game } from './game/game';
import { HUSH_SPOTS } from './game/world';
import { speech, sfx } from './services/audio';
import { ProfileSave, levelFromXp, saveProfile, TITLES, TITLES_HE } from './services/storage';
import { btn, clear, en, h, wait } from './ui/dom';
import { Hud } from './ui/hud';
import { wordex } from './ui/wordex';

const WORDS = wordsJson as WordItem[];
const TALK_RANGE = 5;
const HUSH_RANGE = 7;

/** One play session for one child: the game world, HUD, quest flow, rewards and time limits. */
export class Session {
  readonly engine: LearningEngine;
  readonly game: Game;
  readonly hud: Hud;
  private layer = h('div', { style: { position: 'absolute', inset: '0', pointerEvents: 'none' } });
  private overlays = h('div', { style: { position: 'absolute', inset: '0', pointerEvents: 'auto' } });
  private busy = false;
  private sleeping = false;
  private streak = 0;
  private newCards = 0;
  private windDownSaid = false;
  private lastProgressAt = performance.now();
  private timers: number[] = [];
  private raf = 0;
  private ended = false;
  private idleChat = 0;
  private placedCount = 0;
  private pendingCelebrations: (() => Promise<void>)[] = [];

  constructor(private host: HTMLElement, private save: ProfileSave, private onExit: () => void) {
    this.engine = new LearningEngine(WORDS, save.learner, Date.now, (Date.now() & 0xffff) + 1);
    this.engine.startSession();
    const gameHost = h('div', { style: { position: 'absolute', inset: '0' } });
    host.append(gameHost, this.layer);
    this.overlays.style.pointerEvents = 'none';

    this.game = new Game(gameHost, save.inventory, save.meta.shirt, {
      onHushTap: (k) => void this.onHush(k),
      onEntityTap: (n) => void this.onEntity(n),
      onBlockTap: (id) => this.sayBlock(id),
      onMined: (id) => this.onMined(id),
      onPlaced: (x, y, z, id) => this.onPlaced(x, y, z, id),
      onCannot: (r) => this.onCannot(r),
      onSplash: () => {
        sfx.splash();
        this.tiko('Splash! Oops!', 'אופס! נפלנו למים!');
      },
      interactive: () => !this.busy && !this.sleeping,
    });
    this.game.load(save.worldEdits, save.clearedHush, save.quest.gateOpen, save.quest.gateOpen);
    this.hud = new Hud(this.game, save.inventory, {
      onWordex: () => this.openWordex(),
      onMenu: () => void this.exit(),
      onModeChange: (m) => {
        if (m === 'build' && this.step()?.kind === 'build_bridge') this.tiko('Pick wood, then tap the glowing spots!', 'בחרו עץ ולחצו על המקומות הזוהרים!');
      },
    });
    this.layer.append(this.hud.root, this.overlays);
    this.overlays.style.pointerEvents = 'none';
    this.game.start();
    this.refreshXp();
    this.applyStep(false);
    this.updateRestoration();
    this.markLantern();
    this.dailyHush();

    const loop = () => {
      this.raf = requestAnimationFrame(loop);
      this.hud.update();
    };
    loop();
    this.timers.push(window.setInterval(() => this.tick(), 1000));
    this.timers.push(window.setInterval(() => this.persist(), 10000));
    document.addEventListener('visibilitychange', this.onVisibility);
    void this.greet();
    if (location.search.includes('debug')) Object.assign(window, { __session: this, __speech: speech });
  }

  // ---------- helpers ----------
  private ctx(): ActivityCtx {
    return {
      engine: this.engine,
      host: this.overlays,
      level: this.save.learner.level,
      hebrewHelp: this.save.settings.hebrewHelp,
      onNewCard: (w) => this.newCard(w),
      onAnswer: (w, first) => this.onAnswer(w, first),
    };
  }

  private async withActivity<T>(fn: () => Promise<T>): Promise<T> {
    this.busy = true;
    this.overlays.style.pointerEvents = 'auto';
    this.game.move.set(0, 0);
    try {
      return await fn();
    } finally {
      this.busy = false;
      this.overlays.style.pointerEvents = 'none';
      this.persist();
      void this.flushCelebrations();
    }
  }

  private async flushCelebrations() {
    while (this.pendingCelebrations.length && !this.busy) await this.pendingCelebrations.shift()!();
  }

  /** Tiko speaks following the language policy: Hebrew first at levels 1–2, English only later. */
  tiko(enText: string, heText: string, ms = 6000) {
    const lvl = this.save.learner.level;
    const showHe = this.save.settings.hebrewHelp && lvl <= 2;
    this.hud.bubble('tiko', enText, showHe ? heText : null, ms);
    void speech.stop().then(async () => {
      if (showHe) {
        await speech.sayHe(heText, 'tiko');
        await speech.say(enText, 'tiko');
      } else await speech.say(enText, 'tiko');
    });
  }

  private step() {
    return this.save.quest.done ? null : MAIN_QUEST[this.save.quest.step];
  }

  private refreshXp() {
    const l = levelFromXp(this.save.xp);
    this.hud.setXp(l.level, l.into / l.need, TITLES[Math.min(TITLES.length - 1, l.level - 1)]);
  }

  private addXp(n: number) {
    const before = levelFromXp(this.save.xp).level;
    this.save.xp += n;
    const after = levelFromXp(this.save.xp).level;
    this.refreshXp();
    if (after > before) {
      const title = TITLES[Math.min(TITLES.length - 1, after - 1)];
      const show = () => this.celebrate('⭐', `Level ${after}!`, `You are ${/^[AEIOU]/.test(title) ? 'an' : 'a'} ${title}!`, TITLES_HE[Math.min(TITLES_HE.length - 1, after - 1)]);
      if (this.busy) this.pendingCelebrations.push(show);
      else void show();
    }
  }

  private achieve(id: string) {
    if (this.save.achievements.includes(id)) return;
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    if (!a) return;
    this.save.achievements.push(id);
    sfx.card();
    this.hud.toast([h('span', { style: { fontSize: '36px' } }, a.emoji), h('span', null, en(a.en), h('div', { style: { fontSize: '15px', color: '#6b5b85' } }, 'גביע חדש! ' + a.he))], 3200);
  }

  private newCard(w: WordItem) {
    sfx.card();
    this.newCards++;
    this.hud.setNewCards(this.newCards);
    this.hud.toast([h('div.card-new', null, h('span.e', null, w.emoji), h('div', null, en(w.en), h('div', { style: { fontSize: '16px', color: '#6b5b85' } }, `קלף מילה חדש: ${w.he}`)))]);
    const collected = WORDS.filter((x) => this.engine.state.items[x.id]?.introducedAt != null).length;
    this.achieve('first_word');
    if (collected >= 10) this.achieve('ten_words');
    if (collected >= 25) this.achieve('twentyfive_words');
  }

  private onAnswer(_w: WordItem, first: boolean) {
    this.lastProgressAt = performance.now();
    this.addXp(first ? 10 : 4);
    this.streak = first ? this.streak + 1 : 0;
    if (this.streak >= 3) this.achieve('streak3');
  }

  private celebrate(emoji: string, titleEn: string, subEn = '', subHe = ''): Promise<void> {
    sfx.fanfare();
    void speech.say(titleEn, 'tiko', { interrupt: true });
    return new Promise((resolve) => {
      const el = h('div.celebrate', null, h('div.box', null, h('div.e', null, emoji), h('h1', null, en(titleEn)), subEn ? h('div', { style: { fontSize: '22px' } }, en(subEn)) : null, subHe ? h('div', { style: { fontSize: '20px', color: '#6b5b85' } }, subHe) : null));
      this.layer.append(el);
      const done = () => {
        el.remove();
        resolve();
      };
      el.addEventListener('click', done);
      setTimeout(done, 3600);
      this.game.celebrateAt(this.game.playerPos().add(new THREE.Vector3(0, 1.5, 0)));
    });
  }

  private sayBlock(id: number) {
    const def = BLOCKS[id];
    if (!def) return;
    void speech.say(def.en, 'word', { interrupt: true });
  }

  // ---------- quest ----------
  private applyStep(announce: boolean) {
    const s = this.step();
    const q = this.save.quest;
    this.game.setMarker('granny', !!s && (s.kind === 'talk_intro' || (s.kind === 'talk_thanks' && q.gateOpen)));
    this.game.setMarker('bench', s?.kind === 'craft_key');
    this.game.setMarker('gate', !!s && (s.kind === 'go_gate' || s.kind === 'open_gate'));
    this.game.showBridgeGhosts(s?.kind === 'build_bridge');
    if (!s) {
      this.hud.setQuest(this.save.learner.level <= 2 ? 'נקו בלוקים אפורים ובנו מה שתרצו!' : 'Clear grey blocks and build anything!');
      return;
    }
    const goal = this.save.learner.level <= 2 ? s.goalHe : s.goalEn;
    let progress = '';
    if (s.kind === 'collect_wood') progress = ` ${Math.min(WOOD_NEEDED, this.woodCount())}/${WOOD_NEEDED}`;
    if (s.kind === 'build_bridge') {
      const p = this.game.bridgeProgress();
      progress = ` ${p.filled}/${p.total}`;
    }
    this.hud.setQuest(goal, progress);
    if (announce) this.tiko(s.tiko.en, s.tiko.he, 7000);
  }

  private advance() {
    this.save.quest.step++;
    this.addXp(20);
    if (this.save.quest.step >= MAIN_QUEST.length) this.save.quest.done = true;
    // steps that are already satisfied are skipped
    const s = this.step();
    if (s?.kind === 'collect_wood' && this.woodCount() >= WOOD_NEEDED) this.save.quest.step++;
    this.applyStep(true);
    this.updateRestoration();
    this.persist();
  }

  private woodCount() {
    return (this.save.inventory.planks ?? 0) + (this.save.inventory.log ?? 0) + this.game.bridgeProgress().filled;
  }

  private updateRestoration() {
    const initial = HUSH_SPOTS.length;
    const cleared = Math.min(initial, this.save.clearedHush.length);
    let v = 0.42 + (cleared / initial) * 0.25;
    if (this.save.quest.bridgeBuilt) v += 0.15;
    if (this.save.quest.gateOpen) v += 0.1;
    if (this.save.quest.done) v += 0.2;
    this.game.setRestoration(v);
  }

  // ---------- interactions ----------
  private async onHush(key: string) {
    if (this.busy) return;
    const pos = this.game.hushWorldPos(key);
    if (!pos) return;
    if (pos.distanceTo(this.game.playerPos()) > HUSH_RANGE) {
      this.tiko("Let's walk closer!", 'בואו נתקרב!');
      return;
    }
    const kinds = ['listen_tap', 'blend_it', 'word_craft'] as const;
    const kind = kinds[this.save.clearedHush.length % 3];
    const ok = await this.withActivity(async () => {
      const ctx = this.ctx();
      if (kind === 'listen_tap') return !(await listenTap(ctx, 2, 'Clear the Hush!')).closed;
      if (kind === 'blend_it') return !(await blendIt(ctx, 2)).closed;
      const r = await wordCraft(ctx, undefined, 'Spell it!');
      return r.success;
    });
    if (!ok) return;
    this.game.clearHush(key);
    this.save.clearedHush.push(key);
    sfx.pop();
    this.save.inventory.planks = (this.save.inventory.planks ?? 0) + 2;
    this.hud.refreshHotbar();
    this.hud.toast([h('span', { style: { fontSize: '30px' } }, '🪵'), en('+2 wood')]);
    this.addXp(5);
    this.achieve('first_hush');
    this.updateRestoration();
    const s = this.step();
    if (s?.kind === 'collect_wood') {
      if (this.woodCount() >= WOOD_NEEDED) this.advance();
      else {
        this.applyStep(false);
        const left = WOOD_NEEDED - this.woodCount();
        this.tiko(`${capital(NUMBER_WORDS[left - 1] ?? String(left))} more wood!`, `עוד ${left} עצים!`);
      }
    } else if (this.save.quest.done && this.game.hushCount() === 0) {
      this.tiko('All clear! The island is happy!', 'ניקינו הכול! האי שמח!');
    }
  }

  private async onEntity(name: EntityName) {
    if (this.busy) return;
    const s = this.step();
    if (name === 'tiko') {
      sfx.tap();
      if (s) this.tiko(s.tiko.en, s.tiko.he);
      else this.tiko('I love this island! What shall we build?', 'אני אוהב את האי הזה! מה נבנה?');
      return;
    }
    if (name === 'puppy') {
      const pet = this.save.quest.petName;
      void speech.say(pet ? `Woof! Woof! I am ${pet}!` : 'Woof!', 'narrator', { interrupt: true });
      this.hud.bubble('puppy', pet ? `Woof! I am ${pet}!` : 'Woof! Woof!', null, 2500);
      return;
    }
    if (this.game.distanceTo(name) > TALK_RANGE + (name === 'gate' ? 1 : 0)) {
      this.tiko("Let's walk closer!", 'בואו נתקרב!');
      return;
    }
    if (name === 'granny') return this.talkGranny();
    if (name === 'bench') return this.openBench();
    if (name === 'gate') return this.gateTap();
  }

  private async talkGranny() {
    const s = this.step();
    if (s?.kind === 'talk_intro') {
      const r = await this.withActivity(() => conversation(this.ctx(), DIALOGUES.granny_intro));
      if (r.completed) this.advance();
      return;
    }
    if (s?.kind === 'talk_thanks' && this.save.quest.gateOpen) {
      const r = await this.withActivity(() => conversation(this.ctx(), DIALOGUES.granny_thanks));
      if (!r.completed) return;
      this.advance();
      this.save.milestones.push('quest');
      this.achieve('quest');
      await this.celebrate('🎂', 'Thank you, hero!', '', 'עזרתם לסבתא! האי חזר לצבעים. עכשיו אפשר לבנות מה שרוצים!');
      this.dailyHush(true);
      return;
    }
    if (this.save.quest.done) {
      const id = IDLE_CHATS[this.idleChat++ % IDLE_CHATS.length];
      await this.withActivity(() => conversation(this.ctx(), DIALOGUES[id]));
      return;
    }
    this.hud.bubble('granny', 'Hello, dear!', this.save.learner.level <= 2 ? 'שלום, יקירי!' : null, 3000);
    void speech.say('Hello, dear!', 'granny', { interrupt: true });
  }

  private async openBench() {
    const s = this.step();
    const recipes = WORDS.filter((w) => w.craft && !(w.craft.gives === 'key' && (this.save.quest.gateOpen || (this.save.inventory.key ?? 0) > 0)));
    const choice = await this.withActivity(
      () =>
        new Promise<WordItem | null>((resolve) => {
          const cards = recipes.map((w) => {
            const out = BLOCKS[Object.values(B).find((id) => BLOCKS[id]?.key === w.craft!.gives) ?? -1];
            const c = h('div.recipe', { class: w.craft!.gives === 'key' && s?.kind === 'craft_key' ? 'goal' : '' }, h('div.e', null, w.emoji), en(w.en), h('div.gives', null, en(`→ ${out ? `${out.emoji} ×${w.craft!.count}` : '🔑'}`)));
            c.addEventListener('click', () => {
              ov.remove();
              resolve(w);
            });
            return c;
          });
          const ov = h(
            'div.overlay',
            null,
            h('div.panel', null, btn('✕', () => (ov.remove(), resolve(null)), 'small ghost close'), h('h2', null, en('Word Bench')), h('div.sub', null, 'בחרו מה להכין. כל מילה הופכת לחפץ אמיתי!'), h('div.recipes', null, ...cards)),
          );
          this.overlays.append(ov);
          void speech.say('What shall we make?', 'tiko', { interrupt: true });
        }),
    );
    if (!choice) return;
    const r = await this.withActivity(() => wordCraft(this.ctx(), choice, 'Word Bench'));
    if (!r.success) return;
    const gives = choice.craft!.gives;
    this.save.inventory[gives] = (this.save.inventory[gives] ?? 0) + choice.craft!.count;
    if (!this.save.crafted.includes(choice.id)) this.save.crafted.push(choice.id);
    if (this.save.crafted.length >= 3) this.achieve('crafter');
    this.hud.refreshHotbar();
    this.addXp(10);
    if (gives === 'key') {
      this.achieve('key');
      this.save.milestones.push('key');
      if (this.step()?.kind === 'craft_key') this.advance();
    } else {
      this.tiko(`You made ${choice.en}! Let's build!`, 'הכנתם! בואו נבנה!');
    }
  }

  private async gateTap() {
    const q = this.save.quest;
    if (q.gateOpen) return;
    const s = this.step();
    if ((this.save.inventory.key ?? 0) > 0) {
      this.save.inventory.key = 0;
      q.gateOpen = true;
      this.game.openGate();
      sfx.fanfare();
      this.achieve('puppy');
      this.save.milestones.push('puppy');
      await this.namePet();
      this.game.petFollowing = true;
      if (s?.kind === 'open_gate') this.advance();
      this.updateRestoration();
      return;
    }
    this.tiko('The gate is locked. We need a key!', 'השער נעול. צריך מפתח!');
    if (s?.kind === 'go_gate') this.advance();
  }

  private namePet(): Promise<void> {
    return this.withActivity(
      () =>
        new Promise<void>((resolve) => {
          const opts = PET_NAMES.map((n) => {
            const say = h('button.say', { type: 'button' }, '🔊');
            say.addEventListener('click', (e) => {
              e.stopPropagation();
              void speech.say(n, 'word', { interrupt: true });
            });
            const a = h('div.answer', null, h('span.e', null, '🐶'), en(n), say);
            a.addEventListener('click', async () => {
              this.save.quest.petName = n;
              ov.remove();
              await speech.say(`Hello, ${n}!`, 'tiko', { interrupt: true });
              resolve();
            });
            return a;
          });
          const ov = h('div.overlay', null, h('div.panel', null, h('div.big-emoji', null, '🐶'), h('h2', null, en('A puppy! What is its name?')), h('div.sub', null, 'בחרו שם לכלבלב'), h('div.answers', null, ...opts)));
          this.overlays.append(ov);
          void speech.say('A puppy! What is its name?', 'tiko', { interrupt: true });
        }),
    );
  }

  private onMined(id: number) {
    const key = BLOCKS[id].key;
    this.save.inventory[key] = (this.save.inventory[key] ?? 0) + 1;
    sfx.mine();
    this.sayBlock(id);
    this.hud.refreshHotbar();
    if (this.step()?.kind === 'collect_wood' && (id === B.LOG || id === B.PLANKS)) {
      this.applyStep(false);
      if (this.woodCount() >= WOOD_NEEDED) this.advance();
    }
  }

  private onPlaced(x: number, y: number, z: number, id: number) {
    const key = BLOCKS[id].key;
    this.save.inventory[key] = Math.max(0, (this.save.inventory[key] ?? 0) - 1);
    sfx.place();
    this.hud.refreshHotbar();
    this.placedCount++;
    if (this.save.worldEdits.length + this.placedCount >= 20) this.achieve('builder');
    const s = this.step();
    if (s?.kind === 'build_bridge' && this.game.isBridgeCell(x, y, z) && (id === B.PLANKS || id === B.LOG)) {
      const p = this.game.bridgeProgress();
      this.applyStep(false);
      void speech.say(capital(NUMBER_WORDS[p.filled - 1] ?? String(p.filled)) + '!', 'tiko', { interrupt: true });
      this.hud.bubble('tiko', `${capital(NUMBER_WORDS[p.filled - 1] ?? String(p.filled))}!`, null, 1500);
      if (p.filled >= p.total) {
        this.save.quest.bridgeBuilt = true;
        this.achieve('bridge');
        this.save.milestones.push('bridge');
        this.game.showBridgeGhosts(false);
        void this.celebrate('🌉', 'A bridge!', '', 'בניתם גשר! עכשיו אפשר לעבור את הנהר').then(() => this.advance());
      }
    }
  }

  private onCannot(r: 'empty' | 'far' | 'self' | 'unbreakable') {
    if (r === 'empty') this.tiko('No blocks! Mine some first.', 'אין בלוקים! קודם חוצבים.');
    if (r === 'far') this.tiko('Too far! Walk closer.', 'רחוק מדי! בואו נתקרב.');
  }

  private openWordex() {
    if (this.busy) return;
    this.newCards = 0;
    this.hud.setNewCards(0);
    this.busy = true;
    this.overlays.style.pointerEvents = 'auto';
    wordex(this.overlays, this.engine, this.save.lanternDays, this.save.achievements, () => {
      this.busy = false;
      this.overlays.style.pointerEvents = 'none';
    });
  }

  // ---------- session rhythm ----------
  private async greet() {
    await wait(900);
    const now = Date.now();
    const due = Object.values(this.engine.state.items).filter((ip) => ABILITIES.some((a) => ip.abilities[a] && ip.abilities[a]!.due <= now && ip.abilities[a]!.box > 0 && ip.abilities[a]!.box < 5)).length;
    const name = this.save.meta.name;
    const mem = this.save.milestones.includes('puppy') ? `Remember when we found ${this.save.quest.petName ?? 'the puppy'}?` : this.save.milestones.includes('bridge') ? 'Remember our bridge?' : '';
    const s = this.step();
    if (s && this.save.quest.step === 0) {
      this.tiko(`Hi ${name}! I am Tiko!`, `היי ${name}! אני טיקו, הינשוף שלך!`, 4000);
      await wait(4200);
      this.applyStep(true);
    } else if (due > 0) {
      this.tiko(`Hi ${name}! ${capital(NUMBER_WORDS[Math.min(due, 10) - 1])} words want to see you again!`, `היי ${name}! ${due} מילים מחכות לך בבלוקים האפורים!`);
    } else {
      this.tiko(`Hi ${name}! ${mem}`.trim(), `היי ${name}! טוב לראות אותך!`);
      if (s) setTimeout(() => !this.busy && this.applyStep(true), 5000);
    }
  }

  private markLantern() {
    const today = dayKey(Date.now());
    if (!this.save.lanternDays.includes(today)) this.save.lanternDays.push(today);
    if (this.save.lanternDays.length > 60) this.save.lanternDays.shift();
    const now = new Date();
    const sunday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay()).getTime();
    const week = this.save.lanternDays.filter((d) => new Date(d + 'T12:00:00').getTime() >= sunday).length;
    if (week >= 4) this.achieve('week4');
  }

  /** After the quest, a few Hush blocks return each day so practice continues in free play. */
  private dailyHush(force = false) {
    if (!this.save.quest.done) return;
    const tag = `respawn:${dayKey(Date.now())}`;
    if (!force && (this.save.milestones.includes(tag) || this.game.hushCount() >= 3)) return;
    if (!this.save.milestones.includes(tag)) this.save.milestones.push(tag);
    const spots = this.engine.shuffle(HUSH_SPOTS).slice(0, 6);
    const keys = this.game.spawnHush(spots);
    this.save.clearedHush = this.save.clearedHush.filter((k) => !keys.includes(k));
    this.save.milestones = this.save.milestones.filter((m) => !m.startsWith('respawn:') || m === tag);
  }

  private tick() {
    if (this.sleeping || document.hidden) return;
    const today = dayKey(Date.now());
    this.save.playSeconds[today] = (this.save.playSeconds[today] ?? 0) + 1;
    const limit = this.save.settings.dailyLimitMin * 60;
    const played = this.save.playSeconds[today];
    if (limit > 0) {
      const left = limit - played;
      if (left <= 300) this.game.setDusk(1 - left / 300);
      if (left <= 300 && !this.windDownSaid && !this.busy) {
        this.windDownSaid = true;
        this.tiko('The sun is going down. Let’s finish this and rest soon!', 'השמש שוקעת. בואו נסיים את מה שאנחנו עושים ונלך לנוח!');
      }
      if (left <= 0 && !this.busy) return void this.sleep();
    }
    if (tooLate(this.save.settings.noPlayAfter) && !this.busy) return void this.sleep();
    // gentle nudge if nothing happened for a while
    if (!this.busy && performance.now() - this.lastProgressAt > 75000) {
      this.lastProgressAt = performance.now();
      const s = this.step();
      if (s) this.tiko(s.tiko.en, s.tiko.he);
    }
  }

  private async sleep() {
    if (this.sleeping) return;
    this.sleeping = true;
    this.persist();
    await this.wrapUp();
    this.finish();
    const el = h('div.sleep', null, h('div', null, h('div.e', null, '🦉💤'), h('h1', null, en('Tiko is sleepy. See you tomorrow!')), h('div', { style: { fontSize: '22px', marginBottom: '20px' } }, 'טיקו הולך לישון. נתראה מחר!'), btn('👋', () => (el.remove(), this.onExit()), 'primary')));
    this.host.append(el);
    void speech.say('Good night! See you tomorrow!', 'tiko', { interrupt: true });
  }

  /** Session summary: what the child practised today, said by Tiko. */
  private async wrapUp() {
    const today = dayKey(Date.now());
    const ids = [...new Set(this.engine.state.events.filter((e) => dayKey(e.ts) === today).map((e) => e.itemId))];
    const words = ids.map((id) => this.engine.byId.get(id)).filter(Boolean).slice(-6) as WordItem[];
    if (!words.length) return;
    const list = words.map((w) => w.en);
    const sentence = list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}` : list[0];
    await new Promise<void>((resolve) => {
      const el = h(
        'div.celebrate',
        null,
        h('div.box', null, h('div.e', null, '🦉'), h('h1', null, en('Today you practised:')), h('div', { style: { fontSize: '56px' } }, words.map((w) => w.emoji).join(' ')), h('div', { style: { fontSize: '24px', margin: '8px 0' } }, en(list.join(' · '))), btn('👍', () => (el.remove(), resolve()), 'primary')),
      );
      this.layer.append(el);
      void speech.say(`Today you practised ${sentence}! Great work!`, 'tiko', { interrupt: true });
      setTimeout(() => el.isConnected && (el.remove(), resolve()), 9000);
    });
  }

  async exit() {
    if (this.busy || this.ended) return;
    this.busy = true;
    this.persist();
    await this.wrapUp();
    this.finish();
    this.onExit();
  }

  private finish() {
    if (this.ended) return;
    this.ended = true;
    this.engine.endSession();
    this.persist();
    this.timers.forEach((t) => clearInterval(t));
    cancelAnimationFrame(this.raf);
    document.removeEventListener('visibilitychange', this.onVisibility);
    void speech.stop();
    this.game.dispose();
    clear(this.layer);
    this.layer.remove();
  }

  private onVisibility = () => {
    if (document.hidden) this.persist();
  };

  persist() {
    this.save.worldEdits = [...this.game.world.edits.entries()];
    this.save.learner = this.engine.state;
    saveProfile(this.save);
  }
}

export function tooLate(noPlayAfter: string | null): boolean {
  if (!noPlayAfter) return false;
  const [hh, mm] = noPlayAfter.split(':').map(Number);
  const n = new Date();
  return n.getHours() > hh || (n.getHours() === hh && n.getMinutes() >= mm);
}
