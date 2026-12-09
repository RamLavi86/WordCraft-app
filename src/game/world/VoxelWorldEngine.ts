import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { BlockType, PlacedVoxel } from '../../core/learning/types';
import {
  createFoxPet,
  createMumblerModel,
  createNpcModel,
  createTikoOwl,
  createVoxelTree,
  createWordsmithCharacter,
} from './models';
import { BLOCK_PALETTE, createSignTexture, createVoxelBlockTexture } from './textures';

export type WorldInteractionTarget =
  | { kind: 'npc'; npcId: 'granny' | 'mira' | 'quill' | 'tiko' }
  | { kind: 'mumbler'; mumblerId: string; wordId: string }
  | { kind: 'hush_block'; blockKey: string }
  | { kind: 'workbench' }
  | { kind: 'bridge_slot'; slotIndex: number }
  | { kind: 'chest' }
  | { kind: 'sign'; label: string };

export interface WorldCallbacks {
  onInteract: (target: WorldInteractionTarget) => void;
  onPlaceVoxel: (voxel: PlacedVoxel) => void;
  onRemoveVoxel: (x: number, y: number, z: number) => void;
  onWaterRescue: () => void;
  onContextLostChange?: (lost: boolean) => void;
}

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
}

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();

export class VoxelWorldEngine {
  private container: HTMLElement;
  private callbacks: WorldCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private frameId = 0;
  private disposed = false;
  private clock = new THREE.Clock();

  // Player & companions
  private playerRig: ReturnType<typeof createWordsmithCharacter>;
  private playerPos = new THREE.Vector3(0, 0.5, 2);
  private playerVelY = 0;
  private playerYaw = 0;
  private walkPhase = 0;
  private tapMoveTarget: THREE.Vector3 | null = null;

  private tikoRig: ReturnType<typeof createTikoOwl>;
  private tikoPos = new THREE.Vector3(-1.4, 1.3, 1.8);
  private celebrationTimer = 0;

  private petGroup: THREE.Group;
  private petUnlocked = false;
  private petPos = new THREE.Vector3(1.5, 0.5, 2.5);

  // Camera state
  private cameraMode: 'third' | 'first' = 'third';
  private camYaw = 0.35;
  private camPitch = 0.45;
  private camDistance = 11.5;
  private camCurrentPos = new THREE.Vector3(4, 7, 13);
  private camCurrentLook = new THREE.Vector3(0, 1, 0);

  // Input state
  private keys: Record<string, boolean> = {};
  private joystickVec = new THREE.Vector2(0, 0);
  private isDragging = false;
  private dragMoved = false;
  private pointerDownPos = { x: 0, y: 0 };

  // World groups & materials
  private interactables: THREE.Object3D[] = [];
  private groundMeshes: THREE.Object3D[] = [];
  private terrainMat!: THREE.MeshStandardMaterial;
  private hushMat!: THREE.MeshStandardMaterial;
  private blockMaterials: Partial<Record<BlockType, THREE.MeshStandardMaterial>> = {};
  private blockGeo = new THREE.BoxGeometry(1, 1, 1);

  private buildMode = false;
  private activeBlockType: BlockType = 'oak';
  private customVoxelMeshes = new Map<string, THREE.Mesh>();
  private hushBlockMeshes = new Map<string, THREE.Mesh>();
  private bridgeSlotMeshes: THREE.Mesh[] = [];
  private mumblerGroups = new Map<string, THREE.Group>();
  private signMesh!: THREE.Mesh;
  private oceanMesh!: THREE.Mesh;
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private restorationRatio = 0.15;

