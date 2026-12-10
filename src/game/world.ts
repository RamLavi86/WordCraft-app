import { B, isSolid } from './blocks';

export const W = 48; // x
export const D = 48; // z
export const H = 24; // y
export const SEA = 5; // water fills cells with y < SEA
export const RIVER_Z0 = 22; // river covers z = 22..25
export const RIVER_Z1 = 25;

/** Fixed places on Sunrise Island (hand-designed, not procedural). */
export const LAYOUT = {
  spawn: { x: 24.5, z: 9.5 },
  bakery: { x0: 12, z0: 9, x1: 18, z1: 15 },
  granny: { x: 19.5, z: 16.5 },
  bench: { x: 21, z: 12 },
  bridge: { x0: 23, x1: 24, z0: RIVER_Z0, z1: RIVER_Z1, y: 5 },
  pen: { x0: 21, z0: 31, x1: 27, z1: 36 },
  gate: { x: 24, z: 31 },
  bank: 6, // flat bank height around the bridge (top solid block y = 5)
};

/** Hush blocks: grey fog blocks the child clears with English. Phase 1 places 12. */
export const HUSH_SPOTS: { x: number; z: number }[] = [
  { x: 27, z: 8 }, { x: 22, z: 5 }, { x: 30, z: 12 }, { x: 26, z: 15 }, { x: 31, z: 17 }, { x: 18, z: 19 },
  { x: 28, z: 19 }, { x: 14, z: 18 }, { x: 33, z: 9 },
  { x: 19, z: 29 }, { x: 30, z: 30 }, { x: 25, z: 39 },
];

function hash(x: number, z: number) {
  let h = x * 374761393 + z * 668265263;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}
function smoothNoise(x: number, z: number, scale: number) {
  const fx = x / scale, fz = z / scale;
  const x0 = Math.floor(fx), z0 = Math.floor(fz);
  const tx = fx - x0, tz = fz - z0;
  const s = (t: number) => t * t * (3 - 2 * t);
  const a = hash(x0, z0), b = hash(x0 + 1, z0), c = hash(x0, z0 + 1), d = hash(x0 + 1, z0 + 1);
  return a + (b - a) * s(tx) + (c - a) * s(tz) + (a - b - c + d) * s(tx) * s(tz);
}

export class VoxelWorld {
  data = new Uint8Array(W * H * D);
  /** Cells changed by the player, saved per profile: "x,y,z" -> block id. */
  edits = new Map<string, number>();
  heights = new Uint8Array(W * D);
  onChange?: (x: number, y: number, z: number) => void;

  idx(x: number, y: number, z: number) {
    return x + W * (z + D * y);
  }
  inBounds(x: number, y: number, z: number) {
    return x >= 0 && x < W && y >= 0 && y < H && z >= 0 && z < D;
  }
  get(x: number, y: number, z: number): number {
    if (!this.inBounds(x, y, z)) return y < SEA ? B.WATER : B.AIR;
    return this.data[this.idx(x, y, z)];
  }
  rawSet(x: number, y: number, z: number, id: number) {
    if (this.inBounds(x, y, z)) this.data[this.idx(x, y, z)] = id;
  }
  /** Player edit: recorded for saving, triggers re-meshing. */
  set(x: number, y: number, z: number, id: number) {
    if (!this.inBounds(x, y, z)) return;
    this.data[this.idx(x, y, z)] = id;
    this.edits.set(`${x},${y},${z}`, id);
    this.onChange?.(x, y, z);
  }
  solidAt(x: number, y: number, z: number) {
    return isSolid(this.get(Math.floor(x), Math.floor(y), Math.floor(z)));
  }
  /** Top standing height at a column (first air above solid ground). */
  groundY(x: number, z: number): number {
    const xi = Math.floor(x), zi = Math.floor(z);
    for (let y = H - 1; y >= 0; y--) if (isSolid(this.get(xi, y, zi))) return y + 1;
    return 0;
  }

