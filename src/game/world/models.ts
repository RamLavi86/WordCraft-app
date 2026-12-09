import * as THREE from 'three';

function mat(
  color: string,
  roughness = 0.7,
  metalness = 0.05,
  emissive?: string,
  emissiveIntensity = 0
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive: emissive ? new THREE.Color(emissive) : new THREE.Color(0x000000),
    emissiveIntensity,
  });
}

function addEyes(parent: THREE.Group, zOffset: number, yOffset: number, spread = 0.16) {
  const eyeWhite = mat('#ffffff', 0.2, 0.05);
  const pupilMat = mat('#0f172a', 0.15, 0.1);
  const eyeGeo = new THREE.BoxGeometry(0.14, 0.15, 0.06);
  const pupilGeo = new THREE.BoxGeometry(0.07, 0.08, 0.07);

  for (const side of [-1, 1]) {
    const ew = new THREE.Mesh(eyeGeo, eyeWhite);
    ew.position.set(side * spread, yOffset, zOffset);
    const p = new THREE.Mesh(pupilGeo, pupilMat);
    p.position.set(side * spread, yOffset, zOffset + 0.02);
    parent.add(ew, p);
  }
}

/**
 * Composite 9-part original Wordsmith Explorer character (bottom-center pivot y=0).
 */
export function createWordsmithCharacter(): {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
} {
  const group = new THREE.Group();
  const bootMat = mat('#475569', 0.85, 0.05);
  const tunicMat = mat('#0ea5e9', 0.65, 0.08);
  const skinMat = mat('#fcd3a1', 0.55, 0.02);
  const hatMat = mat('#f59e0b', 0.5, 0.12);
  const packMat = mat('#b45309', 0.78, 0.05);

  const legGeo = new THREE.BoxGeometry(0.24, 0.45, 0.24);
  legGeo.translate(0, -0.225, 0);
  const leftLeg = new THREE.Mesh(legGeo, bootMat);
  leftLeg.position.set(-0.16, 0.45, 0);
  leftLeg.castShadow = true;

  const rightLeg = new THREE.Mesh(legGeo, bootMat);
  rightLeg.position.set(0.16, 0.45, 0);
  rightLeg.castShadow = true;

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.65, 0.36), tunicMat);
  torso.position.set(0, 0.77, 0);
  torso.castShadow = true;

  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.2), packMat);
  backpack.position.set(0, 0.78, -0.26);
  backpack.castShadow = true;

  const armGeo = new THREE.BoxGeometry(0.18, 0.5, 0.2);
  armGeo.translate(0, -0.2, 0);
  const leftArm = new THREE.Mesh(armGeo, tunicMat);
  leftArm.position.set(-0.42, 0.98, 0);
  const rightArm = new THREE.Mesh(armGeo, tunicMat);
  rightArm.position.set(0.42, 0.98, 0);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.52), skinMat);
  head.position.set(0, 1.38, 0);
  head.castShadow = true;

  const hatBrim = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.1, 0.68), hatMat);
  hatBrim.position.set(0, 1.66, 0.03);
  const hatCrown = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.48), hatMat);
  hatCrown.position.set(0, 1.8, -0.02);

  group.add(leftLeg, rightLeg, torso, backpack, leftArm, rightArm, head, hatBrim, hatCrown);
  addEyes(group, 0.26, 1.4, 0.13);
  return { group, leftLeg, rightLeg, leftArm, rightArm };
}

/**
 * Composite 8-part Tiko the Companion Owl with glowing Word-Light lantern.
 */
export function createTikoOwl(): {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  lantern: THREE.Mesh;
} {
  const group = new THREE.Group();
  const bodyMat = mat('#fef3c7', 0.7, 0.05);
  const wingMat = mat('#d97706', 0.65, 0.08);
  const beakMat = mat('#f97316', 0.45, 0.1);
  const lanternMat = mat('#fde047', 0.25, 0.2, '#f59e0b', 0.85);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.58, 0.48), bodyMat);
  body.position.set(0, 0.34, 0);
  body.castShadow = true;

  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.06), mat('#fde68a', 0.8, 0));
  belly.position.set(0, 0.26, 0.24);

  const wingGeo = new THREE.BoxGeometry(0.14, 0.36, 0.32);
  const leftWing = new THREE.Mesh(wingGeo, wingMat);
  leftWing.position.set(-0.32, 0.34, 0);
  const rightWing = new THREE.Mesh(wingGeo, wingMat);
  rightWing.position.set(0.32, 0.34, 0);

  const tuftGeo = new THREE.BoxGeometry(0.14, 0.14, 0.12);
  const leftTuft = new THREE.Mesh(tuftGeo, wingMat);
  leftTuft.position.set(-0.19, 0.68, 0.05);
  const rightTuft = new THREE.Mesh(tuftGeo, wingMat);
  rightTuft.position.set(0.19, 0.68, 0.05);

  const beak = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.14), beakMat);
  beak.position.set(0, 0.42, 0.28);

  const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.18), lanternMat);
  lantern.position.set(0.36, 0.16, 0.2);

  group.add(body, belly, leftWing, rightWing, leftTuft, rightTuft, beak, lantern);
  addEyes(group, 0.24, 0.48, 0.13);
  return { group, leftWing, rightWing, lantern };
}

