import type { LearningEngine } from '../core/learning/engine';
import { cardTier } from '../core/learning/mastery';
import { ACHIEVEMENTS } from '../content/quest';
import { speech } from '../services/audio';
import { btn, en, h } from './dom';

/** The Wordex: collected word cards (bronze → silver → gold), this week's lanterns and trophies. */
export function wordex(host: HTMLElement, engine: LearningEngine, lanternDays: string[], achievements: string[], onClose: () => void) {
  // collected cards first (best tier first), then the ones still to find
  const rank = { gold: 0, silver: 1, bronze: 2, none: 3 } as const;
  const ordered = [...engine.words].sort((a, b) => rank[cardTier(engine.progress(a.id))] - rank[cardTier(engine.progress(b.id))]);
  const cards = ordered.map((w) => {
    const tier = cardTier(engine.progress(w.id));
    const c = h('div.wcard', { class: tier }, h('div.e', null, tier === 'none' ? '❔' : w.emoji), tier === 'none' ? '' : en(w.en), h('div', { style: { fontSize: '14px', color: '#6b5b85' } }, tier === 'none' ? '' : w.he));
    if (tier !== 'none')
      c.addEventListener('click', async () => {
        await speech.say(w.en, 'word', { interrupt: true });
        if (w.sentence) await speech.say(w.sentence, 'narrator');
      });
    return c;
  });
  const collected = cards.length - engine.words.filter((w) => cardTier(engine.progress(w.id)) === 'none').length;

  // lanterns for this week (Sunday-first, Israeli week)
  const now = new Date();
  const sunday = new Date(now);
  sunday.setDate(now.getDate() - now.getDay());
  const days = [...Array(7)].map((_, i) => {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return h('span', { class: lanternDays.includes(k) ? '' : 'off' }, '🏮');
  });

  const ov = h(
    'div.overlay',
    null,
    h(
      'div.panel',
      { style: { width: 'min(1000px, 96vw)' } },
      btn('✕', () => (ov.remove(), onClose()), 'small ghost close'),
      h('h2', null, en(`Wordex · ${collected} / ${cards.length}`)),
      h('div.sub', null, 'כל מילה היא קלף: ארד ← כסף ← זהב ככל שלומדים אותה טוב יותר. לחצו על קלף כדי לשמוע.'),
      h('div.lanterns', null, ...days),
      h('div.trophies', null, ...ACHIEVEMENTS.map((a) => h('div.trophy', { class: achievements.includes(a.id) ? '' : 'locked' }, `${a.emoji} `, en(a.en)))),
      h('div.wordex', null, ...cards),
    ),
  );
  host.append(ov);
}
