import * as THREE from 'three';
import { B, BLOCKS, BLOCK_BY_KEY, buildAtlas } from './blocks';
import { CHUNK, meshChunk, raycastVoxels } from './mesher';
import { D, LAYOUT, VoxelWorld, W } from './world';
import { FollowCamera, PlayerBody } from './player';
import {
  Particles, Rig, makeBench, makeGate, makeGhostBlock, makeGranny, makeHush, makeKid, makeLabelSprite, makePuppy, makeTiko,
  restoration, withRestoration,
} from './entities';

export type EntityName = 'granny' | 'tiko' | 'puppy' | 'bench' | 'gate';
export type Mode = 'mine' | 'build';

export interface GameCallbacks {
  onHushTap(key: string): void;
  onEntityTap(name: EntityName): void;
  onBlockTap(id: number): void;
  onMined(id: number): void;
  onPlaced(x: number, y: number, z: number, id: number): void;
  onCannot(reason: 'empty' | 'far' | 'self' | 'unbreakable'): void;
  onSplash(): void;
  interactive(): boolean;
}

const REACH = 6.5;

export class Game {
  readonly world = new VoxelWorld();
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly body: PlayerBody;
  readonly cam: FollowCamera;
  readonly atlas = buildAtlas();
  readonly particles: Particles;
  mode: Mode = 'mine';
  selected = 'planks';
  move = new THREE.Vector2(); // joystick input, x = right, y = forward
  petFollowing = false;

  private kid!: Rig;
  private tiko: Rig;
  private granny: Rig;
  private puppy: Rig;
  private bench: THREE.Group;
  private gate: THREE.Group;
  private markers = new Map<EntityName, THREE.Sprite>();
  private hush = new Map<string, THREE.Group>();
  private ghosts = new Map<string, THREE.Mesh>();
  private chunks = new Map<string, THREE.Mesh[]>();
  private dirty = new Set<string>();
  private opaqueMat: THREE.MeshLambertMaterial;
  private transMat: THREE.MeshLambertMaterial;
  private clock = new THREE.Clock();
  private running = false;
  private time = 0;
  private restoreTarget = restoration.value;
  private gateOpenT = -1;
  private keys = new Set<string>();
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private skyDay = new THREE.Color('#9bd8f7');
  private skyDusk = new THREE.Color('#f6b17a');
  private dusk = 0;
  private tikoPos = new THREE.Vector3();
  private puppyPos = new THREE.Vector3();
  private puppyHop = 0;

  constructor(private container: HTMLElement, private inv: Record<string, number>, shirt: string, private cb: GameCallbacks) {
    this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);
    this.renderer.domElement.className = 'game-canvas';

    this.camera = new THREE.PerspectiveCamera(62, 1, 0.1, 140);
    this.scene.background = this.skyDay.clone();
    this.scene.fog = new THREE.Fog(this.skyDay.clone(), 38, 85);
    this.hemi = new THREE.HemisphereLight('#ffffff', '#b7a68a', 1.15);
    this.sun = new THREE.DirectionalLight('#fff4dc', 1.35);
    this.sun.position.set(30, 50, 20);
    this.scene.add(this.hemi, this.sun);

    this.opaqueMat = withRestoration(new THREE.MeshLambertMaterial({ map: this.atlas, vertexColors: true, alphaTest: 0.5 }));
    this.transMat = withRestoration(new THREE.MeshLambertMaterial({ map: this.atlas, vertexColors: true, transparent: true, opacity: 0.82, depthWrite: false }));

    this.world.generate();
    this.body = new PlayerBody(this.world);
    this.cam = new FollowCamera(this.camera, this.world);
    this.particles = new Particles(this.scene);
    this.body.onSplash = () => cb.onSplash();

    this.setKid(shirt);
    this.tiko = makeTiko();
    this.granny = makeGranny();
    this.puppy = makePuppy();
    this.bench = makeBench();
    this.gate = makeGate();
    this.scene.add(this.tiko.root, this.granny.root, this.puppy.root, this.bench, this.gate);
    this.tiko.root.userData.entity = 'tiko';
    this.granny.root.userData.entity = 'granny';
    this.puppy.root.userData.entity = 'puppy';
    this.bench.userData.entity = 'bench';
    this.gate.userData.entity = 'gate';

