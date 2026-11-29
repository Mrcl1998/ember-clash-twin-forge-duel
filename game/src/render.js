// Canvas renderer: forge stage, fighters, HUD, banners, sparks.
import { ARENA, MATCH, STAGE } from "./config.js";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  }
  drawBackground(t) {
    const { ctx } = this;
    const g = ctx.createLinearGradient(0, 0, 0, ARENA.floorY);
    g.addColorStop(0, STAGE.skyTop);
    g.addColorStop(0.55, STAGE.skyMid);
    g.addColorStop(1, STAGE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, ARENA.floorY);
    // sun / forge glow
    const glow = ctx.createRadialGradient(640, 430, 20, 640, 430, 420);
    glow.addColorStop(0, "rgba(255,179,71,0.85)");
    glow.addColorStop(1, "rgba(255,179,71,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1280, ARENA.floorY);
    ctx.fillStyle = "#ffd9a0";
    ctx.beginPath(); ctx.arc(640, 430, 62, 0, Math.PI * 2); ctx.fill();
    // distant chimneys + rooftops
    ctx.fillStyle = "#241028";
    for (const [x, w, h] of [[40, 90, 180], [180, 60, 240], [1010, 80, 210], [1150, 70, 160]]) {
      ctx.fillRect(x, ARENA.floorY - h, w, h);
      ctx.fillRect(x + w / 2 - 8, ARENA.floorY - h - 46, 16, 46);
    }
    // anvil silhouette centre-back
    ctx.fillStyle = "#1c0f14";
    ctx.fillRect(560, 520, 160, 26);
    ctx.fillRect(610, 546, 60, 74);
    // floor: stone slabs + lava seams
    ctx.fillStyle = "#3a2320";
    ctx.fillRect(0, ARENA.floorY, 1280, 100);
    ctx.fillStyle = "#2a1815";
    for (let x = 0; x < 1280; x += 128) ctx.fillRect(x, ARENA.floorY, 3, 100);
    ctx.fillStyle = "#ff7a2f";
    ctx.fillRect(0, ARENA.floorY, 1280, 4);
    ctx.fillStyle = "rgba(255,122,47,0.25)";
    ctx.fillRect(300, ARENA.floorY + 40, 180, 5);
    ctx.fillRect(820, ARENA.floorY + 62, 220, 5);
    // flickering forge light
    const fl = 0.10 + 0.05 * Math.sin(t / 9) + 0.03 * Math.sin(t / 4);
    ctx.fillStyle = `rgba(255,150,60,${fl})`;
    ctx.fillRect(0, ARENA.floorY - 140, 1280, 140);
  }
  drawFighter(f, t) {
    const { ctx } = this;
    const bob = f.state === "idle" ? Math.sin((t + (f.facing > 0 ? 0 : 20)) / 14) * 2 : 0;
    const x = f.x;
    const ground = f.y;
    const h = f.height;
    const w = f.width;
    const top = ground - h + bob;
    const flash = f.flash > 0;
    ctx.save();
    if (f.state === "ko") {
      // lying flat
      ctx.translate(x, ground - 16);
      ctx.rotate(f.facing * 0.06);
      ctx.fillStyle = flash ? "#ffffff" : f.def.dark;
      rr(ctx, -w / 2 - 20, -18, w + 40, 34, 14); ctx.fill();
      ctx.fillStyle = f.def.color;
      ctx.beginPath(); ctx.arc(f.facing * (w / 2 + 26), -8, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 20px Trebuchet MS"; ctx.textAlign = "center";
      ctx.fillText("× ×", f.facing * (w / 2 + 26), -2);
      ctx.restore();
      return;
    }
    const crouch = f.state === "crouch" || f.state === "sweep" ? 26 : 0;
    const legH = 52 - crouch * 0.5;
    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath(); ctx.ellipse(x, ground + 6, w * 0.7, 8, 0, 0, Math.PI * 2); ctx.fill();
    // legs
    ctx.fillStyle = flash ? "#ffffff" : f.def.dark;
    const step = f.state === "walk" ? Math.sin(t / 5) * 10 : 0;
    ctx.fillRect(x - 18 + step, ground - legH, 16, legH);
    ctx.fillRect(x + 4 - step, ground - legH, 16, legH);
    // torso
    ctx.fillStyle = flash ? "#ffffff" : f.def.color;
    rr(ctx, x - w / 2, top + 52 - crouch, w, 66 + crouch * 0.4, 12); ctx.fill();
    // belt + emblem
    ctx.fillStyle = f.def.accent;
    ctx.fillRect(x - w / 2, top + 100 - crouch, w, 8);
    ctx.beginPath(); ctx.arc(x, top + 82 - crouch, 10, 0, Math.PI * 2); ctx.fill();
    // head
    ctx.fillStyle = flash ? "#ffffff" : "#f2c79b";
    ctx.beginPath(); ctx.arc(x + f.facing * 4, top + 28, 22, 0, Math.PI * 2); ctx.fill();
    // hair / helm — distinct silhouettes
    if (f.def.id === "kira") {
      ctx.fillStyle = "#ff5a1f";
      ctx.beginPath(); ctx.arc(x + f.facing * 4, top + 18, 22, Math.PI, 0); ctx.fill();
      ctx.fillRect(x + f.facing * 4 - 22, top + 2, 12, 34); // ponytail
      ctx.fillStyle = f.def.accent;
      ctx.fillRect(x - 14, top + 22, 28, 5); // headband
    } else {
      ctx.fillStyle = "#dfe9ff";
      ctx.beginPath(); ctx.arc(x + f.facing * 4, top + 24, 24, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
      ctx.fillStyle = f.def.dark;
      ctx.fillRect(x + f.facing * 14 - 4, top + 4, 8, 26); // horn
    }
    // eyes
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(x + f.facing * 10 - 3, top + 26, 6, 4);
    // arms by state
    const armY = top + 66 - crouch;
    ctx.strokeStyle = flash ? "#ffffff" : f.def.color;
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    const punchExt = f.state === "punch" ? 46 : f.state === "special" ? 60 : 0;
    const kickExt = f.state === "kick" ? 52 : 0;
    // rear arm (guard)
    ctx.beginPath();
    ctx.moveTo(x - f.facing * 8, armY);
    ctx.lineTo(x + f.facing * 18, armY + 22);
    ctx.stroke();
    // front arm
    ctx.beginPath();
    ctx.moveTo(x + f.facing * 10, armY);
    if (f.state === "block") { ctx.lineTo(x + f.facing * 34, armY - 6); }
    else { ctx.lineTo(x + f.facing * (34 + punchExt), armY + 4); }
    ctx.stroke();
    // fist
    ctx.fillStyle = f.def.accent;
    ctx.beginPath(); ctx.arc(x + f.facing * (34 + punchExt), armY + 4, 9, 0, Math.PI * 2); ctx.fill();
    // kick leg
    if (kickExt > 0 || f.state === "sweep") {
      ctx.strokeStyle = flash ? "#ffffff" : f.def.dark;
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(x + f.facing * 6, ground - legH);
      ctx.lineTo(x + f.facing * (30 + kickExt), ground - (f.state === "sweep" ? 14 : 46));
      ctx.stroke();
    }
    // special aura
    if (f.state === "special") {
      ctx.fillStyle = f.def.specialColor;
      ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t / 3);
      ctx.beginPath(); ctx.arc(x + f.facing * 70, top + 60, 26, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    // attack flash box
    if (f.attackBox) {
      ctx.fillStyle = "rgba(255,226,122,0.85)";
      ctx.beginPath();
      ctx.arc(f.attackBox.x, ground - 110, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 22px Trebuchet MS"; ctx.textAlign = "center";
      ctx.fillText("✦", f.attackBox.x, ground - 102);
    }
    // name tag
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    rr(ctx, x - 46, top - 26, 92, 20, 8); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 13px Trebuchet MS"; ctx.textAlign = "center";
    ctx.fillText(f.def.name, x, top - 12);
    ctx.restore();
  }
  drawHUD(e) {
    const { ctx } = this;
    const bar = (x, f, flip) => {
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      rr(ctx, x, 22, 460, 26, 6); ctx.fill();
      const w = 452 * (f.health / MATCH.maxHealth);
      ctx.fillStyle = f.health > 30 ? "#37d67a" : "#ff4747";
      if (flip) { rr(ctx, x + 4 + (452 - w), 26, w, 18, 4); }
      else { rr(ctx, x + 4, 26, w, 18, 4); }
      ctx.fill();
      // meter
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      rr(ctx, x, 52, 460, 10, 5); ctx.fill();
      ctx.fillStyle = f.def.accent;
      rr(ctx, flip ? x + 4 + (452 - 452 * (f.meter / 100)) : x + 4, 54, 452 * (f.meter / 100), 6, 3); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 20px Trebuchet MS";
      ctx.textAlign = flip ? "right" : "left";
      ctx.fillText(f.def.name, flip ? x + 460 : x, 88);
      ctx.font = "13px Trebuchet MS";
      ctx.fillStyle = "#ffd9a0";
      ctx.fillText(f.def.title, flip ? x + 460 : x, 106);
      ctx.fillStyle = f.def.color;
      ctx.font = "bold 16px Trebuchet MS";
      ctx.textAlign = flip ? "left" : "right";
      ctx.fillText("★".repeat(f.roundsWon), flip ? x + 8 : x + 452, 88);
    };
    bar(40, e.fighters[0], false);
    bar(780, e.fighters[1], true);
    // timer
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.beginPath(); ctx.arc(640, 44, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 30px Trebuchet MS"; ctx.textAlign = "center";
    ctx.fillText(String(Math.ceil(e.timeLeft)), 640, 54);
    ctx.font = "bold 13px Trebuchet MS";
    ctx.fillStyle = "#ffd9a0";
    ctx.fillText(`ROUND ${e.round}`, 640, 96);
    // special ready tags
    for (let i = 0; i < 2; i++) {
      const f = e.fighters[i];
      if (f.meter >= 100 && f.specialCooldown <= 0) {
        ctx.fillStyle = f.def.specialColor;
        ctx.font = "bold 15px Trebuchet MS";
        ctx.textAlign = i === 0 ? "left" : "right";
        ctx.fillText(`◆ ${f.def.specialName} READY`, i === 0 ? 40 : 1240, 132);
      }
    }
  }
  drawBanner(e) {
    if (!e.banner) return;
    const { ctx } = this;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(0, 250, 1280, 150);
    ctx.fillStyle = "#ffd23f";
    ctx.font = "bold 84px Trebuchet MS";
    ctx.textAlign = "center";
    ctx.fillText(e.banner, 640, 330);
    ctx.fillStyle = "#fff";
    ctx.font = "24px Trebuchet MS";
    ctx.fillText(e.subBanner || "", 640, 372);
  }
  drawTitle(e, t) {
    const { ctx } = this;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#ffd23f";
    ctx.font = "bold 96px Trebuchet MS";
    ctx.textAlign = "center";
    ctx.fillText("EMBER CLASH", 640, 190);
    ctx.fillStyle = "#ff7a2f";
    ctx.font = "bold 40px Trebuchet MS";
    ctx.fillText("— TWIN FORGE DUEL —", 640, 246);
    ctx.fillStyle = "#fff";
    ctx.font = "22px Trebuchet MS";
    ctx.fillText("KIRA the Ember Smith  vs  BRAM the Storm Brawler", 640, 300);
    ctx.font = "18px Trebuchet MS";
    ctx.fillStyle = "#ffd9a0";
    ctx.fillText("Best of 3 rounds · 60 seconds · first to 2 round wins", 640, 336);
    if (Math.floor(t / 30) % 2 === 0) {
      ctx.fillStyle = "#fff";
      ctx.font = "bold 26px Trebuchet MS";
      ctx.fillText("PRESS ENTER OR CLICK TO FIGHT", 640, 420);
    }
    ctx.font = "16px Trebuchet MS";
    ctx.fillStyle = "#d8b48a";
    ctx.fillText("P1: A/D move · W jump · S block · F punch · G kick · V sweep · H special", 640, 480);
    ctx.fillText("P2: ←/→ move · ↑ jump · ↓ block · , punch · . kick · M sweep · / special", 640, 508);
    ctx.fillText("Mouse: click your half to punch, right-click for special", 640, 536);
  }
  draw(e, t) {
    const { ctx } = this;
    ctx.save();
    if (e.shake > 0) ctx.translate((Math.random() - 0.5) * e.shake, (Math.random() - 0.5) * e.shake);
    this.drawBackground(t);
    for (const p of e.particles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 30));
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    for (const f of e.fighters) this.drawFighter(f, t);
    this.drawHUD(e);
    if (e.phase === "title") this.drawTitle(e, t);
    else this.drawBanner(e);
    if (e.phase === "matchEnd") {
      ctx.fillStyle = "#fff";
      ctx.font = "20px Trebuchet MS";
      ctx.textAlign = "center";
      ctx.fillText("Press Enter or click to play again", 640, 620);
    }
    ctx.restore();
  }
}
