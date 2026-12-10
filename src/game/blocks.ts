import * as THREE from 'three';

// Block ids stored in the world grid (Uint8).
export const B = {
  AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, SAND: 4, WATER: 5, LOG: 6, PLANKS: 7, LEAVES: 8,
  BRICK: 9, GLASS: 10, LAMP: 11, HUSH: 12, FENCE: 13, FLOWER: 14, BEDROCK: 15,
} as const;
export type BlockId = (typeof B)[keyof typeof B];

export interface BlockDef {
  id: number;
  key: string; // inventory key
  en: string; // English label spoken when tapped
  he: string;
  tiles: [number, number, number]; // atlas tile: top, side, bottom
  solid: boolean;
  transparent: boolean;
  mineable: boolean;
  placeable: boolean;
  emoji: string;
}

const def = (id: number, key: string, en: string, he: string, tiles: [number, number, number], o: Partial<BlockDef> = {}): BlockDef => ({
  id, key, en, he, tiles, solid: true, transparent: false, mineable: true, placeable: true, emoji: '⬜', ...o,
});

export const BLOCKS: Record<number, BlockDef> = {
  [B.GRASS]: def(B.GRASS, 'grass', 'grass', 'דשא', [0, 1, 2], { emoji: '🟩' }),
  [B.DIRT]: def(B.DIRT, 'dirt', 'dirt', 'אדמה', [2, 2, 2], { emoji: '🟫' }),
  [B.STONE]: def(B.STONE, 'stone', 'stone', 'אבן', [3, 3, 3], { emoji: '🪨' }),
  [B.SAND]: def(B.SAND, 'sand', 'sand', 'חול', [4, 4, 4], { emoji: '🟨' }),
  [B.WATER]: def(B.WATER, 'water', 'water', 'מים', [5, 5, 5], { solid: false, transparent: true, mineable: false, placeable: false, emoji: '💧' }),
  [B.LOG]: def(B.LOG, 'log', 'wood', 'עץ', [7, 6, 7], { emoji: '🪵' }),
  [B.PLANKS]: def(B.PLANKS, 'planks', 'wood', 'קרש', [8, 8, 8], { emoji: '🟧' }),
  [B.LEAVES]: def(B.LEAVES, 'leaves', 'leaves', 'עלים', [9, 9, 9], { emoji: '🍃' }),
  [B.BRICK]: def(B.BRICK, 'brick', 'brick', 'לבנה', [10, 10, 10], { emoji: '🧱' }),
  [B.GLASS]: def(B.GLASS, 'glass', 'glass', 'זכוכית', [11, 11, 11], { transparent: true, emoji: '🪟' }),
  [B.LAMP]: def(B.LAMP, 'lamp', 'lamp', 'מנורה', [12, 12, 12], { emoji: '💡' }),
  [B.HUSH]: def(B.HUSH, 'hush', 'hush block', 'בלוק ערפל', [13, 13, 13], { mineable: false, placeable: false }),
  [B.FENCE]: def(B.FENCE, 'fence', 'fence', 'גדר', [14, 14, 14], { mineable: false, placeable: false }),
  [B.FLOWER]: def(B.FLOWER, 'flower', 'flower', 'פרח', [15, 15, 15], { emoji: '🌸' }),
  [B.BEDROCK]: def(B.BEDROCK, 'bedrock', 'stone', 'אבן', [16, 16, 16], { mineable: false, placeable: false }),
};

export const BLOCK_BY_KEY: Record<string, BlockDef> = Object.fromEntries(Object.values(BLOCKS).map((b) => [b.key, b]));

export function isSolid(id: number) {
  return id !== B.AIR && (BLOCKS[id]?.solid ?? false);
}
export function isOpaque(id: number) {
  return id !== B.AIR && !(BLOCKS[id]?.transparent ?? true) && id !== B.HUSH;
}

// ---------- Procedural, original texture atlas (16px tiles, pastel palette) ----------

export const TILE = 16;
export const ATLAS_COLS = 8;
export const ATLAS_ROWS = 3;

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
}

type Painter = (ctx: CanvasRenderingContext2D, r: () => number) => void;

const speckle = (base: string, dots: string[], n = 40): Painter => (ctx, r) => {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, TILE, TILE);
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = dots[Math.floor(r() * dots.length)];
    ctx.fillRect(Math.floor(r() * TILE), Math.floor(r() * TILE), 1 + Math.floor(r() * 2), 1);
  }
};

