import * as THREE from 'three';
import type { BlockType } from '../../core/learning/types';

export interface BlockPaletteDef {
  id: BlockType;
  labelEnglish: string;
  labelHebrew: string;
  color: string;
  accent: string;
  roughness: number;
  metalness: number;
  emissive?: string;
}

export const BLOCK_PALETTE: Record<BlockType, BlockPaletteDef> = {
  grass: {
    id: 'grass',
    labelEnglish: 'Meadow Turf',
    labelHebrew: 'דשא',
    color: '#59b85e',
    accent: '#429647',
    roughness: 0.88,
    metalness: 0.02,
  },
  stone: {
    id: 'stone',
    labelEnglish: 'Island Stone',
    labelHebrew: 'אבן אי',
    color: '#94a3b8',
    accent: '#64748b',
    roughness: 0.85,
    metalness: 0.05,
  },
  oak: {
    id: 'oak',
    labelEnglish: 'Golden Oak',
    labelHebrew: 'עץ אלון',
    color: '#d49553',
    accent: '#a96f35',
    roughness: 0.78,
    metalness: 0.04,
  },
  terracotta: {
    id: 'terracotta',
    labelEnglish: 'Sun Brick',
    labelHebrew: 'לבנה חמה',
    color: '#d96b43',
    accent: '#b44d2a',
    roughness: 0.72,
    metalness: 0.05,
  },
  glass: {
    id: 'glass',
    labelEnglish: 'Sky Crystal',
    labelHebrew: 'זכוכית שמיים',
    color: '#7dd3fc',
    accent: '#bae6fd',
    roughness: 0.15,
    metalness: 0.1,
  },
  sand: {
    id: 'sand',
    labelEnglish: 'Beach Sand',
    labelHebrew: 'חול ים',
    color: '#f3d38b',
    accent: '#deb664',
    roughness: 0.92,
    metalness: 0.0,
  },
  lantern: {
    id: 'lantern',
    labelEnglish: 'Word Lantern',
    labelHebrew: 'פנס אור',
    color: '#fbbf24',
    accent: '#fef3c7',
    roughness: 0.3,
    metalness: 0.2,
    emissive: '#f59e0b',
  },
  blossom: {
    id: 'blossom',
    labelEnglish: 'Blossom Bush',
    labelHebrew: 'שיח פורח',
    color: '#f472b6',
    accent: '#fdf2f8',
    roughness: 0.85,
    metalness: 0.0,
  },
  water: {
    id: 'water',
    labelEnglish: 'Sea Tile',
    labelHebrew: 'אריח מים',
    color: '#0ea5e9',
    accent: '#38bdf8',
    roughness: 0.2,
    metalness: 0.12,
  },
  bouncy: {
    id: 'bouncy',
    labelEnglish: 'Bouncy Pad',
    labelHebrew: 'קובייה קופצנית',
    color: '#a855f7',
    accent: '#e9d5ff',
    roughness: 0.4,
    metalness: 0.15,
  },
};

/**
 * Generates an original rounded-bevel procedural voxel block texture (64x64)
 * with SRGBColorSpace and crisp anisotropy — zero external assets or Minecraft patterns.
 */
export function createVoxelBlockTexture(
  baseHex: string,
  accentHex: string,
  pattern: 'bevel' | 'plank' | 'brick' | 'lantern' | 'hush',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle rounded inner bevel
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, size - 6, size - 6);

  if (pattern === 'plank') {
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 20, size, 2);
    ctx.fillRect(0, 44, size, 2);
    ctx.fillRect(28, 0, 2, 20);
    ctx.fillRect(14, 22, 2, 22);
    ctx.fillRect(46, 46, 2, 18);
  } else if (pattern === 'brick') {
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 31, size, 3);
    ctx.fillRect(31, 0, 3, 31);
    ctx.fillRect(12, 34, 3, 30);
  } else if (pattern === 'lantern') {
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(14, 14, size - 28, size - 28);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, size - 28, size - 28);
  } else if (pattern === 'hush') {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 28px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', size / 2, size / 2 + 2);
  } else {
    // Soft speckled organic craft dots
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.28;
    ctx.fillRect(12, 14, 8, 6);
    ctx.fillRect(38, 24, 10, 6);
    ctx.fillRect(20, 42, 9, 7);
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function createSignTexture(title: string, restored: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = restored ? '#fffbeb' : '#94a3b8';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = restored ? '#b45309' : '#475569';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 120);

  ctx.fillStyle = restored ? '#0f172a' : '#334155';
  ctx.font = 'bold 34px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(restored ? title : '???', 128, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
