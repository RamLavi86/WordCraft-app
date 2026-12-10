import { BLOCK_BY_KEY, blockIcon } from '../game/blocks';
import type { Game, Mode } from '../game/game';
import { clear, en, h } from './dom';

const PLACEABLE = ['planks', 'log', 'dirt', 'grass', 'stone', 'sand', 'brick', 'glass', 'lamp', 'leaves', 'flower'];

export interface HudHandlers {
  onWordex(): void;
  onMenu(): void;
  onModeChange(m: Mode): void;
}

export class Hud {
  root = h('div.hud');
  private lvl = h('div.lvl', null, '1');
  private bar = h('i');
  private title = h('div.title');
  private quest = h('div.quest-pill');
  private hotbar = h('div.hotbar');
  private mineBtn: HTMLButtonElement;
  private buildBtn: HTMLButtonElement;
  private bubbles = new Map<string, { el: HTMLElement; until: number }>();
  private icons = new Map<string, string>();
  private cardsBadge = h('span.badge.hidden', null, '');
  private toastEl: HTMLElement | null = null;

  constructor(private game: Game, private inv: Record<string, number>, private handlers: HudHandlers) {
    const wordexBtn = h('button.icon-btn', { type: 'button', 'aria-label': 'Word cards' }, '📖', this.cardsBadge);
    wordexBtn.addEventListener('click', () => handlers.onWordex());
    const menuBtn = h('button.icon-btn', { type: 'button', 'aria-label': 'Menu' }, '🏠');
    menuBtn.addEventListener('click', () => handlers.onMenu());
    this.root.append(
      h('div.topbar', null, h('div.xp', null, this.lvl, h('div', null, this.title, h('div.bar', null, this.bar))), this.quest, h('div.spacer'), wordexBtn, menuBtn),
    );
    this.root.append(this.makeJoystick());

    this.mineBtn = h('button.round', { type: 'button', 'aria-label': 'Mine' }, '⛏️');
    this.buildBtn = h('button.round', { type: 'button', 'aria-label': 'Build' }, '🧱');
    const jump = h('button.round', { type: 'button', 'aria-label': 'Jump' }, '⬆️');
    const look = h('button.round', { type: 'button', 'aria-label': 'Turn' }, '🔄');
    this.mineBtn.addEventListener('click', () => this.setMode('mine'));
    this.buildBtn.addEventListener('click', () => this.setMode('build'));
    jump.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      game.body.jump();
    });
    look.addEventListener('click', () => (game.cam.yaw = game.body.yaw + Math.PI));
    this.root.append(h('div.actions', null, this.mineBtn, this.buildBtn, look, jump));
    this.root.append(this.hotbar);
    for (const k of PLACEABLE) if (BLOCK_BY_KEY[k]) this.icons.set(k, blockIcon(game.atlas, BLOCK_BY_KEY[k].id));
    this.setMode('mine');
  }

  private makeJoystick() {
    const knob = h('div.knob');
    const pad = h('div.joystick', null, knob);
    let id: number | null = null;
    const R = 60;
    const set = (e: PointerEvent) => {
      const r = pad.getBoundingClientRect();
      let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const len = Math.hypot(dx, dy);
      if (len > R) {
        dx = (dx / len) * R;
        dy = (dy / len) * R;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.game.move.set(dx / R, -dy / R);
    };
    pad.addEventListener('pointerdown', (e) => {
      id = e.pointerId;
      pad.setPointerCapture(e.pointerId);
      set(e);
    });
    pad.addEventListener('pointermove', (e) => e.pointerId === id && set(e));
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null;
      knob.style.transform = '';
      this.game.move.set(0, 0);
    };
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);
    return pad;
  }

  setMode(m: Mode) {
    this.game.mode = m;
    this.mineBtn.classList.toggle('on', m === 'mine');
    this.buildBtn.classList.toggle('on', m === 'build');
    this.hotbar.style.opacity = m === 'build' ? '1' : '0.75';
    this.handlers.onModeChange(m);
    this.refreshHotbar();
  }

  refreshHotbar() {
    clear(this.hotbar);
    const keys = PLACEABLE.filter((k) => (this.inv[k] ?? 0) > 0 || k === 'planks');
    if (!keys.includes(this.game.selected) && keys.length) this.game.selected = keys[0];
    for (const k of keys) {
      const n = this.inv[k] ?? 0;
      const s = h('div.slot', { class: `${k === this.game.selected ? 'sel' : ''} ${n === 0 ? 'empty' : ''}` }, h('img', { src: this.icons.get(k) ?? '', alt: k }), h('span.n', null, String(n)));
      s.addEventListener('click', () => {
        this.game.selected = k;
        if (this.game.mode !== 'build') this.setMode('build');
        else this.refreshHotbar();
      });
      this.hotbar.append(s);
    }
  }

  setXp(level: number, frac: number, title: string) {
    this.lvl.textContent = String(level);
    this.bar.style.width = `${Math.round(frac * 100)}%`;
    clear(this.title);
    this.title.append(en(title));
  }

  setQuest(text: string | null, progress?: string) {
    clear(this.quest);
    this.quest.classList.toggle('hidden', !text);
    if (text) this.quest.append('🎯 ', h('span', null, text), progress ? h('b', null, progress) : '');
  }

  setNewCards(n: number) {
    this.cardsBadge.textContent = String(n);
    this.cardsBadge.classList.toggle('hidden', n === 0);
  }

  /** Speech bubble over a character; English always shown, Hebrew shown as support. */
  bubble(who: 'tiko' | 'granny' | 'puppy', enText: string, heText: string | null, ms = 5000) {
    this.bubbles.get(who)?.el.remove();
    const el = h('div.bubble', null, h('span.who', null, who === 'tiko' ? 'Tiko' : who === 'granny' ? 'Granny' : '🐶'), en(enText), heText ? h('span.he', null, heText) : null);
    this.root.append(el);
    this.bubbles.set(who, { el, until: performance.now() + ms });
  }

  toast(content: (Node | string)[], ms = 2600) {
    this.toastEl?.remove();
    const t = h('div.toast', null, ...content);
    this.root.append(t);
    this.toastEl = t;
    setTimeout(() => t.remove(), ms);
  }

  /** Called every frame to keep bubbles attached to characters. */
  update() {
    const now = performance.now();
    for (const [who, b] of this.bubbles) {
      if (now > b.until) {
        b.el.remove();
        this.bubbles.delete(who);
        continue;
      }
      const p = this.game.screenPos(who as 'tiko');
      const half = b.el.offsetWidth / 2 + 8;
      b.el.style.left = `${Math.max(half, Math.min(window.innerWidth - half, p.x))}px`;
      b.el.style.top = `${Math.max(150, p.y)}px`;
      b.el.style.opacity = p.visible ? '1' : '0';
    }
  }
}

