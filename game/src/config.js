// Ember Clash — fighter and move definitions. Original characters, original stage.
export const ARENA = { width: 1280, height: 720, floorY: 620, leftWall: 60, rightWall: 1220 };
export const MATCH = { roundTime: 60, roundsToWin: 2, maxHealth: 100 };

export const MOVES = {
  punch: { name: "Punch", damage: 6, range: 78, startup: 4, active: 3, recovery: 10, push: 6, meter: 8, height: "mid" },
  kick: { name: "Kick", damage: 9, range: 104, startup: 8, active: 4, recovery: 16, push: 11, meter: 12, height: "mid" },
  sweep: { name: "Sweep", damage: 7, range: 92, startup: 10, active: 4, recovery: 20, push: 8, meter: 10, height: "low" },
  special: { name: "Special", damage: 14, range: 300, startup: 14, active: 6, recovery: 24, push: 16, meter: -100, height: "mid", cooldown: 240 },
};

export const FIGHTERS = [
  {
    id: "kira",
    name: "KIRA",
    title: "the Ember Smith",
    color: "#ff7a2f",
    dark: "#b33d00",
    accent: "#ffd23f",
    speed: 4.6,
    jump: -13.5,
    weight: 1.0,
    specialName: "Ember Blast",
    specialColor: "#ff9a3d",
    taunt: "The forge answers me!",
    build: "slim",
  },
  {
    id: "bram",
    name: "BRAM",
    title: "the Storm Brawler",
    color: "#3fa7ff",
    dark: "#144a8a",
    accent: "#bfe6ff",
    speed: 3.9,
    jump: -12.5,
    weight: 1.25,
    specialName: "Storm Rush",
    specialColor: "#7cc4ff",
    taunt: "Thunder follows my fists.",
    build: "bulky",
  },
];

export const STAGE = {
  name: "THE TWIN FORGE — rooftop at dusk",
  skyTop: "#2b1055",
  skyMid: "#7a2d3f",
  skyLow: "#e2632f",
  glow: "#ffb347",
};