  generate() {
    const cx = W / 2, cz = D / 2;
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        const dx = (x - cx) / (W * 0.46), dz = (z - cz) / (D * 0.46);
        const r = Math.sqrt(dx * dx + dz * dz);
        const n = smoothNoise(x, z, 9) * 0.6 + smoothNoise(x + 99, z + 37, 4) * 0.4;
        let h = Math.round(4 + (1 - r) * 5 + n * 2.5);
        if (r > 1) h = Math.min(h, 3);
        // flat village area and banks
        const nearVillage = x >= 10 && x <= 34 && z >= 4 && z <= 21;
        const nearPen = x >= 17 && x <= 31 && z >= 27 && z <= 40;
        if (nearVillage || nearPen) h = r < 1 ? LAYOUT.bank + (nearVillage && (x < 12 || x > 32) ? 1 : 0) : h;
        // river
        if (z >= RIVER_Z0 && z <= RIVER_Z1 && r < 1.05) h = 3;
        else if ((z === RIVER_Z0 - 1 || z === RIVER_Z1 + 1) && r < 1) h = Math.max(LAYOUT.bank, Math.min(h, LAYOUT.bank + 1));
        h = Math.max(1, Math.min(H - 6, h));
        this.heights[x + W * z] = h;
        for (let y = 0; y < H; y++) {
          let id: number = B.AIR;
          if (y === 0) id = B.BEDROCK;
          else if (y < h - 3) id = B.STONE;
          else if (y < h - 1) id = B.DIRT;
          else if (y === h - 1) id = h <= SEA ? B.SAND : B.GRASS;
          else if (y < SEA) id = B.WATER;
          this.rawSet(x, y, z, id);
        }
      }
    }
    // beaches next to water
    for (let x = 1; x < W - 1; x++)
      for (let z = 1; z < D - 1; z++) {
        const h = this.heights[x + W * z];
        if (this.get(x, h - 1, z) !== B.GRASS) continue;
        const nearWater = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => this.get(x + a, SEA - 1, z + b) === B.WATER && this.heights[x + a + W * (z + b)] < SEA);
        if (nearWater && h <= SEA + 1 && (z < RIVER_Z0 - 2 || z > RIVER_Z1 + 2)) this.rawSet(x, h - 1, z, B.SAND);
      }

    this.buildBakery();
    this.buildPen();
    this.plantTrees();
    for (const s of HUSH_SPOTS) {
      const y = this.groundY(s.x, s.z);
      this.rawSet(s.x, y, s.z, B.HUSH);
    }
  }

  private buildBakery() {
    const { x0, z0, x1, z1 } = LAYOUT.bakery;
    const y0 = LAYOUT.bank;
    for (let x = x0; x <= x1; x++)
      for (let z = z0; z <= z1; z++) {
        this.rawSet(x, y0 - 1, z, B.PLANKS);
        const wall = x === x0 || x === x1 || z === z0 || z === z1;
        for (let y = y0; y < y0 + 4; y++) {
          if (!wall) this.rawSet(x, y, z, B.AIR);
          else {
            const corner = (x === x0 || x === x1) && (z === z0 || z === z1);
            const window = !corner && y === y0 + 1 && (x === x0 + 2 || x === x1 - 2 || z === z0 + 3);
            this.rawSet(x, y, z, corner ? B.LOG : window ? B.GLASS : B.BRICK);
          }
        }
        // stepped roof
        const inset = Math.min(x - x0, x1 - x, 3);
        for (let k = 0; k <= inset; k++) this.rawSet(x, y0 + 4 + k, z, k === inset ? B.PLANKS : B.AIR);
      }
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) this.rawSet(x, y0 + 4, z, B.PLANKS);
    // door facing +z (towards Granny)
    this.rawSet(x0 + 3, y0, z1, B.AIR);
    this.rawSet(x0 + 3, y0 + 1, z1, B.AIR);
    this.rawSet(x0 + 3, y0 + 3, z0 + 3, B.LAMP);
  }

  private buildPen() {
    const { x0, z0, x1, z1 } = LAYOUT.pen;
    const y = LAYOUT.bank;
    for (let x = x0; x <= x1; x++)
      for (let z = z0; z <= z1; z++) {
        const edge = x === x0 || x === x1 || z === z0 || z === z1;
        if (edge && !(x === LAYOUT.gate.x && z === LAYOUT.gate.z)) {
          this.rawSet(x, y, z, B.FENCE);
          this.rawSet(x, y + 1, z, B.FENCE);
        } else if (!edge && (x + z) % 3 === 0) this.rawSet(x, y - 1, z, B.FLOWER);
      }
  }

  private plantTrees() {
    const spots = [
      [8, 12], [9, 20], [36, 6], [38, 15], [35, 19], [12, 30], [36, 29], [33, 38], [14, 38], [28, 43], [20, 42], [40, 24], [7, 26],
    ];
    for (const [x, z] of spots) {
      const h = this.heights[x + W * z];
      if (h <= SEA) continue;
      const top = h + 4;
      for (let y = h; y < top; y++) this.rawSet(x, y, z, B.LOG);
      for (let dx = -2; dx <= 2; dx++)
        for (let dz = -2; dz <= 2; dz++)
          for (let dy = -1; dy <= 1; dy++) {
            if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy) * 2 > 3) continue;
            const id = this.get(x + dx, top + dy, z + dz);
            if (id === B.AIR) this.rawSet(x + dx, top + dy, z + dz, B.LEAVES);
          }
      this.rawSet(x, top + 2, z, B.LEAVES);
    }
    // a few flowers
    for (let i = 0; i < 40; i++) {
      const x = Math.floor(hash(i, 7) * W), z = Math.floor(hash(3, i) * D);
      const h = this.heights[x + W * z];
      if (this.get(x, h - 1, z) === B.GRASS && this.get(x, h, z) === B.AIR) this.rawSet(x, h - 1, z, B.FLOWER);
    }
  }

  applyEdits(edits: [string, number][]) {
    for (const [k, id] of edits) {
      const [x, y, z] = k.split(',').map(Number);
      this.rawSet(x, y, z, id);
      this.edits.set(k, id);
    }
  }
}
