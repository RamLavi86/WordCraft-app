import * as THREE from 'three';
import { B } from './blocks';
import { SEA, VoxelWorld } from './world';

const HALF_W = 0.3;
const HEIGHT = 1.7;
const GRAVITY = 26;
const JUMP_V = 8.6;
const SPEED = 4.6;

/** Kid-friendly character physics: no fall damage, auto-step onto 1-block ledges, water floats you back. */
export class PlayerBody {
  pos = new THREE.Vector3();
  vel = new THREE.Vector3();
  yaw = 0; // facing direction
  onGround = false;
  lastSafe = new THREE.Vector3();
  waterTime = 0;
  moving = 0; // 0..1 for walk animation
  onSplash?: () => void;

  constructor(private world: VoxelWorld) {}

  private collides(x: number, y: number, z: number): boolean {
    const x0 = Math.floor(x - HALF_W), x1 = Math.floor(x + HALF_W - 1e-4);
    const z0 = Math.floor(z - HALF_W), z1 = Math.floor(z + HALF_W - 1e-4);
    const y0 = Math.floor(y), y1 = Math.floor(y + HEIGHT - 1e-4);
    for (let yy = y0; yy <= y1; yy++) for (let zz = z0; zz <= z1; zz++) for (let xx = x0; xx <= x1; xx++) if (this.world.solidAt(xx, yy, zz)) return true;
    return false;
  }

  /** Is block cell (x,y,z) overlapping the player? (Can't place a block inside yourself.) */
  overlapsCell(x: number, y: number, z: number): boolean {
    return x + 1 > this.pos.x - HALF_W && x < this.pos.x + HALF_W && z + 1 > this.pos.z - HALF_W && z < this.pos.z + HALF_W && y + 1 > this.pos.y && y < this.pos.y + HEIGHT;
  }

  jump() {
    if (this.onGround) {
      this.vel.y = JUMP_V;
      this.onGround = false;
    }
  }

  /** move: desired direction in world XZ (length 0..1). */
  update(dt: number, move: THREE.Vector2) {
    dt = Math.min(dt, 0.05);
    const want = new THREE.Vector2(move.x, move.y);
    if (want.lengthSq() > 1) want.normalize();
    this.vel.x = want.x * SPEED;
    this.vel.z = want.y * SPEED;
    this.moving = want.length();
    if (this.moving > 0.05) {
      const target = Math.atan2(want.x, want.y);
      let d = target - this.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 12);
    }
    this.vel.y -= GRAVITY * dt;

    // X axis, with auto-step
    const nx = this.pos.x + this.vel.x * dt;
    if (!this.collides(nx, this.pos.y, this.pos.z)) this.pos.x = nx;
    else if (this.onGround && !this.collides(nx, this.pos.y + 1.05, this.pos.z) && !this.collides(this.pos.x, this.pos.y + 1.05, this.pos.z)) this.vel.y = JUMP_V * 0.82;
    // Z axis
    const nz = this.pos.z + this.vel.z * dt;
    if (!this.collides(this.pos.x, this.pos.y, nz)) this.pos.z = nz;
    else if (this.onGround && !this.collides(this.pos.x, this.pos.y + 1.05, nz) && !this.collides(this.pos.x, this.pos.y + 1.05, this.pos.z)) this.vel.y = JUMP_V * 0.82;
    // Y axis
    const ny = this.pos.y + this.vel.y * dt;
    if (!this.collides(this.pos.x, ny, this.pos.z)) {
      this.pos.y = ny;
      this.onGround = false;
    } else {
      if (this.vel.y < 0) {
        this.onGround = true;
        this.pos.y = Math.floor(ny) + 1;
        if (this.collides(this.pos.x, this.pos.y, this.pos.z)) this.pos.y = Math.ceil(this.pos.y);
      }
      this.vel.y = 0;
    }

    // Water: never drown. After a short splash, float back to the last safe spot.
    const feet = this.world.get(Math.floor(this.pos.x), Math.floor(this.pos.y + 0.2), Math.floor(this.pos.z));
    if (feet === B.WATER || this.pos.y < SEA - 1.5) {
      this.waterTime += dt;
      this.vel.y = Math.max(this.vel.y, -1);
      if (this.waterTime > 0.7) {
        this.pos.copy(this.lastSafe);
        this.vel.set(0, 0, 0);
        this.waterTime = 0;
        this.onSplash?.();
      }
    } else {
      this.waterTime = 0;
      if (this.onGround) {
        const below = this.world.get(Math.floor(this.pos.x), Math.floor(this.pos.y - 0.5), Math.floor(this.pos.z));
        if (below !== B.WATER) this.lastSafe.copy(this.pos);
      }
    }
  }
}

/** Third-person orbit camera that follows the player and pulls in when blocked by terrain. */
export class FollowCamera {
  yaw = Math.PI; // looking towards +z by default
  pitch = 0.45;
  dist = 6.5;
  readonly target = new THREE.Vector3();

  constructor(public camera: THREE.PerspectiveCamera, private world: VoxelWorld) {}

  rotate(dx: number, dy: number) {
    this.yaw -= dx * 0.008;
    this.pitch = Math.max(0.05, Math.min(1.25, this.pitch + dy * 0.006));
  }

  /** Forward direction on the ground plane (for joystick-relative movement). */
  forward(): THREE.Vector2 {
    return new THREE.Vector2(-Math.sin(this.yaw), -Math.cos(this.yaw));
  }

  update(dt: number, focus: THREE.Vector3) {
    this.target.lerp(new THREE.Vector3(focus.x, focus.y + 1.5, focus.z), Math.min(1, dt * 10));
    const dir = new THREE.Vector3(Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch));
    let d = this.dist;
    for (let t = 0.5; t < this.dist; t += 0.25) {
      const p = this.target.clone().addScaledVector(dir, t);
      if (this.world.solidAt(p.x, p.y, p.z)) {
        d = Math.max(1.2, t - 0.35);
        break;
      }
    }
    this.camera.position.copy(this.target).addScaledVector(dir, d);
    this.camera.lookAt(this.target);
  }
}
