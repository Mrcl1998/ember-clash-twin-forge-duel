// Ember Clash bootstrap: game loop, screenshot staging via ?shot=.
import { Engine } from "./engine.js";
import { Renderer } from "./render.js";
import { Input } from "./input.js";

const canvas = document.getElementById("game");
const engine = new Engine();
const renderer = new Renderer(canvas);
const input = new Input(canvas);

const params = new URLSearchParams(location.search);
const shot = params.get("shot");

// Stage a fixed scene for screenshots: real renders of the game's own code.
function stageShot(name) {
  if (name === "start") {
    engine.phase = "title";
    return;
  }
  engine.startMatch();
  if (name === "fight") {
    engine.phase = "fight";
    engine.banner = "";
    engine.subBanner = "";
    engine.fighters[0].health = 62;
    engine.fighters[1].health = 48;
    engine.fighters[0].meter = 100;
    engine.fighters[1].meter = 64;
    engine.fighters[0].x = 560;
    engine.fighters[1].x = 700;
    engine.fighters[0].state = "punch";
    engine.fighters[0].move = { name: "Punch", damage: 6, range: 78, startup: 4, active: 3, recovery: 10, push: 6, meter: 8, height: "mid" };
    engine.fighters[0].moveT = 5;
    engine.fighters[0].attackBox = { x: 640, w: 78, t: 5 };
    engine.fighters[1].state = "block";
    engine.burst(640, 500, "#ffe27a", 18, 7);
    engine.timeLeft = 42;
  } else if (name === "ko") {
    engine.phase = "roundEnd";
    engine.phaseT = 60;
    engine.fighters[1].health = 0;
    engine.fighters[1].state = "ko";
    engine.fighters[0].roundsWon = 1;
    engine.banner = "K.O.!";
    engine.subBanner = "KIRA takes round 1";
    engine.timeLeft = 31;
  } else if (name === "final") {
    engine.phase = "matchEnd";
    engine.phaseT = 60;
    engine.fighters[1].health = 0;
    engine.fighters[1].state = "ko";
    engine.fighters[0].roundsWon = 2;
    engine.fighters[1].roundsWon = 1;
    engine.round = 3;
    engine.banner = "KIRA WINS!";
    engine.subBanner = "The forge answers me!";
    engine.timeLeft = 12;
  }
}
if (shot) stageShot(shot);

let last = performance.now();
let t = 0;
function frame(now) {
  const dt = Math.min(3, (now - last) / 16.666);
  last = now;
  t += dt;
  if (!shot) {
    engine.update(input, dt);
    input.endFrame();
  }
  renderer.draw(engine, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