    const g = LAYOUT.granny;
    this.granny.root.position.set(g.x, this.world.groundY(g.x, g.z), g.z);
    this.granny.root.rotation.y = Math.PI * 0.75;
    this.bench.position.set(LAYOUT.bench.x + 0.5, this.world.groundY(LAYOUT.bench.x, LAYOUT.bench.z), LAYOUT.bench.z + 0.5);
    this.gate.position.set(LAYOUT.gate.x + 0.5, LAYOUT.bank, LAYOUT.gate.z + 0.5);
    this.gateBlocks(true);
    const pen = LAYOUT.pen;
    this.puppyPos.set((pen.x0 + pen.x1) / 2 + 0.5, LAYOUT.bank, (pen.z0 + pen.z1) / 2 + 0.5);

    for (const name of ['granny', 'bench', 'gate'] as EntityName[]) {
      const s = makeLabelSprite('!');
      s.scale.setScalar(0.7);
      s.visible = false;
      this.scene.add(s);
      this.markers.set(name, s);
    }

    this.world.onChange = (x, _y, z) => {
      this.markDirty(x, z);
      if (x % CHUNK === 0) this.markDirty(x - 1, z);
      if (x % CHUNK === CHUNK - 1) this.markDirty(x + 1, z);
      if (z % CHUNK === 0) this.markDirty(x, z - 1);
      if (z % CHUNK === CHUNK - 1) this.markDirty(x, z + 1);
    };