const PAINTERS: Painter[] = [
  /* 0 grass top */ speckle('#7ccf6a', ['#6bbd5b', '#8ddc7a', '#9be38a', '#5fae51'], 70),
  /* 1 grass side */ (ctx, r) => {
    speckle('#b9875a', ['#a97a50', '#c49567', '#9b6f48'], 40)(ctx, r);
    ctx.fillStyle = '#7ccf6a';
    ctx.fillRect(0, 0, TILE, 4);
    for (let x = 0; x < TILE; x++) if (r() > 0.45) ctx.fillRect(x, 4, 1, 1 + Math.floor(r() * 2));
  },
  /* 2 dirt */ speckle('#b9875a', ['#a97a50', '#c49567', '#9b6f48', '#d1a57a'], 60),
  /* 3 stone */ (ctx, r) => {
    speckle('#a7adb8', ['#979daa', '#b7bdc7', '#8d939f'], 50)(ctx, r);
    ctx.fillStyle = '#8d939f';
    ctx.fillRect(2, 5, 5, 1);
    ctx.fillRect(9, 11, 5, 1);
  },
  /* 4 sand */ speckle('#f3dc9b', ['#e8cf8a', '#f8e7b5', '#e2c67c'], 60),
  /* 5 water */ (ctx, r) => {
    speckle('#5fb6e8', ['#6fc1ee', '#54a8db', '#82cff3'], 30)(ctx, r);
    ctx.fillStyle = '#a5e0fb';
    ctx.fillRect(2, 4, 4, 1);
    ctx.fillRect(9, 10, 5, 1);
  },
  /* 6 log side */ (ctx, r) => {
    ctx.fillStyle = '#9a6b44';
    ctx.fillRect(0, 0, TILE, TILE);
    for (let x = 0; x < TILE; x += 3) {
      ctx.fillStyle = r() > 0.5 ? '#8a5e3a' : '#a8784f';
      ctx.fillRect(x, 0, 1, TILE);
    }
  },
  /* 7 log top */ (ctx) => {
    ctx.fillStyle = '#c99a6a';
    ctx.fillRect(0, 0, TILE, TILE);
    ctx.strokeStyle = '#a8784f';
    for (const s of [6, 3]) ctx.strokeRect(8 - s + 0.5, 8 - s + 0.5, s * 2 - 1, s * 2 - 1);
    ctx.fillStyle = '#9a6b44';
    ctx.fillRect(0, 0, TILE, 1);
    ctx.fillRect(0, TILE - 1, TILE, 1);
    ctx.fillRect(0, 0, 1, TILE);
    ctx.fillRect(TILE - 1, 0, 1, TILE);
  },
  /* 8 planks */ (ctx, r) => {
    ctx.fillStyle = '#e0a96d';
    ctx.fillRect(0, 0, TILE, TILE);
    ctx.fillStyle = '#c48c55';
    for (const y of [0, 4, 8, 12]) ctx.fillRect(0, y, TILE, 1);
    for (let i = 0; i < 4; i++) ctx.fillRect(Math.floor(r() * TILE), i * 4 + 1, 1, 3);
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = '#eab77f';
      ctx.fillRect(Math.floor(r() * TILE), Math.floor(r() * TILE), 2, 1);
    }
  },
  /* 9 leaves */ speckle('#5cb85c', ['#4ca64c', '#6ecb6e', '#3f9a46', '#83d883'], 90),
  /* 10 brick */ (ctx) => {
    ctx.fillStyle = '#e8e0d8';
    ctx.fillRect(0, 0, TILE, TILE);
    ctx.fillStyle = '#e07a5f';
    for (let row = 0; row < 4; row++) {
      const off = row % 2 ? 4 : 0;
      for (let x = -4; x < TILE; x += 8) ctx.fillRect(x + off + 1, row * 4 + 1, 6, 3);
    }
  },
  /* 11 glass */ (ctx) => {
    ctx.clearRect(0, 0, TILE, TILE);
    ctx.fillStyle = 'rgba(210,240,255,0.35)';
    ctx.fillRect(0, 0, TILE, TILE);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillRect(0, 0, TILE, 1);
    ctx.fillRect(0, TILE - 1, TILE, 1);
    ctx.fillRect(0, 0, 1, TILE);
    ctx.fillRect(TILE - 1, 0, 1, TILE);
    ctx.fillRect(3, 3, 3, 1);
    ctx.fillRect(3, 4, 1, 2);
  },
  /* 12 lamp */ (ctx) => {
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(0, 0, TILE, TILE);
    ctx.fillStyle = '#ffd95a';
    ctx.fillRect(3, 3, 10, 10);
    ctx.fillStyle = '#fffbe6';
    ctx.fillRect(5, 5, 6, 6);
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(0, 0, TILE, 1);
    ctx.fillRect(0, TILE - 1, TILE, 1);
  },
  /* 13 hush */ speckle('#8f94a3', ['#7d8291', '#a2a7b5', '#b4b8c4'], 50),
  /* 14 fence */ (ctx) => {
    ctx.clearRect(0, 0, TILE, TILE);
    ctx.fillStyle = '#b07b4f';
    ctx.fillRect(1, 0, 3, TILE);
    ctx.fillRect(12, 0, 3, TILE);
    ctx.fillRect(0, 3, TILE, 2);
    ctx.fillRect(0, 10, TILE, 2);
  },
  /* 15 flower */ (ctx, r) => {
    speckle('#7ccf6a', ['#6bbd5b', '#8ddc7a'], 40)(ctx, r);
    const cols = ['#ff8fab', '#ffd166', '#c39bd3', '#ffffff'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = cols[i % cols.length];
      const x = 2 + Math.floor(r() * 11);
      const y = 2 + Math.floor(r() * 11);
      ctx.fillRect(x, y, 2, 2);
    }
  },
  /* 16 bedrock */ speckle('#6b7080', ['#5d6170', '#7a7f8e'], 60),
];

export function buildAtlas(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_COLS * TILE;
  canvas.height = ATLAS_ROWS * TILE;
  const ctx = canvas.getContext('2d')!;
  PAINTERS.forEach((paint, i) => {
    ctx.save();
    ctx.translate((i % ATLAS_COLS) * TILE, Math.floor(i / ATLAS_COLS) * TILE);
    ctx.beginPath();
    ctx.rect(0, 0, TILE, TILE);
    ctx.clip();
    paint(ctx, rng(i * 7919 + 13));
    ctx.restore();
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Small icon (data URL) of a block face for the hotbar. */
export function blockIcon(atlas: THREE.CanvasTexture, id: number): string {
  const src = atlas.image as HTMLCanvasElement;
  const t = BLOCKS[id].tiles[1];
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, (t % ATLAS_COLS) * TILE, Math.floor(t / ATLAS_COLS) * TILE, TILE, TILE, 0, 0, 48, 48);
  return c.toDataURL();
}
