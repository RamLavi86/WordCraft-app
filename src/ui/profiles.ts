import type { FamilySave, ProfileMeta } from '../services/storage';
import { btn, clear, en, h } from './dom';

export const AVATARS = ['🦊', '🐼', '🐯', '🐸', '🐵', '🐧', '🦁', '🐲'];
export const SHIRTS = ['#ef476f', '#118ab2', '#06d6a0', '#ffd166', '#8c6bb1', '#f4a259'];

/** Big-tile profile picker: no reading or typing needed for a child. */
export function profilePicker(host: HTMLElement, family: FamilySave, onPick: (p: ProfileMeta) => void, onParent: () => void) {
  const tiles = family.profiles.map((p) => {
    const t = h('button.ptile', { type: 'button' }, h('div', null, h('div.a', null, p.avatar), h('div.n', null, p.name)));
    t.addEventListener('click', () => onPick(p));
    return t;
  });
  const add = h('button.ptile.add', { type: 'button', 'aria-label': 'Add player' }, '＋');
  add.addEventListener('click', onParent);
  const el = h(
    'div.picker',
    null,
    btn('⚙️ הורים', onParent, 'small ghost corner'),
    h(
      'div.logo',
      null,
      h('h1', null, en('WordCraft Island')),
      h('div', { style: { fontSize: '22px' } }, family.profiles.length ? 'מי משחק היום?' : 'ברוכים הבאים! הורה, לחצו כאן כדי ליצור שחקן'),
      h('div.profiles', null, ...tiles, add),
    ),
  );
  host.append(el);
  return el;
}

/** Create a child profile (done by the parent, behind the parent gate). */
export function createProfileForm(host: HTMLElement): Promise<ProfileMeta | null> {
  return new Promise((resolve) => {
    let age = 8, avatar = AVATARS[0], shirt = SHIRTS[0];
    const name = h('input', { type: 'text', maxlength: '14', placeholder: 'שם / כינוי', style: { fontSize: '26px', textAlign: 'center' } }) as HTMLInputElement;
    const opts = <T,>(values: T[], label: (v: T) => Node | string, get: () => T, set: (v: T) => void) => {
      const wrap = h('div.opts');
      const draw = () => {
        clear(wrap);
        values.forEach((v) => {
          const b = h('button.opt', { type: 'button', class: v === get() ? 'sel' : '' }, label(v));
          b.addEventListener('click', () => {
            set(v);
            draw();
          });
          wrap.append(b);
        });
      };
      draw();
      return wrap;
    };
    const panel = h(
      'div.panel',
      null,
      h('h2', null, 'שחקן חדש'),
      h(
        'div.form',
        null,
        name,
        h('div', null, 'גיל'),
        opts([6, 7, 8, 9, 10, 11], (v) => String(v), () => age, (v) => (age = v)),
        h('div', null, 'דמות'),
        opts(AVATARS, (v) => v, () => avatar, (v) => (avatar = v)),
        h('div', null, 'צבע חולצה'),
        opts(SHIRTS, (v) => h('span', { style: { display: 'inline-block', width: '34px', height: '34px', borderRadius: '50%', background: v } }), () => shirt, (v) => (shirt = v)),
        h(
          'div.opts',
          null,
          btn('ביטול', () => {
            ov.remove();
            resolve(null);
          }),
          btn('יצירה ✓', () => {
            const n = name.value.trim() || 'Player';
            ov.remove();
            resolve({ id: `p_${Date.now().toString(36)}`, name: n, avatar, shirt, age, createdAt: Date.now() });
          }, 'primary'),
        ),
      ),
    );
    const ov = h('div.overlay', null, panel);
    host.append(ov);
    setTimeout(() => name.focus(), 50);
  });
}
