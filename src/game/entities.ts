import * as THREE from 'three';

/** Island colour saturation: 0 = grey (the Hush), 1 = fully restored. Shared by all materials. */
export const restoration = { value: 0.42 };

/** Inject a desaturation step so the whole island can visibly regain colour. */
export function withRestoration<T extends THREE.Material>(m: T): T {
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uSat = restoration;
    shader.fragmentShader = 'uniform float uSat;\n' + shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>
      float l = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
      gl_FragColor.rgb = mix(vec3(l) * 0.92 + 0.04, gl_FragColor.rgb, uSat);`,
    );
  };
  return m;
}

const matCache = new Map<string, THREE.Material>();
function mat(color: string, emissive?: string): THREE.Material {
  const k = color + (emissive ?? '');
  if (!matCache.has(k)) {
    const m = new THREE.MeshLambertMaterial({ color, emissive: emissive ?? '#000000' });
    matCache.set(k, withRestoration(m));
  }
  return matCache.get(k)!;
}
const boxGeo = new THREE.BoxGeometry(1, 1, 1);

export function box(parent: THREE.Object3D, w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, emissive?: string) {
  const m = new THREE.Mesh(boxGeo, mat(color, emissive));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.castShadow = false;
  parent.add(m);
  return m;
}

export interface Rig {
  root: THREE.Group;
  parts: Record<string, THREE.Object3D>;
}

/** The child's avatar: a friendly blocky explorer (original design). */
export function makeKid(shirt: string): Rig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const legL = new THREE.Group(), legR = new THREE.Group(), armL = new THREE.Group(), armR = new THREE.Group();
  legL.position.set(-0.13, 0.7, 0); legR.position.set(0.13, 0.7, 0);
  box(legL, 0.22, 0.7, 0.24, '#3d5a80', 0, -0.35, 0);
  box(legR, 0.22, 0.7, 0.24, '#3d5a80', 0, -0.35, 0);
  box(legL, 0.24, 0.12, 0.3, '#2b2d42', 0, -0.68, 0.03);
  box(legR, 0.24, 0.12, 0.3, '#2b2d42', 0, -0.68, 0.03);
  box(body, 0.52, 0.6, 0.3, shirt, 0, 1.0, 0);
  armL.position.set(-0.34, 1.25, 0); armR.position.set(0.34, 1.25, 0);
  box(armL, 0.16, 0.55, 0.18, shirt, 0, -0.25, 0);
  box(armR, 0.16, 0.55, 0.18, shirt, 0, -0.25, 0);
  box(armL, 0.15, 0.14, 0.16, '#f1c27d', 0, -0.56, 0);
  box(armR, 0.15, 0.14, 0.16, '#f1c27d', 0, -0.56, 0);
  const head = new THREE.Group();
  head.position.set(0, 1.55, 0);
  box(head, 0.5, 0.48, 0.46, '#f1c27d', 0, 0, 0);
  box(head, 0.54, 0.16, 0.5, '#6b4226', 0, 0.22, -0.01);
  box(head, 0.08, 0.08, 0.02, '#2b2d42', -0.11, 0.02, 0.235);
  box(head, 0.08, 0.08, 0.02, '#2b2d42', 0.11, 0.02, 0.235);
  box(head, 0.16, 0.04, 0.02, '#c0392b', 0, -0.12, 0.235);
  body.add(legL, legR, armL, armR, head);
  return { root, parts: { body, legL, legR, armL, armR, head } };
}

/** Tiko: a small blocky owl with a lantern. */
export function makeTiko(): Rig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  box(body, 0.5, 0.55, 0.45, '#8c6bb1', 0, 0, 0);
  box(body, 0.34, 0.36, 0.05, '#e9d8f5', 0, -0.06, 0.23);
  box(body, 0.16, 0.16, 0.04, '#ffffff', -0.11, 0.12, 0.24);
  box(body, 0.16, 0.16, 0.04, '#ffffff', 0.11, 0.12, 0.24);
  const pupilL = box(body, 0.08, 0.08, 0.03, '#1d1d2c', -0.11, 0.11, 0.265);
  const pupilR = box(body, 0.08, 0.08, 0.03, '#1d1d2c', 0.11, 0.11, 0.265);
  box(body, 0.08, 0.08, 0.08, '#f4a259', 0, 0.01, 0.27);
  box(body, 0.1, 0.14, 0.1, '#8c6bb1', -0.17, 0.33, 0);
  box(body, 0.1, 0.14, 0.1, '#8c6bb1', 0.17, 0.33, 0);
  const wingL = new THREE.Group(), wingR = new THREE.Group();
  wingL.position.set(-0.27, 0.05, 0); wingR.position.set(0.27, 0.05, 0);
  box(wingL, 0.08, 0.36, 0.32, '#6f4f96', -0.04, -0.05, 0);
  box(wingR, 0.08, 0.36, 0.32, '#6f4f96', 0.04, -0.05, 0);
  body.add(wingL, wingR);
  const lantern = new THREE.Group();
  lantern.position.set(0.36, -0.28, 0.05);
  box(lantern, 0.02, 0.12, 0.02, '#5a4632', 0, 0.08, 0);
  box(lantern, 0.13, 0.15, 0.13, '#ffe680', 0, -0.04, 0, '#ffcf33');
  box(lantern, 0.15, 0.03, 0.15, '#5a4632', 0, 0.04, 0);
  body.add(lantern);
  box(body, 0.08, 0.06, 0.12, '#f4a259', -0.1, -0.3, 0.05);
  box(body, 0.08, 0.06, 0.12, '#f4a259', 0.1, -0.3, 0.05);
  return { root, parts: { body, wingL, wingR, pupilL, pupilR, lantern } };
}

/** Granny Bramble, the baker. */
export function makeGranny(): Rig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  box(body, 0.6, 0.9, 0.4, '#d17b88', 0, 0.55, 0);
  box(body, 0.44, 0.6, 0.05, '#fdf6ec', 0, 0.5, 0.21);
  box(body, 0.22, 0.12, 0.3, '#5c4033', -0.14, 0.06, 0.04);
  box(body, 0.22, 0.12, 0.3, '#5c4033', 0.14, 0.06, 0.04);
  const head = new THREE.Group();
  head.position.set(0, 1.25, 0);
  box(head, 0.48, 0.46, 0.44, '#e8b894', 0, 0, 0);
  box(head, 0.52, 0.16, 0.48, '#e5e5e5', 0, 0.2, -0.02);
  box(head, 0.22, 0.2, 0.2, '#e5e5e5', 0, 0.33, -0.12);
  box(head, 0.14, 0.1, 0.02, '#3d3d3d', -0.11, 0.03, 0.23);
  box(head, 0.14, 0.1, 0.02, '#3d3d3d', 0.11, 0.03, 0.23);
  box(head, 0.08, 0.05, 0.02, '#ffffff', -0.11, 0.03, 0.24);
  box(head, 0.08, 0.05, 0.02, '#ffffff', 0.11, 0.03, 0.24);
  box(head, 0.16, 0.04, 0.02, '#a0522d', 0, -0.12, 0.23);
  body.add(head);
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.38, 0.9, 0); armR.position.set(0.38, 0.9, 0);
  box(armL, 0.15, 0.5, 0.16, '#d17b88', 0, -0.22, 0);
  box(armR, 0.15, 0.5, 0.16, '#d17b88', 0, -0.22, 0);
  body.add(armL, armR);
  return { root, parts: { body, head, armL, armR } };
}

/** A puppy. Coat colour comes from the content (Phase 1: one pet). */
export function makePuppy(): Rig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  box(body, 0.36, 0.3, 0.6, '#e0b07a', 0, 0.32, 0);
  for (const [x, z] of [[-0.12, 0.2], [0.12, 0.2], [-0.12, -0.2], [0.12, -0.2]]) box(body, 0.1, 0.2, 0.1, '#c9955f', x, 0.1, z);
  const head = new THREE.Group();
  head.position.set(0, 0.55, 0.32);
  box(head, 0.34, 0.3, 0.3, '#e0b07a', 0, 0, 0);
  box(head, 0.18, 0.12, 0.12, '#f3d2a8', 0, -0.06, 0.18);
  box(head, 0.07, 0.06, 0.04, '#2b2b2b', 0, -0.02, 0.25);
  box(head, 0.06, 0.06, 0.02, '#2b2b2b', -0.08, 0.06, 0.155);
  box(head, 0.06, 0.06, 0.02, '#2b2b2b', 0.08, 0.06, 0.155);
  const earL = box(head, 0.08, 0.2, 0.12, '#9c6b3f', -0.2, 0.0, 0);
  const earR = box(head, 0.08, 0.2, 0.12, '#9c6b3f', 0.2, 0.0, 0);
  const tail = new THREE.Group();
  tail.position.set(0, 0.42, -0.3);
  box(tail, 0.07, 0.07, 0.22, '#c9955f', 0, 0.05, -0.1);
  body.add(head, tail);
  return { root, parts: { body, head, earL, earR, tail } };
}

/** The Word Bench: a workbench with letter tiles, where words become things. */
export function makeBench(): THREE.Group {
  const g = new THREE.Group();
  box(g, 1.2, 0.12, 0.8, '#b07b4f', 0, 0.85, 0);
  for (const [x, z] of [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]]) box(g, 0.12, 0.85, 0.12, '#8a5e3a', x, 0.42, z);
  const cols = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2'];
  cols.forEach((c, i) => box(g, 0.2, 0.08, 0.2, c, -0.36 + i * 0.24, 0.95, -0.1 + (i % 2) * 0.2));
  return g;
}

export function makeGate(): THREE.Group {
  const g = new THREE.Group();
  box(g, 0.16, 1.8, 0.16, '#8a5e3a', -0.42, 0.9, 0);
  box(g, 0.16, 1.8, 0.16, '#8a5e3a', 0.42, 0.9, 0);
  const door = new THREE.Group();
  door.name = 'door';
  door.position.set(-0.36, 0, 0);
  box(door, 0.72, 0.18, 0.08, '#b07b4f', 0.36, 0.5, 0);
  box(door, 0.72, 0.18, 0.08, '#b07b4f', 0.36, 1.2, 0);
  box(door, 0.12, 1.4, 0.08, '#b07b4f', 0.06, 0.85, 0);
  box(door, 0.12, 1.4, 0.08, '#b07b4f', 0.66, 0.85, 0);
  const lock = box(door, 0.2, 0.22, 0.12, '#ffcf33', 0.36, 0.85, 0.06, '#6b5200');
  lock.name = 'lock';
  g.add(door);
  return g;
}

/** A Hush block: a grey fog cube that wobbles and turns into a real block when cleared. */
export function makeHush(): THREE.Group {
  const g = new THREE.Group();
  const m = new THREE.Mesh(
    boxGeo,
    new THREE.MeshLambertMaterial({ color: '#a7acb9', emissive: '#4a4f66', transparent: true, opacity: 0.92 }),
  );
  m.scale.setScalar(0.96);
  m.position.y = 0.5;
  g.add(m);
  const q = makeLabelSprite('?', '#ffffff', 'rgba(80,86,110,0.85)');
  q.position.y = 1.45;
  q.scale.setScalar(0.55);
  g.add(q);
  return g;
}

export function makeGhostBlock(): THREE.Mesh {
  const m = new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.35, depthWrite: false }));
  m.scale.setScalar(1.002);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo), new THREE.LineBasicMaterial({ color: '#ffffff' }));
  m.add(edges);
  return m;
}

/** A floating marker (e.g. "!" over a character who wants to talk). */
export function makeLabelSprite(text: string, fg = '#3b2a00', bg = '#ffd166'): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(64, 64, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = 'bold 80px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 64, 70);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  s.renderOrder = 10;
  return s;
}

/** Burst of coloured cubes (block placed, hush cleared, celebration). */
export class Particles {
  private items: { m: THREE.Mesh; v: THREE.Vector3; life: number }[] = [];
  constructor(private scene: THREE.Scene) {}
  burst(at: THREE.Vector3, colors: string[], n = 14, power = 3) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ color: colors[i % colors.length] }));
      m.scale.setScalar(0.12 + Math.random() * 0.1);
      m.position.copy(at);
      const v = new THREE.Vector3((Math.random() - 0.5) * power, Math.random() * power + 1.5, (Math.random() - 0.5) * power);
      this.scene.add(m);
      this.items.push({ m, v, life: 0.9 + Math.random() * 0.4 });
    }
  }
  update(dt: number) {
    this.items = this.items.filter((p) => {
      p.life -= dt;
      p.v.y -= 9 * dt;
      p.m.position.addScaledVector(p.v, dt);
      p.m.rotation.x += dt * 5;
      p.m.rotation.y += dt * 4;
      if (p.life <= 0) {
        this.scene.remove(p.m);
        (p.m.material as THREE.Material).dispose();
        return false;
      }
      return true;
    });
  }
}
