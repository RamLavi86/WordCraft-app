// End-to-end run of the real add-on code against the fake Minecraft in tests/mock.
// Plays several in-game days for a 7-year-old and a 10-year-old and checks what happens.
import * as mc from './mock/server';
import * as ui from './mock/ui';

const realNow = Date.now;
Date.now = () => mc.fakeNow;

let failures = 0;
const check = (ok: boolean, what: string) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`);
  if (!ok) failures++;
};

/** A scripted child: answers most questions right, sometimes wrong, follows a menu plan. */
function child(opts: { age: number; menu: string[]; wrongRate: number }) {
  const lastWord = () => {
    for (let i = mc.sounds.length - 1; i >= 0; i--) if (mc.sounds[i].startsWith('wc.en.')) return mc.sounds[i].slice(6);
    return '';
  };
  return (f: ui.ShownForm) => {
    const t = f.title;
    if (t.includes('Who is playing')) return { selection: [7, 8, 9, 10, 11].indexOf(opts.age) };
    if (t.includes('Word Book')) {
      const next = opts.menu.shift();
      if (!next) return { canceled: true, cancelationReason: 'UserClosed' };
      const i = f.buttons.findIndex((b) => b.text.includes(next));
      return { selection: i };
    }
    if (t.includes('Grown-ups')) {
      const [a, b] = f.fields[0].match(/\d+/g)!.map(Number);
      return { formValues: [String(a * b)] };
    }
    if (t === 'Parents') {
      const seen = (globalThis as any).__logSeen;
      (globalThis as any).__logSeen = true;
      return { selection: seen ? f.buttons.length - 1 : 0 };
    }
    if (t === 'Play time and progress') return { selection: 0 };
    const wrong = Math.random() < opts.wrongRate;
    if (t.includes('Listen!') || t.includes('Read!')) {
      const word = t.includes('Read!') ? f.body.trim().replace(/§./g, '').trim() : lastWord();
      const right = f.buttons.findIndex((b, i) => i > 0 && b.icon?.endsWith('/' + word));
      const other = f.buttons.findIndex((b, i) => i > 0 && i !== right);
      return { selection: wrong && other > 0 ? other : right };
    }
    if (t.includes('Spell it')) {
      const word = lastWord();
      const right = f.buttons.findIndex((b) => b.text.replace(/§./g, '') === word);
      const other = f.buttons.findIndex((b, i) => i > 0 && i !== right);
      return { selection: wrong ? other : right };
    }
    if (t.includes('Type the word')) return { formValues: [wrong ? 'xx' : lastWord()] };
    return { canceled: true, cancelationReason: 'UserClosed' };
  };
}

async function main() {
  await import('../src/main');
  const store = await import('../src/store');
  const { CHAPTERS } = await import('../src/data');

  // ---------- day 1: a 7-year-old joins
  const neta = new mc.Player('p1', 'Arbel');
  mc.addPlayer(neta);
  mc.world.afterEvents.playerSpawn.fire({ player: neta, initialSpawn: true });
  await mc.advance(600);
  check(neta.inv.items.some((i) => i?.typeId === 'wordcraft:word_book'), 'new player gets a Word Book');
  check(mc.sounds.includes('wc.l.welcome_first.he') && mc.sounds.includes('wc.l.welcome_first.en'), 'Tiko greets in Hebrew and English');

  ui.setAnswerer(child({ age: 7, menu: ['Play!'], wrongRate: 0.1 }));
  mc.sounds.length = 0;
  mc.world.afterEvents.itemUse.fire({ source: neta, itemStack: new mc.ItemStack('wordcraft:word_book') });
  await mc.advance(3000);
  const s = store.session(neta);
  check(s.profile.age === 7, 'grown-up chose age 7');
  check(mc.sounds.includes('wc.l.chapter1.en'), 'story chapter 1 intro is spoken');
  const kinds = new Set(ui.shown.map((f) => f.title));
  check(kinds.has('§lListen!') && !kinds.has('§lRead!') && !kinds.has('§lSpell it!'), 'age 7 only gets listening questions');
  check(s.engine.state.events.length >= 5, `practice recorded answers (${s.engine.state.events.length})`);
  check(mc.sounds.some((x) => x.startsWith('wc.he.')), 'new words are explained in Hebrew');
  check(neta.inv.items.some((i) => i?.typeId === 'minecraft:emerald'), 'practice gives emeralds');
  check(s.profile.tasks.ids.length === 3, 'three daily tasks were set');

  // ---------- the world names itself
  mc.sounds.length = 0;
  mc.world.afterEvents.entityHitEntity.fire({ damagingEntity: neta, hitEntity: { typeId: 'minecraft:pig' } });
  await mc.advance(200);
  check(mc.sounds.includes('wc.en.pig'), 'hitting a pig says "pig"');
  mc.world.afterEvents.playerBreakBlock.fire({ player: neta, brokenBlockPermutation: { type: { id: 'minecraft:oak_log' } } });
  await mc.advance(200);
  check(mc.sounds.includes('wc.en.wood'), 'breaking a log says "wood"');

  // ---------- a find task
  s.profile.tasks.ids[0] = 'find_cow';
  neta.dimension.entities.push({ typeId: 'minecraft:cow', location: { x: 3, y: 65, z: 2 } });
  mc.sounds.length = 0;
  await mc.advance(100);
  check(s.profile.tasks.done.includes('find_cow'), 'standing near a cow completes "Find a cow!"');
  check(mc.sounds.includes('wc.l.task_done.en'), 'Tiko celebrates the finished task');

  // ---------- Hush block
  s.profile.hush.lastSpawn = 0;
  await mc.advance(700);
  const active = s.profile.hush.active;
  if (!active) console.log('DEBUG hush', JSON.stringify(s.profile.hush), 'busy', s.busy, 'log', mc.log.slice(-5));
  check(!!active, `a Hush block appeared (${active})`);
  if (active) {
    const [x, y, z] = active.split(',').map(Number);
    check(neta.dimension.getBlock({ x, y, z }).typeId === 'wordcraft:hush_block', 'the Hush block is in the world');
    ui.setAnswerer(child({ age: 7, menu: [], wrongRate: 0 }));
    const ev = { block: neta.dimension.getBlock({ x, y, z }), player: neta, isFirstEvent: true, cancel: false };
    mc.world.beforeEvents.playerInteractWithBlock.fire(ev);
    await mc.advance(1500);
    check(ev.cancel === true, 'tapping the Hush block does not place blocks on it');
    check(neta.dimension.getBlock({ x, y, z }).typeId === 'minecraft:air', 'answering clears the Hush block');
    check(neta.dimension.dropped.length >= 2, `the Hush block drops treasure (${neta.dimension.dropped.map((d) => d.typeId.slice(10)).join(', ')})`);
  }

  // ---------- saving and loading
  store.save(neta);
  const xp = s.profile.xp;
  store.forget(neta.id);
  const s2 = store.session(neta);
  check(s2.profile.xp === xp && s2.profile.age === 7 && s2.engine.state.events.length > 0, `progress survives a reload (xp ${xp})`);
  const big = [...neta.props.values()].filter((v) => typeof v === 'string').map((v) => (v as string).length);
  check(Math.max(...big) <= 30000, `saved data fits Minecraft limits (largest ${Math.max(...big)} chars)`);

  // ---------- several days of play: a chapter takes days, then the next book opens
  let day = 0;
  while (store.session(neta).profile.chapter === 1 && day < 14) {
    day++;
    mc.setNow(mc.fakeNow + 24 * 3600 * 1000);
    ui.setAnswerer(child({ age: 7, menu: ['Play!', 'Play!', 'Play!'], wrongRate: 0.05 }));
    mc.world.afterEvents.itemUse.fire({ source: neta, itemStack: new mc.ItemStack('wordcraft:word_book') });
    await mc.advance(8000);
  }
  const s3 = store.session(neta);
  check(s3.profile.chapter === 2 && day >= 2, `chapter 1 finished after ${day} more days, book 2 opened`);
  check(s3.engine.state.level === 2, 'new words now come from book 2');
  check(neta.inv.items.some((i) => i?.typeId === 'minecraft:diamond') || neta.dimension.dropped.some((i) => i.typeId === 'minecraft:diamond'), 'finishing a book gives diamonds');

  // ---------- a 10-year-old gets reading and spelling
  const omer = new mc.Player('p2', 'Neta');
  mc.addPlayer(omer);
  mc.world.afterEvents.playerSpawn.fire({ player: omer, initialSpawn: true });
  await mc.advance(200);
  ui.shown.length = 0;
  for (let d = 0; d < 3; d++) {
    ui.setAnswerer(child({ age: 10, menu: ['Play!', 'Play!'], wrongRate: 0.1 }));
    mc.world.afterEvents.itemUse.fire({ source: omer, itemStack: new mc.ItemStack('wordcraft:word_book') });
    await mc.advance(6000);
    mc.setNow(mc.fakeNow + 24 * 3600 * 1000);
  }
  const titles = new Set(ui.shown.map((f) => f.title));
  check(titles.has('§lRead!') && titles.has('§lSpell it!'), 'age 10 also gets reading and spelling');
  check(store.session(omer).profile.age === 10, 'each child keeps their own age');

  // ---------- parent page
  ui.shown.length = 0;
  ui.setAnswerer(child({ age: 10, menu: ['Parents'], wrongRate: 0 }));
  mc.world.afterEvents.itemUse.fire({ source: omer, itemStack: new mc.ItemStack('wordcraft:word_book') });
  await mc.advance(300);
  const parents = ui.shown.find((f) => f.title === 'Parents');
  check(!!parents && parents.body.includes('Words') && parents.body.includes('listening'), 'parent page shows progress by skill');
  if (parents) console.log('\n--- parent page ---\n' + parents.body.replace(/§./g, '') + '\n');

  const logf = ui.shown.find((f) => f.title === 'Play time and progress');
  check(!!logf && logf.body.includes('Play time (last 14 days)') && logf.body.includes('Progress log') && logf.body.includes('New word:'), 'parent page has a play-time log and a progress log');
  if (logf) console.log('--- play time and progress ---\n' + logf.body.replace(/§./g, '').split('\n').slice(0, 30).join('\n') + '\n');
  const menu = ui.shown.find((f) => f.title === '§lWord Book');
  check(!!menu && menu.body.includes('||'), 'kids see progress bars in the Word Book');
  check(CHAPTERS.length === 8, '8 story books');
  Date.now = realNow;
  console.log(failures ? `\n${failures} FAILED` : '\nALL PASSED');
  process.exit(failures ? 1 : 0);
}
main().catch((e) => {
  console.error('CRASH', e);
  process.exit(1);
});
