// Keyboard + mouse input for two players sharing one screen.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set();
    this.mousePunch = [false, false];
    this.mouseSpecial = [false, false];
    this.anyKey = false;
    window.addEventListener("keydown", (e) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      this.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      this.anyKey = true;
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    });
    canvas.addEventListener("mousedown", (e) => {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const side = x < 0.5 ? 0 : 1;
      if (e.button === 0) this.mousePunch[side] = true;
      if (e.button === 2) this.mouseSpecial[side] = true;
    });
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  down(...names) { return names.some((n) => this.keys.has(n)); }
  hit(...names) { return names.some((n) => this.pressed.has(n)); }
  consumeMousePunch(side) { const v = this.mousePunch[side]; this.mousePunch[side] = false; return v; }
  consumeMouseSpecial(side) { const v = this.mouseSpecial[side]; this.mouseSpecial[side] = false; return v; }
  endFrame() { this.pressed.clear(); }
}

// Per-player control maps. P1 left hand, P2 right hand + arrows.
export const CONTROLS = [
  { left: "a", right: "d", jump: "w", block: "s", punch: "f", kick: "g", sweep: "v", special: "h" },
  { left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", block: "ArrowDown", punch: ",", kick: ".", sweep: "m", special: "/" },
];
