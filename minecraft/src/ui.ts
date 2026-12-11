import { ItemStack, Player, system } from '@minecraft/server';
import { ActionFormData, ActionFormResponse, FormCancelationReason, MessageFormData, MessageFormResponse, ModalFormData, ModalFormResponse } from '@minecraft/server-ui';

type AnyForm = ActionFormData | MessageFormData | ModalFormData;
type AnyResponse = ActionFormResponse | MessageFormResponse | ModalFormResponse;

const wait = (ticks: number) => new Promise<void>((r) => system.runTimeout(() => r(), ticks));

/** Show a form, retrying while the player is busy (e.g. another screen is still closing). */
export async function show<T extends AnyResponse>(player: Player, form: AnyForm): Promise<T | undefined> {
  for (let i = 0; i < 20; i++) {
    if (!player.isValid) return undefined;
    const r = (await (form as ActionFormData).show(player)) as unknown as T;
    if (r.canceled && r.cancelationReason === FormCancelationReason.UserBusy) {
      await wait(10);
      continue;
    }
    return r;
  }
  return undefined;
}

export { wait };

/** Give items, dropping them at the player's feet if the inventory is full. */
export function give(player: Player, item: string, count: number) {
  try {
    const inv = player.getComponent('minecraft:inventory');
    const rest = inv?.container?.addItem(new ItemStack(item, count));
    if (rest) player.dimension.spawnItem(rest, player.location);
  } catch (e) {
    console.warn(`[WordCraft] give ${item} failed: ${e}`);
  }
}

export function countItems(player: Player, match: (typeId: string) => boolean): number {
  const c = player.getComponent('minecraft:inventory')?.container;
  if (!c) return 0;
  let n = 0;
  for (let i = 0; i < c.size; i++) {
    const it = c.getItem(i);
    if (it && match(it.typeId)) n += it.amount;
  }
  return n;
}

export function hasItem(player: Player, typeId: string) {
  return countItems(player, (t) => t === typeId) > 0;
}

export function actionbar(player: Player, text: string) {
  try {
    player.onScreenDisplay.setActionBar(text);
  } catch {
    /* ignore */
  }
}

export function sparkle(player: Player, at = player.location) {
  try {
    for (let i = 0; i < 6; i++)
      player.dimension.spawnParticle('minecraft:villager_happy', { x: at.x + (Math.random() - 0.5) * 1.5, y: at.y + 0.5 + Math.random() * 1.5, z: at.z + (Math.random() - 0.5) * 1.5 });
  } catch {
    /* particle may not exist on some versions */
  }
}

export function sfx(player: Player, id: string, pitch = 1) {
  try {
    player.playSound(id, { volume: 0.8, pitch });
  } catch {
    /* ignore */
  }
}
