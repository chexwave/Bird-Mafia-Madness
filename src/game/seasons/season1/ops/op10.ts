import type { OperationDef } from "../../types";

export const OP10: OperationDef = {
  id: 10,
  name: "The Farm",
  boss: "Argentavis magnificens",
  seed: "indigo",
  theme: "Farming question peak",
  biome: "chasm",
  signal: "Every seed you own starts singing.",
  bgFar: "/assets/biomes/op10/far.jpg",
  bgFallbackFar: "/sprites/bg/op1-far.jpg",
  cagePart: null,
  levelNames: [
    ["Harvest Flats", "They have been growing you"],
    ["Yield Dunes", "Power you earned. Power they planted."],
    ["Choir Bridges", "The crumbs sing in ten colors"],
    ["Reap Gorge", "The farm defends its crop"],
    ["Neon Tempest", "All palettes at once"],
    ["Silo of Selves", "Climb past the versions that stayed. The cage is empty. The keys are not here."],
    ["Flock Eternal", "They do not stay dead here"],
    ["Flood of Gifts", "Help so thick it drowns you"],
    ["Farm Gate", "The question has a building now"],
    ["Argentavis magnificens", "A glimmer past the plateau. The fossil is standing over the wrong keys."],
  ],
};
