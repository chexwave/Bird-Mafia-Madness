import type { OperationDef } from "../../types";

export const OP01: OperationDef = {
  id: 1,
  name: "The Honey Bun Extraction",
  boss: "Don Corvone",
  seed: "crimson",
  theme: "Fallout + first doubt",
  biome: "dunes",
  signal: "Grateful pastry voice + crumbs that spell messages.",
  bgFar: "/sprites/bg/op1-far.jpg",
  bgMid: "/sprites/bg/op1-mid.jpg",
  cagePart: null,
  levelNames: [
    ["Desert Briefing", "Honey Bun is already gone, and the crumbs spell a path across the dunes until the ground gives way."],
    ["Neon Caves", "The fall ends in a sealed cave, and the jump pad at the end is the only way back to the sky."],
    ["Sky Bridges", "The rails look like a clean signal, but the bridge you shoot will break and slide you into the spikes."],
    ["Spike Gorge", "The broken bridge drops you onto the needles, and a conveyor belt is already waiting to carry you up."],
    ["Belt Run", "The belts shove you forward through the storm, and the exit is a wall of giant broken seeds."],
    ["Vertical Ascent", "The tube climbs to a giant bird cage, and the door opens only after the flock is gone."],
    ["Vertical Descent", "The cage door dumps you onto a long wall, and two optional cages are worth shooting on the way to the lines."],
    ["Hardpan", "The power lines bounce under your feet, and a missed jump will shock you before the wall at the end."],
    ["Mafia Approach", "The plateau does not show an end, the seed is early, and the portal is Don Corvone arriving."],
    ["Don Corvone", "Don Corvone is here to stop the rescue, and Honey Bun is not leaving this canyon with you."],
  ],
};