  private particles: Particle[] = [];
  private particleGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);

  constructor(container: HTMLElement, callbacks: WorldCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      try {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(
      Math.max(1, container.clientWidth),
      Math.max(1, container.clientHeight)
    );
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#b6dce8');
    this.scene.fog = new THREE.FogExp2('#b6dce8', 0.015);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(
      52,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      140
    );

    this.setupLighting();
    this.initBlockMaterials();
    this.buildWorldGeometry();

    this.playerRig = createWordsmithCharacter();
    this.playerRig.group.position.copy(this.playerPos);
    this.scene.add(this.playerRig.group);

    this.tikoRig = createTikoOwl();
    this.tikoRig.group.position.copy(this.tikoPos);
    this.tikoRig.group.userData.interact = {
      kind: 'npc',
      npcId: 'tiko',
    } as WorldInteractionTarget;
    this.interactables.push(this.tikoRig.group);
    this.scene.add(this.tikoRig.group);

    this.petGroup = createFoxPet();
    this.petGroup.visible = false;
    this.scene.add(this.petGroup);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.tick();
  }

  private setupLighting() {
    this.hemiLight = new THREE.HemisphereLight('#bae6fd', '#8b7355', 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff5db', 1.45);
    this.sunLight.position.set(14, 24, 16);
    if (!this.isSoftwareGl) {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      const d = 22;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.bias = -0.0005;
      this.sunLight.shadow.normalBias = 0.02;
    }
    this.scene.add(this.sunLight);
  }

  private initBlockMaterials() {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    (Object.keys(BLOCK_PALETTE) as BlockType[]).forEach((type) => {
      const def = BLOCK_PALETTE[type];
      const pattern =
        type === 'oak'
          ? 'plank'
          : type === 'terracotta'
          ? 'brick'
          : type === 'lantern'
          ? 'lantern'
          : 'bevel';
      const tex = createVoxelBlockTexture(def.color, def.accent, pattern, maxAniso);
      this.blockMaterials[type] = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: def.roughness,
        metalness: def.metalness,
        transparent: type === 'glass' || type === 'water',
        opacity: type === 'glass' ? 0.68 : type === 'water' ? 0.82 : 1,
        emissive: def.emissive ? new THREE.Color(def.emissive) : new THREE.Color(0x000000),
        emissiveIntensity: def.emissive ? 0.45 : 0,
      });
    });

    const terrainTex = createVoxelBlockTexture('#7da37e', '#5d8160', 'bevel', maxAniso);
    this.terrainMat = new THREE.MeshStandardMaterial({
      map: terrainTex,
      roughness: 0.88,
      metalness: 0.02,
    });

    const hushTex = createVoxelBlockTexture('#7e8794', '#475569', 'hush', maxAniso);
    this.hushMat = new THREE.MeshStandardMaterial({
      map: hushTex,
      roughness: 0.55,
      metalness: 0.1,
      emissive: new THREE.Color('#6366f1'),
      emissiveIntensity: 0.28,
    });
  }

  private buildWorldGeometry() {
    // Ocean plane
    const oceanGeo = new THREE.PlaneGeometry(160, 160, 12, 12);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: '#14b8a6',
      roughness: 0.18,
      metalness: 0.18,
    });
    this.oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    this.oceanMesh.position.y = -0.35;
    this.oceanMesh.receiveShadow = true;
    this.scene.add(this.oceanMesh);

    // Home Island base (rounded voxel-style stepped platform)
    const homeBase = new THREE.Mesh(new THREE.BoxGeometry(22, 1.5, 20), this.blockMaterials.sand!);
    homeBase.position.set(0, -0.5, 0);
    homeBase.receiveShadow = true;
    this.scene.add(homeBase);

    const homeTop = new THREE.Mesh(new THREE.BoxGeometry(20, 0.5, 18), this.terrainMat);
    homeTop.position.set(0, 0.25, 0);
    homeTop.receiveShadow = true;
    this.groundMeshes.push(homeTop);
    this.scene.add(homeTop);

    // Home Build Plot frame (offset slightly on Y to prevent z-fighting)
    const plotOutline = new THREE.Mesh(
      new THREE.BoxGeometry(7, 0.04, 6),
      new THREE.MeshStandardMaterial({
        color: '#fef3c7',
        roughness: 0.9,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    plotOutline.position.set(-3.5, 0.52, 5);
    plotOutline.receiveShadow = true;
    this.groundMeshes.push(plotOutline);
    this.scene.add(plotOutline);

    // Sunrise Bakery Building
    const bakeryGroup = new THREE.Group();
    const walls = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.6, 3.6), this.blockMaterials.oak!);
    walls.position.set(0, 1.3, 0);
    walls.castShadow = true;
    walls.receiveShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.7, 4.2), this.blockMaterials.terracotta!);
    roof.position.set(0, 2.95, 0);
    roof.castShadow = true;
    const awning = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 1.2), this.blockMaterials.blossom!);
    awning.position.set(0, 1.9, 2.2);
    this.signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.9, 0.15),
      new THREE.MeshStandardMaterial({ map: createSignTexture('BAKERY', false), roughness: 0.6 })
    );
    this.signMesh.position.set(0, 2.35, 2.15);
    this.signMesh.userData.interact = { kind: 'sign', label: 'BAKERY' } as WorldInteractionTarget;
    this.interactables.push(this.signMesh);
    bakeryGroup.add(walls, roof, awning, this.signMesh);
    bakeryGroup.position.set(-5, 0.5, -5);
    this.scene.add(bakeryGroup);

    // Word Workbench
    const bench = new THREE.Group();
    const bTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 1.2), this.blockMaterials.lantern!);
    bTop.position.set(0, 0.95, 0);
    const bBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.85, 0.9), this.blockMaterials.oak!);
    bBase.position.set(0, 0.42, 0);
    bench.add(bBase, bTop);
    bench.position.set(2.5, 0.5, 4.5);
    bench.userData.interact = { kind: 'workbench' } as WorldInteractionTarget;
    this.interactables.push(bench);
    this.scene.add(bench);

    // NPCs
    const granny = createNpcModel('granny');
    granny.position.set(-4.6, 0.5, -2.4);
    granny.userData.interact = { kind: 'npc', npcId: 'granny' } as WorldInteractionTarget;
    this.interactables.push(granny);
    this.scene.add(granny);

    const mira = createNpcModel('mira');
    mira.position.set(9.2, 0.5, -2.2);
    mira.rotation.y = Math.PI * 0.4;
    mira.userData.interact = { kind: 'npc', npcId: 'mira' } as WorldInteractionTarget;
    this.interactables.push(mira);
    this.scene.add(mira);

    // Eastern Pier & 4 Bridge Target Slots (x = 11, 12, 13, 14)
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2, 0.4, 2.6), this.blockMaterials.oak!);
    pier.position.set(10, 0.4, 0);
    this.groundMeshes.push(pier);
    this.scene.add(pier);

    for (let i = 0; i < 4; i++) {
      const slotMat = new THREE.MeshStandardMaterial({
        color: '#fde047',
        transparent: true,
        opacity: 0.42,
        roughness: 0.3,
        emissive: new THREE.Color('#f59e0b'),
        emissiveIntensity: 0.35,
      });
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.32, 2.1), slotMat);
      slot.position.set(11.5 + i, 0.42, 0);
      slot.userData.interact = { kind: 'bridge_slot', slotIndex: i } as WorldInteractionTarget;
      this.interactables.push(slot);
      this.bridgeSlotMeshes.push(slot);
      this.scene.add(slot);
    }

    // Farm Outpost Island across the bridge (x = 15..24)
    const farmSand = new THREE.Mesh(new THREE.BoxGeometry(10, 1.5, 12), this.blockMaterials.sand!);
    farmSand.position.set(20, -0.5, 0);
    const farmTop = new THREE.Mesh(new THREE.BoxGeometry(9, 0.5, 10.5), this.terrainMat);
    farmTop.position.set(20, 0.25, 0);
    farmTop.receiveShadow = true;
    this.groundMeshes.push(farmTop);
    this.scene.add(farmSand, farmTop);

    const quill = createNpcModel('quill');
    quill.position.set(18.5, 0.5, -1.5);
    quill.rotation.y = -Math.PI * 0.4;
    quill.userData.interact = { kind: 'npc', npcId: 'quill' } as WorldInteractionTarget;
    this.interactables.push(quill);
    this.scene.add(quill);

    // Farm Treasure Chest
    const chest = new THREE.Group();
    const chestBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.8), this.blockMaterials.terracotta!);
    chestBody.position.set(0, 0.35, 0);
    const chestBand = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.16, 0.86), this.blockMaterials.lantern!);
    chestBand.position.set(0, 0.65, 0);
    chest.add(chestBody, chestBand);
    chest.position.set(21.5, 0.5, 1.8);
    chest.userData.interact = { kind: 'chest' } as WorldInteractionTarget;
    this.interactables.push(chest);
    this.scene.add(chest);

    // Trees
    const treePositions: [number, number][] = [
      [-8, 6],
      [6, -6],
      [7, 6],
      [22, -3],
    ];
    treePositions.forEach(([tx, tz]) => {
      const tree = createVoxelTree(true);
      tree.position.set(tx, 0.5, tz);
      this.scene.add(tree);
    });

    // Glowing Hush Blocks for Word Mining
    const hushCoords: [string, number, number][] = [
      ['h1', -2, 0],
      ['h2', 4, -4],
      ['h3', 5, 3],
      ['h4', -7, 1],
    ];
    hushCoords.forEach(([key, hx, hz]) => {
      const hb = new THREE.Mesh(this.blockGeo, this.hushMat);
      hb.position.set(hx, 1.0, hz);
      hb.castShadow = true;
      hb.userData.interact = { kind: 'hush_block', blockKey: key } as WorldInteractionTarget;
      this.interactables.push(hb);
      this.hushBlockMeshes.set(key, hb);
      this.scene.add(hb);
    });

    // Playful Mumblers
    const mumblerDefs: [string, string, string, number, number][] = [
      ['mum_1', 'hsip', 'w_ship', 4.5, -0.5],
      ['mum_2', 'akce', 'w_cake', -1.5, -5.5],
    ];
    mumblerDefs.forEach(([id, scrambled, wordId, mx, mz]) => {
      const mg = createMumblerModel(scrambled);
      mg.position.set(mx, 0.5, mz);
      mg.userData.interact = {
        kind: 'mumbler',
        mumblerId: id,
        wordId,
      } as WorldInteractionTarget;
      this.interactables.push(mg);
      this.mumblerGroups.set(id, mg);
      this.scene.add(mg);
    });
  }

  // Public state sync API called from React
  public setRestorationRatio(ratio: number) {
    this.restorationRatio = THREE.MathUtils.clamp(ratio, 0, 1);
    const grey = new THREE.Color('#8b95a1');
    const vivid = new THREE.Color('#66bb6a');
    this.terrainMat.color.copy(grey).lerp(vivid, this.restorationRatio);

    const skyGrey = new THREE.Color('#c8d3dc');
    const skyBlue = new THREE.Color('#7dd3fc');
    const sky = skyGrey.clone().lerp(skyBlue, this.restorationRatio);
    this.scene.background = sky;
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(sky);
    }

    const signMat = this.signMesh.material as THREE.MeshStandardMaterial;
    if (signMat.map) signMat.map.dispose();
    signMat.map = createSignTexture('BAKERY', this.restorationRatio >= 0.25);
    signMat.needsUpdate = true;
  }

  public syncBridgeSlots(filledIndices: number[]) {
    this.bridgeSlotMeshes.forEach((mesh, idx) => {
      const filled = filledIndices.includes(idx);
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (filled) {
        mesh.scale.set(1, 1.35, 1);
        mat.color.set('#d49553');
        mat.opacity = 1;
        mat.transparent = false;
        mat.emissive.set('#000000');
        mat.emissiveIntensity = 0;
        if (!this.groundMeshes.includes(mesh)) {
          this.groundMeshes.push(mesh);
        }
      } else {
        mesh.scale.set(1, 1, 1);
        mat.color.set('#fde047');
        mat.opacity = 0.45;
        mat.transparent = true;
        mat.emissive.set('#f59e0b');
        mat.emissiveIntensity = 0.35;
      }
    });
  }

  public syncCustomBlocks(voxels: PlacedVoxel[]) {
    const wanted = new Set<string>();
    for (const v of voxels) {
      const key = `${v.x},${v.y},${v.z}`;
      wanted.add(key);
      if (!this.customVoxelMeshes.has(key)) {
        const mesh = new THREE.Mesh(
          this.blockGeo,
          this.blockMaterials[v.type] || this.blockMaterials.oak!
        );
        mesh.position.set(v.x, v.y + 0.5, v.z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.voxelKey = key;
        mesh.userData.voxel = v;
        this.groundMeshes.push(mesh);
        this.customVoxelMeshes.set(key, mesh);
        this.scene.add(mesh);
      }
    }
    for (const [key, mesh] of this.customVoxelMeshes.entries()) {
      if (!wanted.has(key)) {
        this.scene.remove(mesh);
        this.groundMeshes = this.groundMeshes.filter((g) => g !== mesh);
        this.customVoxelMeshes.delete(key);
      }
    }
  }

  public setPetUnlocked(unlocked: boolean) {
    this.petUnlocked = unlocked;
    this.petGroup.visible = unlocked;
  }

  public setBuildMode(enabled: boolean, blockType: BlockType) {
    this.buildMode = enabled;
    this.activeBlockType = blockType;
  }

  public setCameraMode(mode: 'third' | 'first') {
    this.cameraMode = mode;
  }

  public setJoystickVector(x: number, y: number) {
    this.joystickVec.set(x, y);
  }

  public triggerJump() {
    if (this.playerPos.y <= 0.56) {
      this.playerVelY = 7.4;
    }
  }

  public triggerCelebration(worldPos?: THREE.Vector3) {
    this.celebrationTimer = 1.6;
    const origin = worldPos || this.playerPos;
    const colors = ['#fde047', '#38bdf8', '#f472b6', '#4ade80'];
    for (let i = 0; i < 14; i++) {
      const pMesh = new THREE.Mesh(
        this.particleGeo,
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })
      );
      pMesh.position.set(origin.x, origin.y + 1.2, origin.z);
      this.scene.add(pMesh);
      this.particles.push({
        mesh: pMesh,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 4,
          2.5 + Math.random() * 3,
          (Math.random() - 0.5) * 4
        ),
        life: 0.9,
      });
    }
  }

  public hideHushBlock(blockKey: string) {
    const mesh = this.hushBlockMeshes.get(blockKey);
    if (mesh) {
      this.triggerCelebration(mesh.position);
      mesh.visible = false;
    }
  }

  public popMumbler(mumblerId: string) {
    const mg = this.mumblerGroups.get(mumblerId);
    if (mg) {
      this.triggerCelebration(mg.position);
      mg.visible = false;
    }
  }

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('webglcontextlost', this.onContextLost);
    dom.addEventListener('webglcontextrestored', this.onContextRestored);
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLostChange?.(true);
  };

  private onContextRestored = () => {
    this.callbacks.onContextLostChange?.(false);
  };

  private onResize = () => {
    if (this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
    if (e.code === 'Space') this.triggerJump();
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private onPointerDown = (e: PointerEvent) => {
    this.isDragging = true;
    this.dragMoved = false;
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.isDragging) return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 5) {
      this.dragMoved = true;
      this.camYaw -= dx * 0.006;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.005, 0.12, 1.15);
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    if (!this.isDragging) return;
    this.isDragging = false;
    if (this.dragMoved) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    ) {
      return;
    }

    _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    _raycaster.setFromCamera(_pointer, this.camera);

    // 1. Check interactive actors/objects first
    const actorHits = _raycaster.intersectObjects(this.interactables, true);
    if (actorHits.length > 0) {
      let cur: THREE.Object3D | null = actorHits[0].object;
      while (cur) {
        if (cur.visible && cur.userData?.interact) {
          this.callbacks.onInteract(cur.userData.interact as WorldInteractionTarget);
          return;
        }
        cur = cur.parent;
      }
    }

    // 2. Build mode or Tap-to-move on ground
    const groundHits = _raycaster.intersectObjects(this.groundMeshes, false);
    if (groundHits.length > 0) {
      const hit = groundHits[0];
      if (this.buildMode) {
        if (e.button === 2 && hit.object.userData?.voxel) {
          const v = hit.object.userData.voxel as PlacedVoxel;
          this.callbacks.onRemoveVoxel(v.x, v.y, v.z);
          return;
        }
        const normal = hit.face?.normal || _vec3A.set(0, 1, 0);
        const placePos = hit.point.clone().addScaledVector(normal, 0.45);
        const vx = Math.round(placePos.x);
        const vy = Math.max(0, Math.floor(placePos.y));
        const vz = Math.round(placePos.z);
        if (vy <= 6) {
          this.callbacks.onPlaceVoxel({ x: vx, y: vy, z: vz, type: this.activeBlockType });
          this.triggerCelebration(_vec3B.set(vx, vy, vz));
        }
      } else {
        this.tapMoveTarget = hit.point.clone();
      }
    }
  };

  private isSupportedAt(x: number, z: number): boolean {
    // Home Island
    if (x >= -9.8 && x <= 10.6 && z >= -8.8 && z <= 8.8) return true;
    // Farm Outpost
    if (x >= 15.2 && x <= 24.4 && z >= -5.2 && z <= 5.2) return true;
    // Bridge slots (filled)
    if (z >= -1.2 && z <= 1.2 && x >= 10.6 && x <= 15.4) {
      const idx = Math.floor(x - 11);
      if (idx >= 0 && idx < this.bridgeSlotMeshes.length) {
        return !this.bridgeSlotMeshes[idx].material || !(this.bridgeSlotMeshes[idx].material as THREE.MeshStandardMaterial).transparent;
      }
    }
    return false;
  }

  private updatePlayer(dt: number, elapsed: number) {
    let moveX = this.joystickVec.x;
    let moveZ = this.joystickVec.y;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveZ -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveZ += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveX -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveX += 1;

    if (Math.hypot(moveX, moveZ) > 0.05) {
      this.tapMoveTarget = null;
      const len = Math.hypot(moveX, moveZ);
      moveX /= len;
      moveZ /= len;

      // Rotate relative to camera yaw
      const sin = Math.sin(this.camYaw);
      const cos = Math.cos(this.camYaw);
      const worldX = moveX * cos + moveZ * sin;
      const worldZ = -moveX * sin + moveZ * cos;

      const speed = 6.2;
      this.playerPos.x += worldX * speed * dt;
      this.playerPos.z += worldZ * speed * dt;
      this.playerYaw = Math.atan2(worldX, worldZ);
      this.walkPhase += dt * 11;
    } else if (this.tapMoveTarget) {
      const dx = this.tapMoveTarget.x - this.playerPos.x;
      const dz = this.tapMoveTarget.z - this.playerPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.35) {
        this.tapMoveTarget = null;
      } else {
        const speed = 5.8;
        this.playerPos.x += (dx / dist) * speed * dt;
        this.playerPos.z += (dz / dist) * speed * dt;
        this.playerYaw = Math.atan2(dx, dz);
        this.walkPhase += dt * 10;
      }
    } else {
      this.walkPhase = 0;
    }

    // Gravity & ground support
    this.playerVelY -= 18 * dt;
    this.playerPos.y += this.playerVelY * dt;

    const supported = this.isSupportedAt(this.playerPos.x, this.playerPos.z);
    if (supported && this.playerPos.y <= 0.5) {
      this.playerPos.y = 0.5;
      this.playerVelY = 0;
    } else if (!supported && this.playerPos.y < -0.5) {
      // Gentle water float rescue (§4.2) — never lose/die
      this.playerPos.set(0, 0.6, 2);
      this.playerVelY = 0;
      this.tapMoveTarget = null;
      this.callbacks.onWaterRescue();
    }

    this.playerRig.group.position.copy(this.playerPos);
    this.playerRig.group.rotation.y = this.playerYaw;
    const swing = Math.sin(this.walkPhase) * 0.45;
    this.playerRig.leftLeg.rotation.x = swing;
    this.playerRig.rightLeg.rotation.x = -swing;
    this.playerRig.leftArm.rotation.x = -swing * 0.7;
    this.playerRig.rightArm.rotation.x = swing * 0.7;

    // Tiko companion smoothly follows over shoulder
    const targetTikoX = this.playerPos.x - Math.cos(this.playerYaw) * 1.4;
    const targetTikoZ = this.playerPos.z + Math.sin(this.playerYaw) * 1.4;
    const bob = Math.sin(elapsed * 3.5) * 0.14;
    this.tikoPos.x = THREE.MathUtils.damp(this.tikoPos.x, targetTikoX, 4.5, dt);
    this.tikoPos.z = THREE.MathUtils.damp(this.tikoPos.z, targetTikoZ, 4.5, dt);
    this.tikoPos.y = THREE.MathUtils.damp(
      this.tikoPos.y,
      this.playerPos.y + 1.35 + bob,
      5,
      dt
    );
    this.tikoRig.group.position.copy(this.tikoPos);
    this.tikoRig.group.rotation.y = this.playerYaw + (this.celebrationTimer > 0 ? elapsed * 8 : 0);
    const flap = Math.sin(elapsed * 10) * 0.35;
    this.tikoRig.leftWing.rotation.z = flap;
    this.tikoRig.rightWing.rotation.z = -flap;

    // Pet fox follows behind player
    if (this.petUnlocked) {
      const petTargetX = this.playerPos.x - Math.sin(this.playerYaw) * 1.8;
      const petTargetZ = this.playerPos.z - Math.cos(this.playerYaw) * 1.8;
      this.petPos.x = THREE.MathUtils.damp(this.petPos.x, petTargetX, 3.8, dt);
      this.petPos.z = THREE.MathUtils.damp(this.petPos.z, petTargetZ, 3.8, dt);
      this.petPos.y =
        0.5 + (this.celebrationTimer > 0 ? Math.abs(Math.sin(elapsed * 11)) * 0.9 : 0);
      this.petGroup.position.copy(this.petPos);
      this.petGroup.rotation.y = this.playerYaw;
    }
  }

  private updateCamera(dt: number) {
    if (this.cameraMode === 'first') {
      _vec3A.set(this.playerPos.x, this.playerPos.y + 1.5, this.playerPos.z);
      this.camCurrentPos.lerp(_vec3A, 1 - Math.exp(-12 * dt));
      _vec3B.set(
        this.playerPos.x - Math.sin(this.camYaw) * 6,
        this.playerPos.y + 1.4 - Math.sin(this.camPitch - 0.4) * 3,
        this.playerPos.z - Math.cos(this.camYaw) * 6
      );
      this.camCurrentLook.lerp(_vec3B, 1 - Math.exp(-12 * dt));
    } else {
      const desiredX =
        this.playerPos.x + Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDistance;
      const desiredY = this.playerPos.y + 2 + Math.sin(this.camPitch) * this.camDistance;
      const desiredZ =
        this.playerPos.z + Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDistance;

      this.camCurrentPos.x = THREE.MathUtils.damp(this.camCurrentPos.x, desiredX, 6.5, dt);
      this.camCurrentPos.y = THREE.MathUtils.damp(this.camCurrentPos.y, desiredY, 6.5, dt);
      this.camCurrentPos.z = THREE.MathUtils.damp(this.camCurrentPos.z, desiredZ, 6.5, dt);

      this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, this.playerPos.x, 8, dt);
      this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, this.playerPos.y + 1.1, 8, dt);
      this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, this.playerPos.z, 8, dt);
    }

    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camCurrentLook);
  }

  private updateAnimations(dt: number, elapsed: number) {
    if (this.celebrationTimer > 0) {
      this.celebrationTimer = Math.max(0, this.celebrationTimer - dt);
    }

    // Bob Hush blocks & Mumblers
    this.hushBlockMeshes.forEach((mesh, idxKey) => {
      if (!mesh.visible) return;
      const phase = idxKey.charCodeAt(1) * 0.8;
      mesh.position.y = 1.05 + Math.sin(elapsed * 2.5 + phase) * 0.14;
      mesh.rotation.y = elapsed * 0.6 + phase;
    });

    this.mumblerGroups.forEach((mg, key) => {
      if (!mg.visible) return;
      const phase = key.charCodeAt(key.length - 1);
      mg.position.y = 0.5 + Math.abs(Math.sin(elapsed * 3.2 + phase)) * 0.25;
    });

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.vel.y -= 9 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.scale.setScalar(Math.max(0.01, p.life));
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        this.particles.splice(i, 1);
      }
    }

    // Gentle ocean bob
    this.oceanMesh.position.y = -0.35 + Math.sin(elapsed * 1.1) * 0.04;
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const poll = () => {
      if (this.disposed) return;
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.getElapsedTime();

    this.updatePlayer(dt, elapsed);
    this.updateCamera(dt);
    this.updateAnimations(dt, elapsed);

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('webglcontextlost', this.onContextLost);
    dom.removeEventListener('webglcontextrestored', this.onContextRestored);

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });

    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