    this.bindInput();
    this.resize();
    window.addEventListener('resize', this.resize);
  }

  setKid(shirt: string) {
    if (this.kid) this.scene.remove(this.kid.root);
    this.kid = makeKid(shirt);
    this.scene.add(this.kid.root);
  }

  /** Apply saved state, then build meshes. */
  load(edits: [string, number][], clearedHush: string[], gateOpen: boolean, petFollowing: boolean) {
    this.world.applyEdits(edits);
    for (const k of clearedHush) {
      const [x, y, z] = k.split(',').map(Number);
      if (this.world.get(x, y, z) === B.HUSH) this.world.rawSet(x, y, z, B.AIR);
    }
    for (let y = 0; y < 24; y++)
      for (let z = 0; z < D; z++)
        for (let x = 0; x < W; x++) if (this.world.get(x, y, z) === B.HUSH) this.addHushEntity(x, y, z);
    if (gateOpen) this.openGate(true);
    this.petFollowing = petFollowing;
    for (let cx = 0; cx < W / CHUNK; cx++) for (let cz = 0; cz < D / CHUNK; cz++) this.buildChunk(cx, cz);
    const s = LAYOUT.spawn;
    this.body.pos.set(s.x, this.world.groundY(s.x, s.z), s.z);
    this.body.lastSafe.copy(this.body.pos);
    // face Granny's bakery at start
    const g = LAYOUT.granny;
    this.body.yaw = Math.atan2(g.x - s.x, g.z - s.z);
    this.cam.yaw = this.body.yaw + Math.PI;
    this.cam.target.copy(this.body.pos);
    this.tikoPos.copy(this.body.pos).add(new THREE.Vector3(1, 2, 0));
    if (petFollowing) this.puppyPos.copy(this.body.pos).add(new THREE.Vector3(-1, 0, -1));
  }

  private addHushEntity(x: number, y: number, z: number) {
    const h = makeHush();
    h.position.set(x + 0.5, y, z + 0.5);
    h.userData.hush = `${x},${y},${z}`;
    this.scene.add(h);
    this.hush.set(`${x},${y},${z}`, h);
  }

  hushCount() {
    return this.hush.size;
  }

  /** Put new Hush blocks on free ground spots (daily practice once the first quest is done). */
  spawnHush(spots: { x: number; z: number }[]) {
    const out: string[] = [];
    for (const s of spots) {
      const y = this.world.groundY(s.x, s.z);
      if (this.world.get(s.x, y, s.z) !== B.AIR || this.world.get(s.x, y - 1, s.z) === B.WATER) continue;
      this.world.rawSet(s.x, y, s.z, B.HUSH);
      this.addHushEntity(s.x, y, s.z);
      out.push(`${s.x},${y},${s.z}`);
    }
    return out;
  }

  clearHush(key: string) {
    const h = this.hush.get(key);
    if (!h) return;
    const [x, y, z] = key.split(',').map(Number);
    this.world.rawSet(x, y, z, B.AIR);
    this.hush.delete(key);
    this.particles.burst(h.position.clone().add(new THREE.Vector3(0, 0.6, 0)), ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#ffffff'], 24, 4);
    const start = this.time;
    const anim = () => {
      const t = (this.time - start) / 0.4;
      h.scale.setScalar(Math.max(0.01, 1 - t));
      h.rotation.y += 0.3;
      if (t < 1) requestAnimationFrame(anim);
      else this.scene.remove(h);
    };
    anim();
  }

  hushWorldPos(key: string) {
    return this.hush.get(key)?.position.clone();
  }

  // ---------- bridge challenge ----------
  showBridgeGhosts(show: boolean) {
    const b = LAYOUT.bridge;
    if (!show) {
      this.ghosts.forEach((g) => this.scene.remove(g));
      this.ghosts.clear();
      return;
    }
    for (let x = b.x0; x <= b.x1; x++)
      for (let z = b.z0; z <= b.z1; z++) {
        const k = `${x},${b.y},${z}`;
        if (this.ghosts.has(k) || this.isWood(this.world.get(x, b.y, z))) continue;
        const g = makeGhostBlock();
        g.position.set(x + 0.5, b.y + 0.5, z + 0.5);
        this.scene.add(g);
        this.ghosts.set(k, g);
      }
  }
  private isWood(id: number) {
    return id === B.PLANKS || id === B.LOG;
  }
  /** Number of bridge spots filled with wood, and the total. */
  bridgeProgress(): { filled: number; total: number } {
    const b = LAYOUT.bridge;
    let filled = 0, total = 0;
    for (let x = b.x0; x <= b.x1; x++)
      for (let z = b.z0; z <= b.z1; z++) {
        total++;
        if (this.isWood(this.world.get(x, b.y, z))) filled++;
      }
    return { filled, total };
  }
  isBridgeCell(x: number, y: number, z: number) {
    return this.ghosts.has(`${x},${y},${z}`) || (y === LAYOUT.bridge.y && x >= LAYOUT.bridge.x0 && x <= LAYOUT.bridge.x1 && z >= LAYOUT.bridge.z0 && z <= LAYOUT.bridge.z1);
  }

  // ---------- gate & pet ----------
  private gateBlocks(locked: boolean) {
    const id = locked ? B.FENCE : B.AIR;
    this.world.rawSet(LAYOUT.gate.x, LAYOUT.bank, LAYOUT.gate.z, id);
    this.world.rawSet(LAYOUT.gate.x, LAYOUT.bank + 1, LAYOUT.gate.z, id);
  }
  openGate(instant = false) {
    this.gateBlocks(false);
    const lock = this.gate.getObjectByName('lock');
    if (lock) lock.visible = false;
    this.gateOpenT = instant ? 1 : 0;
    if (!instant) this.particles.burst(this.gate.position.clone().add(new THREE.Vector3(0, 1, 0)), ['#ffd166', '#ffffff'], 16);
  }

  setMarker(name: EntityName, on: boolean) {
    const m = this.markers.get(name);
    if (m) m.visible = on;
  }

  setRestoration(v: number) {
    this.restoreTarget = Math.max(0.2, Math.min(1, v));
  }
  setDusk(v: number) {
    this.dusk = Math.max(0, Math.min(1, v));
  }

  celebrateAt(pos: THREE.Vector3) {
    this.particles.burst(pos, ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#c39bd3'], 40, 6);
  }
  playerPos() {
    return this.body.pos.clone();
  }

  /** Screen position (CSS px) above an entity, for speech bubbles. */
  screenPos(name: EntityName | 'player'): { x: number; y: number; visible: boolean } {
    const obj = name === 'player' ? this.kid.root : name === 'tiko' ? this.tiko.root : name === 'granny' ? this.granny.root : name === 'puppy' ? this.puppy.root : name === 'bench' ? this.bench : this.gate;
    const off = name === 'tiko' ? 0.55 : name === 'puppy' ? 0.9 : 2.1;
    const p = obj.position.clone().add(new THREE.Vector3(0, off, 0)).project(this.camera);
    const r = this.renderer.domElement.getBoundingClientRect();
    return { x: ((p.x + 1) / 2) * r.width, y: ((1 - p.y) / 2) * r.height, visible: p.z < 1 && Math.abs(p.x) < 1.1 && Math.abs(p.y) < 1.1 };
  }

  distanceTo(name: EntityName): number {
    const o = name === 'tiko' ? this.tiko.root : name === 'granny' ? this.granny.root : name === 'puppy' ? this.puppy.root : name === 'bench' ? this.bench : this.gate;
    return o.position.distanceTo(this.body.pos);
  }

  // ---------- chunks ----------
  private markDirty(x: number, z: number) {
    if (x < 0 || z < 0 || x >= W || z >= D) return;
    this.dirty.add(`${Math.floor(x / CHUNK)},${Math.floor(z / CHUNK)}`);
  }
  private buildChunk(cx: number, cz: number) {
    const k = `${cx},${cz}`;
    this.chunks.get(k)?.forEach((m) => {
      this.scene.remove(m);
      m.geometry.dispose();
    });
    const { opaque, trans } = meshChunk(this.world, cx, cz);
    const a = new THREE.Mesh(opaque, this.opaqueMat);
    const b = new THREE.Mesh(trans, this.transMat);
    b.renderOrder = 1;
    this.scene.add(a, b);
    this.chunks.set(k, [a, b]);
  }
  rebuildAll() {
    for (let cx = 0; cx < W / CHUNK; cx++) for (let cz = 0; cz < D / CHUNK; cz++) this.buildChunk(cx, cz);
  }

  // ---------- input ----------
  private bindInput() {
    const el = this.renderer.domElement;
    const down = new Map<number, { x: number; y: number; t: number; moved: boolean }>();
    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture(e.pointerId);
      down.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), moved: false });
    });
    el.addEventListener('pointermove', (e) => {
      const d = down.get(e.pointerId);
      if (!d) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) > 10) d.moved = true;
      if (d.moved) {
        this.cam.rotate(dx, dy);
        d.x = e.clientX;
        d.y = e.clientY;
      }
    });
    const up = (e: PointerEvent) => {
      const d = down.get(e.pointerId);
      down.delete(e.pointerId);
      if (d && !d.moved && performance.now() - d.t < 600) this.tap(e.clientX, e.clientY);
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', (e) => down.delete(e.pointerId));
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.key.toLowerCase());
      if (e.key === ' ') this.body.jump();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
  }

  private tap(cx: number, cy: number) {
    if (!this.cb.interactive()) return;
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);

    // 1) Characters, bench, gate, hush (generous hit boxes for small fingers)
    const targets: THREE.Object3D[] = [this.tiko.root, this.granny.root, this.bench, this.gate, ...this.hush.values()];
    if (this.puppy.root.visible) targets.push(this.puppy.root);
    const hits = ray.intersectObjects(targets, true);
    const voxel = raycastVoxels(this.world, ray.ray.origin, ray.ray.direction, 40);
    for (const h of hits) {
      if (voxel && voxel.dist + 0.3 < h.distance && !this.hush.has(`${voxel.x},${voxel.y},${voxel.z}`)) break;
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.entity && !o.userData.hush) o = o.parent;
      if (!o) continue;
      if (o.userData.hush) return this.cb.onHushTap(o.userData.hush);
      return this.cb.onEntityTap(o.userData.entity as EntityName);
    }
    if (!voxel) return;
    const id = this.world.get(voxel.x, voxel.y, voxel.z);
    if (id === B.HUSH) return this.cb.onHushTap(`${voxel.x},${voxel.y},${voxel.z}`);
    const center = new THREE.Vector3(voxel.x + 0.5, voxel.y + 0.5, voxel.z + 0.5);
    const far = center.distanceTo(this.body.pos.clone().add(new THREE.Vector3(0, 0.9, 0))) > REACH;

    if (this.mode === 'mine') {
      const def = BLOCKS[id];
      if (!def) return;
      if (far) return this.cb.onCannot('far');
      if (!def.mineable || voxel.y === 0) {
        this.cb.onBlockTap(id);
        return this.cb.onCannot('unbreakable');
      }
      this.world.set(voxel.x, voxel.y, voxel.z, B.AIR);
      this.particles.burst(center, [this.tileColor(id)], 10, 2.5);
      this.cb.onMined(id);
    } else {
      // place against the tapped face; water cells can be built into (bridges!)
      let px = voxel.x + voxel.nx, py = voxel.y + voxel.ny, pz = voxel.z + voxel.nz;
      const water = raycastVoxels(this.world, ray.ray.origin, ray.ray.direction, 40, true);
      if (water && this.world.get(water.x, water.y, water.z) === B.WATER && water.dist < voxel.dist) {
        px = water.x; py = water.y; pz = water.z;
        // building on the river surface: put the block at the bridge deck level
        if (this.ghosts.size && this.isBridgeCell(px, LAYOUT.bridge.y, pz)) py = LAYOUT.bridge.y;
      }
      const def = BLOCK_BY_KEY[this.selected];
      if (!def || (this.inv[this.selected] ?? 0) <= 0) return this.cb.onCannot('empty');
      if (new THREE.Vector3(px + 0.5, py + 0.5, pz + 0.5).distanceTo(this.body.pos) > REACH + 0.5) return this.cb.onCannot('far');
      if (this.body.overlapsCell(px, py, pz)) return this.cb.onCannot('self');
      const cur = this.world.get(px, py, pz);
      if (cur !== B.AIR && cur !== B.WATER) return;
      this.world.set(px, py, pz, def.id);
      const ghost = this.ghosts.get(`${px},${py},${pz}`);
      if (ghost && this.isWood(def.id)) {
        this.scene.remove(ghost);
        this.ghosts.delete(`${px},${py},${pz}`);
      }
      this.particles.burst(new THREE.Vector3(px + 0.5, py + 0.5, pz + 0.5), ['#ffffff', this.tileColor(def.id)], 8, 2);
      this.cb.onPlaced(px, py, pz, def.id);
    }
  }

  private tileColor(id: number): string {
    const map: Record<number, string> = { [B.GRASS]: '#7ccf6a', [B.DIRT]: '#b9875a', [B.STONE]: '#a7adb8', [B.SAND]: '#f3dc9b', [B.LOG]: '#9a6b44', [B.PLANKS]: '#e0a96d', [B.LEAVES]: '#5cb85c', [B.BRICK]: '#e07a5f', [B.GLASS]: '#d2f0ff', [B.LAMP]: '#ffe680', [B.FLOWER]: '#ff8fab' };
    return map[id] ?? '#ffffff';
  }

  // ---------- loop ----------
  start() {
    if (this.running) return;
    this.running = true;
    this.clock.getDelta();
    const loop = () => {
      if (!this.running) return;
      requestAnimationFrame(loop);
      this.frame(Math.min(0.05, this.clock.getDelta()));
    };
    loop();
  }
  stop() {
    this.running = false;
  }

  private frame(dt: number) {
    this.time += dt;
    // movement relative to camera
    const mv = this.move.clone();
    if (this.keys.has('w') || this.keys.has('arrowup')) mv.y += 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) mv.y -= 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) mv.x -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) mv.x += 1;
    const f = this.cam.forward();
    const right = new THREE.Vector2(-f.y, f.x);
    const world = new THREE.Vector2(f.x * mv.y + right.x * mv.x, f.y * mv.y + right.y * mv.x);
    if (!this.cb.interactive()) world.set(0, 0);
    this.body.update(dt, world);

    for (const k of [...this.dirty]) {
      const [cx, cz] = k.split(',').map(Number);
      this.buildChunk(cx, cz);
    }
    this.dirty.clear();

    // kid
    const kr = this.kid.root;
    kr.position.copy(this.body.pos);
    kr.rotation.y = this.body.yaw;
    const swing = Math.sin(this.time * 10) * 0.6 * this.body.moving;
    this.kid.parts.legL.rotation.x = swing;
    this.kid.parts.legR.rotation.x = -swing;
    this.kid.parts.armL.rotation.x = -swing * 0.8;
    this.kid.parts.armR.rotation.x = swing * 0.8;

    // Tiko hovers beside the player's shoulder
    const side = new THREE.Vector3(Math.cos(this.body.yaw) * 0.9, 0, -Math.sin(this.body.yaw) * 0.9);
    const tgt = this.body.pos.clone().add(side).add(new THREE.Vector3(0, 2.1 + Math.sin(this.time * 2.2) * 0.12, 0));
    this.tikoPos.lerp(tgt, Math.min(1, dt * 3));
    this.tiko.root.position.copy(this.tikoPos);
    this.tiko.root.rotation.y = Math.atan2(this.camera.position.x - this.tikoPos.x, this.camera.position.z - this.tikoPos.z);
    const flap = Math.sin(this.time * (this.body.moving > 0.1 ? 18 : 6)) * 0.5;
    this.tiko.parts.wingL.rotation.z = flap;
    this.tiko.parts.wingR.rotation.z = -flap;

    // Granny idles and turns to face the player when near
    const gr = this.granny.root;
    this.granny.parts.body.position.y = Math.abs(Math.sin(this.time * 1.6)) * 0.03;
    if (gr.position.distanceTo(this.body.pos) < 6) {
      const want = Math.atan2(this.body.pos.x - gr.position.x, this.body.pos.z - gr.position.z);
      gr.rotation.y += (want - gr.rotation.y) * Math.min(1, dt * 4);
    }

    // Puppy: in the pen until freed, then follows
    const pr = this.puppy.root;
    if (this.petFollowing) {
      const behind = this.body.pos.clone().add(new THREE.Vector3(-Math.sin(this.body.yaw) * 1.4, 0, -Math.cos(this.body.yaw) * 1.4));
      const dist = this.puppyPos.distanceTo(behind);
      if (dist > 0.4) this.puppyPos.lerp(behind, Math.min(1, dt * (dist > 6 ? 6 : 2.5)));
      this.puppyPos.y += (this.world.groundY(this.puppyPos.x, this.puppyPos.z) - this.puppyPos.y) * Math.min(1, dt * 10);
      if (dist > 8) this.puppyPos.copy(behind);
      this.puppyHop = dist > 0.6 ? Math.abs(Math.sin(this.time * 12)) * 0.18 : 0;
      pr.rotation.y = Math.atan2(this.body.pos.x - this.puppyPos.x, this.body.pos.z - this.puppyPos.z);
    } else {
      const pen = LAYOUT.pen;
      const cx = (pen.x0 + pen.x1) / 2 + 0.5, cz = (pen.z0 + pen.z1) / 2 + 0.5;
      this.puppyPos.set(cx + Math.sin(this.time * 0.7) * 1.4, LAYOUT.bank, cz + Math.sin(this.time * 0.45) * 1.0);
      this.puppyHop = Math.abs(Math.sin(this.time * 8)) * 0.1;
      pr.rotation.y = this.time * 0.7 + Math.PI / 2;
    }
    pr.position.copy(this.puppyPos);
    pr.position.y += this.puppyHop;
    this.puppy.parts.tail.rotation.y = Math.sin(this.time * 14) * 0.7;

    // Hush blocks wobble
    for (const h of this.hush.values()) {
      h.children[0].rotation.y = Math.sin(this.time * 1.5 + h.position.x) * 0.12;
      h.children[0].position.y = 0.5 + Math.sin(this.time * 2 + h.position.z) * 0.04;
      (h.children[1] as THREE.Sprite).position.y = 1.4 + Math.sin(this.time * 3 + h.position.x) * 0.08;
    }
    // ghost blocks pulse
    for (const g of this.ghosts.values()) (g.material as THREE.MeshBasicMaterial).opacity = 0.25 + Math.sin(this.time * 4) * 0.12;

    // gate swings open
    if (this.gateOpenT >= 0 && this.gateOpenT < 1) this.gateOpenT = Math.min(1, this.gateOpenT + dt * 1.2);
    const door = this.gate.getObjectByName('door');
    if (door && this.gateOpenT >= 0) door.rotation.y = -this.gateOpenT * Math.PI * 0.55;

    // markers float above their owners
    const anchors: Record<string, THREE.Object3D> = { granny: this.granny.root, bench: this.bench, gate: this.gate };
    this.markers.forEach((m, name) => {
      const a = anchors[name];
      if (!a) return;
      m.position.copy(a.position).add(new THREE.Vector3(0, (name === 'granny' ? 2.3 : 2.0) + Math.sin(this.time * 3) * 0.1, 0));
    });

    // colour returns to the island
    restoration.value += (this.restoreTarget - restoration.value) * Math.min(1, dt * 1.5);
    const sky = this.skyDay.clone().lerp(this.skyDusk, this.dusk);
    const grey = new THREE.Color().setScalar(0.72);
    const skyNow = grey.lerp(sky, 0.35 + restoration.value * 0.65);
    (this.scene.background as THREE.Color).copy(skyNow);
    (this.scene.fog as THREE.Fog).color.copy(skyNow);
    this.sun.intensity = 1.35 - this.dusk * 0.5;

    this.particles.update(dt);
    this.cam.update(dt, this.body.pos);
    this.renderer.render(this.scene, this.camera);
  }

  resize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    // Portrait: a taller field of view and a slightly farther camera keep enough of the world visible sideways.
    const portrait = w < h;
    this.camera.fov = portrait ? 80 : 62;
    this.cam.dist = portrait ? 7.5 : 6.5;
    this.camera.updateProjectionMatrix();
  };

  dispose() {
    this.stop();
    window.removeEventListener('resize', this.resize);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
