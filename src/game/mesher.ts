import * as THREE from 'three';
import { ATLAS_COLS, ATLAS_ROWS, B, BLOCKS, isOpaque } from './blocks';
import { D, H, VoxelWorld, W } from './world';

export const CHUNK = 16;

// face: normal, 4 corners (unit cube), shade, tile slot (0 top, 1 side, 2 bottom)
const FACES = [
  { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], shade: 1.0, slot: 0 },
  { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], shade: 0.55, slot: 2 },
  { n: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], shade: 0.8, slot: 1 },
  { n: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], shade: 0.72, slot: 1 },
  { n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], shade: 0.88, slot: 1 },
  { n: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], shade: 0.66, slot: 1 },
];

interface Buf {
  pos: number[];
  nor: number[];
  uv: number[];
  col: number[];
  idx: number[];
}
const newBuf = (): Buf => ({ pos: [], nor: [], uv: [], col: [], idx: [] });

function toGeometry(b: Buf): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
  g.setIndex(b.idx);
  g.computeBoundingSphere();
  return g;
}

/** Ambient-occlusion-ish darkening from neighbours at a vertex (cheap, makes blocks readable). */
function vertexAO(world: VoxelWorld, x: number, y: number, z: number, n: number[], corner: number[]): number {
  // sample the 3 cells touching this vertex on the face's outer side
  const ox = x + n[0], oy = y + n[1], oz = z + n[2];
  const sx = corner[0] === 1 ? 1 : -1, sy = corner[1] === 1 ? 1 : -1, sz = corner[2] === 1 ? 1 : -1;
  let a = 0, b = 0, c = 0;
  if (n[0] !== 0) {
    a = +isOpaque(world.get(ox, oy + sy, oz));
    b = +isOpaque(world.get(ox, oy, oz + sz));
    c = +isOpaque(world.get(ox, oy + sy, oz + sz));
  } else if (n[1] !== 0) {
    a = +isOpaque(world.get(ox + sx, oy, oz));
    b = +isOpaque(world.get(ox, oy, oz + sz));
    c = +isOpaque(world.get(ox + sx, oy, oz + sz));
  } else {
    a = +isOpaque(world.get(ox + sx, oy, oz));
    b = +isOpaque(world.get(ox, oy + sy, oz));
    c = +isOpaque(world.get(ox + sx, oy + sy, oz));
  }
  const occ = a && b ? 3 : a + b + c;
  return 1 - occ * 0.14;
}

/**
 * Build the opaque and transparent meshes for one 16x16 column chunk.
 * Faces between two opaque blocks are culled. Water renders only where it meets air.
 */
export function meshChunk(world: VoxelWorld, cx: number, cz: number): { opaque: THREE.BufferGeometry; trans: THREE.BufferGeometry } {
  const op = newBuf(), tr = newBuf();
  const du = 1 / ATLAS_COLS, dv = 1 / ATLAS_ROWS, eps = 0.0008;
  for (let y = 0; y < H; y++)
    for (let z = cz * CHUNK; z < Math.min(D, cz * CHUNK + CHUNK); z++)
      for (let x = cx * CHUNK; x < Math.min(W, cx * CHUNK + CHUNK); x++) {
        const id = world.get(x, y, z);
        if (id === B.AIR || id === B.HUSH) continue;
        const def = BLOCKS[id];
        const isWater = id === B.WATER;
        const buf = def.transparent ? tr : op;
        for (const f of FACES) {
          const nb = world.get(x + f.n[0], y + f.n[1], z + f.n[2]);
          if (isWater) {
            if (nb !== B.AIR && nb !== B.HUSH) continue;
          } else if (def.transparent) {
            if (nb === id || isOpaque(nb)) continue;
          } else if (isOpaque(nb)) continue;
          // water surface sits a little lower
          const drop = isWater && f.n[1] === 1 ? 0.12 : 0;
          const tile = def.tiles[f.slot];
          const u0 = (tile % ATLAS_COLS) * du + eps, v1 = 1 - Math.floor(tile / ATLAS_COLS) * dv - eps;
          const u1 = u0 + du - 2 * eps, v0 = v1 - dv + 2 * eps;
          const base = buf.pos.length / 3;
          f.c.forEach((c, i) => {
            buf.pos.push(x + c[0], y + c[1] - (c[1] === 1 ? drop : 0), z + c[2]);
            buf.nor.push(f.n[0], f.n[1], f.n[2]);
            buf.uv.push(i === 0 || i === 3 ? u0 : u1, i < 2 ? v0 : v1);
            const ao = def.transparent || id === B.LAMP ? 1 : vertexAO(world, x, y, z, f.n, c);
            const s = (id === B.LAMP ? 1.25 : f.shade) * ao;
            buf.col.push(s, s, s);
          });
          buf.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
        }
      }
  return { opaque: toGeometry(op), trans: toGeometry(tr) };
}

/** Voxel ray traversal (Amanatides & Woo). Returns the first non-air, non-water cell hit. */
export function raycastVoxels(
  world: VoxelWorld,
  origin: THREE.Vector3,
  dir: THREE.Vector3,
  maxDist: number,
  hitWater = false,
): { x: number; y: number; z: number; nx: number; ny: number; nz: number; dist: number } | null {
  let x = Math.floor(origin.x), y = Math.floor(origin.y), z = Math.floor(origin.z);
  const stepX = Math.sign(dir.x), stepY = Math.sign(dir.y), stepZ = Math.sign(dir.z);
  const tDx = Math.abs(1 / dir.x), tDy = Math.abs(1 / dir.y), tDz = Math.abs(1 / dir.z);
  let tMx = stepX > 0 ? (x + 1 - origin.x) * tDx : (origin.x - x) * tDx;
  let tMy = stepY > 0 ? (y + 1 - origin.y) * tDy : (origin.y - y) * tDy;
  let tMz = stepZ > 0 ? (z + 1 - origin.z) * tDz : (origin.z - z) * tDz;
  let nx = 0, ny = 0, nz = 0, t = 0;
  while (t <= maxDist) {
    const id = world.get(x, y, z);
    if (id !== B.AIR && (hitWater || id !== B.WATER) && !(x === Math.floor(origin.x) && y === Math.floor(origin.y) && z === Math.floor(origin.z) && t === 0)) {
      return { x, y, z, nx, ny, nz, dist: t };
    }
    if (tMx < tMy && tMx < tMz) {
      x += stepX; t = tMx; tMx += tDx; nx = -stepX; ny = 0; nz = 0;
    } else if (tMy < tMz) {
      y += stepY; t = tMy; tMy += tDy; nx = 0; ny = -stepY; nz = 0;
    } else {
      z += stepZ; t = tMz; tMz += tDz; nx = 0; ny = 0; nz = -stepZ;
    }
    if (y < -1 || y > H + 1) break;
  }
  return null;
}
