// Match engine: rounds, timer, hitstop, particles, win detection.
import { ARENA, MATCH, FIGHTERS } from "./config.js";
import { Fighter } from "./fighters.js";
import { CONTROLS } from "./input.js";
import { SoundBank } from "./audio.js";

export class Engine {
  constructor() {
    this.sounds = new SoundBank();
    this.resetMatch();
    this.phase = "title"; // title | intro | fight | roundEnd | matchEnd
    this.phaseT = 0;
    this.timeLeft = MATCH.roundTime;
    this.round = 1;
    this.hitstop = 0;
    this.shake = 0;
    this.particles = [];
    this.sparks = [];
    this.banner = "";
    this.subBanner = "";
    this.winner = null;
    this.ambient = 0;
  }
  resetMatch() {
    this.fighters = [new Fighter(FIGHTERS[0], 300, 1), new Fighter(FIGHTERS[1], 980, -1)];
    this.round = 1;
    this.winner = null;
  }
  resetRound() {
    this.fighters[0].x = 420; this.fighters[1].x = 860;
    for (const f of this.fighters) {
      f.health = MATCH.maxHealth; f.meter = Math.min(f.meter, 50);
      f.state = "idle"; f.stateT = 0; f.move = null; f.vx = 0; f.vy = 0; f.y = ARENA.floorY; f.onGround = true;
    }
    this.timeLeft = MATCH.roundTime;
    this.hitstop = 0;
    this.particles = [];
  }
  startMatch() {
    this.resetMatch();
    this.resetRound();
    this.phase = "intro";
    this.phaseT = 0;
    this.banner = "ROUND 1";
    this.subBanner = "KIRA vs BRAM — first to 2 rounds";
    this.sounds.ensure();
    this.sounds.startMusic();
    this.sounds.round();
  }
  endRound(winnerIdx, how) {
    const loser = this.fighters[1 - winnerIdx];
    if (loser.state !== "ko") { loser.state = "ko"; loser.stateT = 0; }
    this.fighters[winnerIdx].roundsWon++;
    this.phase = "roundEnd";
    this.phaseT = 0;
    this.banner = how === "TIME" ? "TIME UP" : "K.O.!";
    this.subBanner = `${this.fighters[winnerIdx].def.name} takes round ${this.round}`;
    this.sounds.ko();
    this.shake = 14;
    if (this.fighters[winnerIdx].roundsWon >= MATCH.roundsToWin) {
      this.winner = winnerIdx;
    }
  }
  nextPhase() {
    if (this.phase === "roundEnd") {
      if (this.winner !== null) {
        this.phase = "matchEnd";
        this.phaseT = 0;
        this.banner = `${this.fighters[this.winner].def.name} WINS!`;
        this.subBanner = this.fighters[this.winner].def.taunt;
      } else {
        this.round++;
        this.resetRound();
        this.phase = "intro";
        this.phaseT = 0;
        this.banner = `ROUND ${this.round}`;
        this.subBanner = "Fight!";
        this.sounds.round();
      }
    } else if (this.phase === "matchEnd") {
      this.phase = "title";
      this.phaseT = 0;
      this.resetMatch();
    }
  }
  burst(x, y, color, n, speed) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = (speed || 6) * (0.4 + Math.random());
      this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 18 + Math.random() * 14, color, size: 2 + Math.random() * 4 });
    }
  }
  update(input, dt) {
    this.phaseT += dt;
    this.ambient += dt;
    // ambient forge embers drifting up
    if (this.ambient % 6 < dt && this.particles.length < 220) {
      this.particles.push({ x: 80 + Math.random() * 1120, y: ARENA.floorY + 4, vx: (Math.random() - 0.5) * 0.6, vy: -0.8 - Math.random(), life: 90, color: Math.random() < 0.5 ? "#ff9a3d" : "#ffd23f", size: 1.5 + Math.random() * 2, ember: true });
    }
    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; if (!p.ember) p.vy += 0.25 * dt; p.life -= dt; }
    this.particles = this.particles.filter((p) => p.life > 0);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 0.8);
    if (this.hitstop > 0) { this.hitstop -= dt; return; }

    if (this.phase === "title") {
      if (input.anyKey || input.consumeMousePunch(0) || input.consumeMousePunch(1)) { input.anyKey = false; this.startMatch(); }
      // idle demo: fighters bob
      this.fighters[0].face(this.fighters[1]);
      this.fighters[1].face(this.fighters[0]);
      return;
    }
    if (this.phase === "intro") {
      if (this.phaseT > 90) { this.phase = "fight"; this.phaseT = 0; this.banner = ""; }
      return;
    }
    if (this.phase === "roundEnd" || this.phase === "matchEnd") {
      if (this.phaseT > 150 && (input.anyKey || input.consumeMousePunch(0) || input.consumeMousePunch(1))) { input.anyKey = false; this.nextPhase(); }
      for (const f of this.fighters) f.update(dt, this.fighters[1 - this.fighters.indexOf(f)]);
      return;
    }
    // fight phase
    this.timeLeft -= dt / 60;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      const [a, b] = this.fighters;
      this.endRound(a.health === b.health ? (a.meter >= b.meter ? 0 : 1) : (a.health > b.health ? 0 : 1), "TIME");
      return;
    }
    for (let i = 0; i < 2; i++) {
      const f = this.fighters[i];
      const foe = this.fighters[1 - i];
      const c = CONTROLS[i];
      f.face(foe);
      if (!f.busy && f.onGround) {
        const dir = (input.down(c.right) ? 1 : 0) - (input.down(c.left) ? 1 : 0);
        if (dir !== 0) {
          f.x += dir * f.def.speed * dt * (f.state === "crouch" ? 0 : 1);
          f.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, f.x));
          if (f.state !== "walk") { f.state = "walk"; f.stateT = 0; }
        } else if (f.state === "walk") { f.state = "idle"; }
        if (input.down(c.block)) { if (f.state !== "block") { f.state = "block"; f.stateT = 0; } }
        else if (f.state === "block") f.state = "idle";
        if (input.hit(c.jump)) { f.vy = f.def.jump; f.onGround = false; f.state = "jump"; this.sounds.jump(); }
        if (input.hit(c.punch) || input.consumeMousePunch(i)) { if (f.startMove("punch")) this.sounds.punch(); }
        if (input.hit(c.kick)) { if (f.startMove("kick")) this.sounds.kick(); }
        if (input.hit(c.sweep)) { if (f.startMove("sweep")) this.sounds.kick(); }
        if (input.hit(c.special) || input.consumeMouseSpecial(i)) { if (f.startMove("special")) { this.sounds.special(); this.burst(f.x + f.facing * 60, f.y - 110, f.def.specialColor, 22, 8); } }
      }
      const res = f.update(dt, foe);
      if (res === "hit") {
        this.hitstop = 5;
        this.shake = 7;
        const hx = foe.x - foe.facing * 30;
        this.burst(hx, foe.y - 120, "#ffe27a", 16, 7);
        this.burst(hx, foe.y - 120, f.def.color, 10, 5);
        this.sounds.punch();
        if (foe.health <= 0) this.endRound(i, "KO");
      }
    }
    // body push-apart so fighters never overlap
    const [a, b] = this.fighters;
    const minGap = (a.width + b.width) / 2 - 6;
    const gap = b.x - a.x;
    if (Math.abs(gap) < minGap) {
      const push = (minGap - Math.abs(gap)) / 2;
      const s = gap >= 0 ? 1 : -1;
      a.x = Math.max(ARENA.leftWall, a.x - push * s);
      b.x = Math.min(ARENA.rightWall, b.x + push * s);
    }
  }
}
