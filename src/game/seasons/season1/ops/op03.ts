import type { OperationDef } from "../../types";

export const OP03: OperationDef = {
  id: 3,
  name: "Sunglasses Protocol",
  boss: "Falcon Freezer",
  seed: "chartreuse",
  theme: "Sunglasses as control?",
  biome: "glare",
  signal: "Honey Bun thanks you again. The visor flickers when he does.",
  bgFar: "/sprites/biomes/op03/far.jpg",
  bgMid: "/sprites/biomes/op03/mid.jpg",
  bgFallbackFar: "/sprites/bg/op1-far.jpg",
  bgFallbackMid: "/sprites/bg/op1-mid.jpg",
  cagePart: "distributor cap",
  levelNames: [
    ["Glare Flats", "The shades were never just a gift"],
    ["Lens Dunes", "Reflections point the wrong way"],
    ["Mirror Rails", "Falcon patrols wear the same frames"],
    ["Prism Gorge", "Every useful drop has a twin trap"],
    ["Whiteout Run", "Too much light. Too much help."],
    ["Optics Climb", "He says the view will clear things up. The cage at the top is holding the distributor cap."],
    ["Beak Breakers", "Enforcer flock inbound"],
    ["Soak Protocol", "Water on the lenses. Static in the thanks."],
    ["Falcon Perch", "Outer ring of the protocol nest"],
    ["Falcon Freezer", "The sunglasses are a control interface."],
  ],
};
