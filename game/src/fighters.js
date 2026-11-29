// Fighter: position, physics, move state machine, hitboxes.
import { ARENA, MOVES, MATCH } from "./config.js";

export class Fighter {
  constructor(def, x, facing) {
    this.def = def;
    this.x = x;
    this.y = ARENA.floorY;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // 1 right, -1 left
    this.health = MATCH.maxHealth;
    this.meter = 0;
    this.state = "idle"; // idle | walk | jump | crouch | block | punch | kick | sweep | special | hit | ko
    this.stateT = 0;
    this.move = null;
    this.moveT = 0;
    this.hasHit = false;
    this.specialCooldown = 0;
    this.roundsWon = 0;
    this.onGround = true;
    this.flash = 0;
    this.attackBox = null;
  }
  get width() { return this.def.build === "bulky" ? 92 : 74; }
  get height() { return this.def.build === "bulky" ? 168 : 182; }
  get busy() { return ["punch", "kick", "sweep", "special", "hit", "ko"].includes(this.state); }
  get blocking() { return this.state === "block" || this.state === "crouch"; }

  startMove(name) {
    const m = MOVES[name];
    if (!m || this.busy || !this.onGround) return false;
    if (name === "special") {
      if (this.specialCooldown > 0 || this.meter < 100) return false;
      this.meter = 0;
      this.specialCooldown = m.cooldown;
    }
    this.state = name;
    this.move = m;
    this.moveT = 0;
    this.hasHit = false;
    this.attackBox = null;
    return true;
  }
  takeHit(move, fromX) {
    if (this.state === "ko") return 0;
    const blocked = this.blocking && move.height !== "low" && this.facing !== Math.sign(fromX - this.x);
    const dmg = blocked ? 1 : Math.round(move.damage / this.def.weight);
    this.health = Math.max(0, this.health - dmg);
    this.meter = Math.min(100, this.meter + (blocked ? 4 : 6));
    if (this.health <= 0) {
      this.state = "ko";
      this.stateT = 0;
      this.vx = (this.x < fromX ? -1 : 1) * 3;
    } else if (!blocked) {
      this.state = "hit";
      this.stateT = 0;
      this.move = null;
      this.vx = (this.x < fromX ? -1 : 1) * (4 + move.push * 0.3);
    } else {
      this.vx = (this.x < fromX ? -1 : 1) * 1.5;
    }
    this.flash = 6;
    return dmg;
  }
  update(dt, foe) {
    this.stateT += dt;
    if (this.flash > 0) this.flash -= dt;
    if (this.specialCooldown > 0) this.specialCooldown -= dt;
    // gravity
    if (!this.onGround) {
      this.vy += 0.7 * dt;
      this.y += this.vy * dt;
      if (this.y >= ARENA.floorY) { this.y = ARENA.floorY; this.vy = 0; this.onGround = true; if (this.state === "jump") this.state = "idle"; }
    }
    // move timeline
    if (this.move) {
      this.moveT += dt;
      const m = this.move;
      if (this.moveT >= m.startup && this.moveT <= m.startup + m.active && !this.hasHit) {
        const reach = m.range;
        const gap = Math.abs(foe.x - this.x) - (this.width + foe.width) / 2;
        const facingFoe = Math.sign(foe.x - this.x) === this.facing;
        if (facingFoe && gap <= reach) {
          this.hasHit = true;
          this.attackBox = { x: this.x + this.facing * (this.width / 2 + reach / 2), w: reach, t: 5 };
          foe.takeHit(m, this.x);
          this.meter = Math.min(100, this.meter + m.meter);
          return "hit";
        }
        if (this.moveT >= m.startup + m.active && this.state === "special") {
          // special whiff still throws a visible wave
          this.attackBox = { x: this.x + this.facing * (this.width / 2 + 60), w: 120, t: 5 };
        }
      }
      if (this.moveT >= m.startup + m.active + m.recovery) {
        this.move = null;
        if (this.state !== "ko" && this.state !== "hit") this.state = "idle";
      }
    }
    if (this.state === "hit" && this.stateT > 14) this.state = "idle";
    // friction + clamp
    this.x += this.vx * dt;
    this.vx *= 0.82;
    if (Math.abs(this.vx) < 0.05) this.vx = 0;
    this.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, this.x));
    if (this.attackBox) { this.attackBox.t -= dt; if (this.attackBox.t <= 0) this.attackBox = null; }
    return null;
  }
  face(foe) { if (!this.busy) this.facing = foe.x >= this.x ? 1 : -1; }
}