/**
 * NPC Villager generator (Granny Bramble, Captain Mira, Professor Quill).
 */
export function createNpcModel(npcId: 'granny' | 'mira' | 'quill'): THREE.Group {
  const group = new THREE.Group();

  if (npcId === 'quill') {
    // Wise Emerald Turtle Librarian
    const shell = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.72, 0.96),
      mat('#15803d', 0.75, 0.08)
    );
    shell.position.set(0, 0.56, -0.05);
    shell.castShadow = true;

    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.18, 1.04),
      mat('#b45309', 0.7, 0.1)
    );
    rim.position.set(0, 0.28, -0.05);

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.42, 0.48),
      mat('#86efac', 0.6, 0.05)
    );
    head.position.set(0, 0.64, 0.58);

    const bookSatchel = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.26, 0.3),
      mat('#f59e0b', 0.45, 0.15)
    );
    bookSatchel.position.set(0, 0.98, -0.05);

    group.add(shell, rim, head, bookSatchel);
    addEyes(group, 0.82, 0.7, 0.11);
    return group;
  }

  const coatColor = npcId === 'granny' ? '#d97706' : '#0284c7';
  const hatColor = npcId === 'granny' ? '#fffbeb' : '#eab308';

  const skirtOrLegs = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.52, 0.52),
    mat(npcId === 'granny' ? '#92400e' : '#1e293b', 0.82, 0.05)
  );
  skirtOrLegs.position.set(0, 0.26, 0);
  skirtOrLegs.castShadow = true;

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.68, 0.46), mat(coatColor, 0.68, 0.05));
  body.position.set(0, 0.86, 0);
  body.castShadow = true;

  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.52, 0.08),
    mat(npcId === 'granny' ? '#fef2f2' : '#bae6fd', 0.85, 0)
  );
  apron.position.set(0, 0.82, 0.24);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.52), mat('#fed7aa', 0.58, 0));
  head.position.set(0, 1.48, 0);
  head.castShadow = true;

  const hat = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.28, 0.6), mat(hatColor, 0.45, 0.12));
  hat.position.set(0, 1.84, 0);

  group.add(skirtOrLegs, body, apron, head, hat);
  addEyes(group, 0.26, 1.5, 0.13);
  return group;
}

/**
 * Playful violet-grey Mumbler fog blob with a floating scrambled word badge.
 */
export function createMumblerModel(scrambledWord: string): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = mat('#7c3aed', 0.55, 0.08, '#5b21b6', 0.22);
  const puffMat = mat('#94a3b8', 0.75, 0.05);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.74, 0.84), bodyMat);
  body.position.set(0, 0.45, 0);
  body.castShadow = true;

  const puffL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.32), puffMat);
  puffL.position.set(-0.44, 0.32, 0.08);
  const puffR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.32), puffMat);
  puffR.position.set(0.44, 0.32, -0.08);

  group.add(body, puffL, puffR);
  addEyes(group, 0.42, 0.56, 0.18);

  // Floating scrambled word canvas sprite
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 80;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(8, 8, 240, 64);
  ctx.strokeStyle = '#c4b5fd';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 240, 64);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 34px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(scrambledWord, 128, 42);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
  sprite.position.set(0, 1.35, 0);
  sprite.scale.set(1.8, 0.56, 1);
  group.add(sprite);

  return group;
}

/**
 * Pip the Fox-Kit Pet (earned from Granny Bramble's quest).
 */
export function createFoxPet(): THREE.Group {
  const group = new THREE.Group();
  const fur = mat('#ea580c', 0.72, 0.04);
  const cream = mat('#fff7ed', 0.75, 0.02);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.62), fur);
  body.position.set(0, 0.24, 0);
  body.castShadow = true;

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.36), fur);
  head.position.set(0, 0.46, 0.26);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.16), cream);
  snout.position.set(0, 0.38, 0.48);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.42), fur);
  tail.position.set(0, 0.3, -0.44);
  tail.rotation.x = 0.35;

  const tailTip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.14), cream);
  tailTip.position.set(0, 0.38, -0.62);

  const earL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.08), fur);
  earL.position.set(-0.12, 0.68, 0.26);
  const earR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.08), fur);
  earR.position.set(0.12, 0.68, 0.26);

  group.add(body, head, snout, tail, tailTip, earL, earR);
  addEyes(group, 0.44, 0.5, 0.1);
  return group;
}

export function createVoxelTree(restored: boolean): THREE.Group {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 2.2, 0.7),
    mat(restored ? '#92400e' : '#64748b', 0.85, 0.02)
  );
  trunk.position.set(0, 1.1, 0);
  trunk.castShadow = true;

  const leavesMat = mat(restored ? '#22c55e' : '#94a3b8', 0.8, 0.02);
  const canopy1 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.2, 2.1), leavesMat);
  canopy1.position.set(0, 2.5, 0);
  canopy1.castShadow = true;

  const canopy2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.4), leavesMat);
  canopy2.position.set(0, 3.4, 0);

  group.add(trunk, canopy1, canopy2);
  return group;
}
