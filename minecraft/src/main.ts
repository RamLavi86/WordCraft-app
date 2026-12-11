import { Player, system, world } from '@minecraft/server';
import { BOOK_ID, HUSH_ID } from './data';
import { greet, heldItemTick, hushTick, label, openHush, playTimeTick, taskTick } from './game';
import { openBook } from './menu';
import { forget, resetPlayer, save, session, startAutosave } from './store';
import { give, hasItem } from './ui';

/** Every player always carries a Word Book (given again after respawning if lost). */
function ensureBook(player: Player) {
  if (!hasItem(player, BOOK_ID)) give(player, BOOK_ID, 1);
}

world.afterEvents.playerSpawn.subscribe((e) => {
  const player = e.player;
  system.runTimeout(() => {
    if (!player.isValid) return;
    ensureBook(player);
    if (e.initialSpawn) void greet(player);
  }, 40);
});

world.afterEvents.itemUse.subscribe((e) => {
  if (e.itemStack.typeId === BOOK_ID) void openBook(e.source);
});

// Hush blocks: tap (use) or hit them
world.beforeEvents.playerInteractWithBlock.subscribe((e) => {
  if (e.block.typeId !== HUSH_ID) return;
  e.cancel = true;
  if (!e.isFirstEvent) return;
  const player = e.player;
  const loc = e.block.location;
  system.run(() => void openHush(player, loc));
});

world.afterEvents.entityHitBlock.subscribe((e) => {
  if (e.damagingEntity.typeId !== 'minecraft:player' || e.hitBlock.typeId !== HUSH_ID) return;
  void openHush(e.damagingEntity as Player, e.hitBlock.location);
});

// The world names itself in English
world.afterEvents.entityHitEntity.subscribe((e) => {
  if (e.damagingEntity.typeId === 'minecraft:player') label(e.damagingEntity as Player, 'e', e.hitEntity.typeId);
});
world.afterEvents.playerInteractWithEntity.subscribe((e) => label(e.player, 'e', e.target.typeId));
world.afterEvents.playerBreakBlock.subscribe((e) => label(e.player, 'b', e.brokenBlockPermutation.type.id));

world.afterEvents.playerLeave.subscribe((e) => forget(e.playerId));
world.beforeEvents.playerLeave.subscribe((e) => {
  const p = e.player;
  system.run(() => {
    if (p.isValid) save(p);
  });
});

// Commands for grown-ups: /scriptevent wordcraft:book | wordcraft:hush | wordcraft:reset
system.afterEvents.scriptEventReceive.subscribe((e) => {
  const p = e.sourceEntity;
  if (!p || p.typeId !== 'minecraft:player') return;
  const player = p as Player;
  if (e.id === 'wordcraft:book') give(player, BOOK_ID, 1);
  if (e.id === 'wordcraft:reset') {
    resetPlayer(player);
    player.sendMessage('WordCraft progress reset.');
  }
  if (e.id === 'wordcraft:hush') {
    const s = session(player);
    s.profile.hush.lastSpawn = 0;
    s.profile.hush.spawned = 0;
    s.profile.hush.active = null;
  }
});

startAutosave();
system.runInterval(hushTick, 600);
system.runInterval(taskTick, 40);
system.runInterval(heldItemTick, 10);
system.runInterval(playTimeTick, 200);
console.log('[WordCraft] loaded');
