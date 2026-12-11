// A small fake of @minecraft/server, enough to run the add-on's real code in Node.
type Handler = (e: any) => void;
const signal = () => {
  const hs: Handler[] = [];
  return { subscribe: (h: Handler) => (hs.push(h), h), unsubscribe() {}, fire: (e: any) => hs.forEach((h) => h(e)), hs };
};

export const log: string[] = [];
export const sounds: string[] = [];
let tick = 0;
const timers: { at: number; fn: () => void; every?: number }[] = [];

export const system = {
  run(fn: () => void) { timers.push({ at: tick, fn }); return 0; },
  runTimeout(fn: () => void, t = 1) { timers.push({ at: tick + t, fn }); return 0; },
  runInterval(fn: () => void, t = 1) { timers.push({ at: tick + t, fn, every: t }); return 0; },
  afterEvents: { scriptEventReceive: signal() },
  beforeEvents: {},
};

/** Advance the fake game clock; pending promises get a chance to run between ticks. */
export async function advance(ticks: number, msPerTick = 50) {
  for (let i = 0; i < ticks; i++) {
    tick++;
    fakeNow += msPerTick;
    const due = timers.filter((t) => t.at <= tick);
    for (const t of due) {
      timers.splice(timers.indexOf(t), 1);
      t.fn();
      if (t.every) timers.push({ ...t, at: tick + t.every });
    }
    await new Promise((r) => setImmediate(r));
  }
}
export let fakeNow = new Date(2026, 11, 13, 16, 0, 0).getTime();
export function setNow(t: number) { fakeNow = t; }

export class ItemStack {
  constructor(public typeId: string, public amount = 1) {
    if (!typeId.includes(':')) this.typeId = 'minecraft:' + typeId;
  }
}

class Container {
  items: (ItemStack | undefined)[] = Array(36).fill(undefined);
  get size() { return 36; }
  getItem(i: number) { return this.items[i]; }
  addItem(it: ItemStack) {
    const i = this.items.findIndex((x) => !x);
    if (i < 0) return it;
    this.items[i] = it;
    return undefined;
  }
}

export class Block {
  constructor(public dim: Dimension, public location: { x: number; y: number; z: number }) {}
  get typeId() { return this.dim.blocks.get(k(this.location)) ?? (this.location.y <= 64 ? 'minecraft:grass_block' : 'minecraft:air'); }
  get isAir() { return this.typeId === 'minecraft:air'; }
  setType(t: string) { this.dim.blocks.set(k(this.location), t.includes(':') ? t : 'minecraft:' + t); log.push(`setblock ${k(this.location)} ${t}`); }
}
const k = (l: { x: number; y: number; z: number }) => `${Math.floor(l.x)},${Math.floor(l.y)},${Math.floor(l.z)}`;

export class Dimension {
  id = 'minecraft:overworld';
  blocks = new Map<string, string>();
  entities: { typeId: string; location: any }[] = [];
  dropped: ItemStack[] = [];
  getBlock(l: any) { return new Block(this, { x: Math.floor(l.x), y: Math.floor(l.y), z: Math.floor(l.z) }); }
  getTopmostBlock(l: any) { return new Block(this, { x: l.x, y: 64, z: l.z }); }
  spawnItem(it: ItemStack) { this.dropped.push(it); return {}; }
  spawnParticle() {}
  getEntities(o: any) {
    return this.entities.filter((e) => Math.hypot(e.location.x - o.location.x, e.location.z - o.location.z) <= (o.maxDistance ?? 999));
  }
}

export class Player {
  typeId = 'minecraft:player';
  isValid = true;
  props = new Map<string, unknown>();
  inv = new Container();
  dimension = new Dimension();
  location = { x: 0, y: 65, z: 0 };
  selectedSlotIndex = 0;
  xp = 0;
  messages: string[] = [];
  titles: string[] = [];
  constructor(public id: string, public name: string) {}
  getDynamicProperty(key: string) { return this.props.get(key); }
  setDynamicProperty(key: string, v: unknown) {
    if (typeof v === 'string' && v.length > 32767) throw new Error(`dynamic property ${key} too long: ${v.length}`);
    if (v === undefined) this.props.delete(key); else this.props.set(key, v);
  }
  getComponent(c: string) { return c === 'minecraft:inventory' ? { container: this.inv } : undefined; }
  playSound(id: string) { sounds.push(id); }
  sendMessage(m: string) { this.messages.push(m); }
  addExperience(n: number) { this.xp += n; return this.xp; }
  spawnParticle() {}
  onScreenDisplay = { setActionBar: (t: string) => this.titles.push('bar:' + t), setTitle: (t: string) => this.titles.push('title:' + t) };
}

const players: Player[] = [];
export function addPlayer(p: Player) { players.push(p); }

export const world = {
  getAllPlayers: () => players.filter((p) => p.isValid),
  afterEvents: {
    playerSpawn: signal(), itemUse: signal(), entityHitBlock: signal(), entityHitEntity: signal(), playerInteractWithEntity: signal(),
    playerBreakBlock: signal(), playerLeave: signal(),
  },
  beforeEvents: { playerInteractWithBlock: signal(), playerLeave: signal() },
};
export type Vector3 = { x: number; y: number; z: number };
