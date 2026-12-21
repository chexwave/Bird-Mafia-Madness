import type { OperationDef } from "../../types";

export const OP02: OperationDef = {
  id: 2,
  name: "The Crumb Network",
  boss: "Smagol Magpie",
  seed: "cyan",
  theme: "Bird comms web",
  biome: "radio",
  signal: "Fragmented help that leads through denser patrols.",
  bgFar: "/sprites/biomes/op02/far.jpg",
  bgMid: "/sprites/biomes/op02/mid.jpg",
  bgFallbackFar: "/sprites/bg/op1-far.jpg",
  bgFallbackMid: "/sprites/bg/op1-mid.jpg",
  cagePart: "camshaft position sensor",
  levelNames: [
    ["Wire Nest", "Crumbs form a map of raven chatter"],
    ["Relay Dunes", "Every tower is a listening post"],
    ["Static Bridges", "The radio never quite agrees with itself"],
    ["Needle Gorge", "Helpful pings land you in spike fields"],
    ["Dust Channel", "Magpie traffic riding the storm"],
    ["Antenna Spire", "Climb the mast he pointed at, clear the cage, and take the camshaft position sensor back to the van."],
    ["Flock Switch", "They reroute the moment you arrive"],
    ["Flooded Lines", "Cables under water, crumbs on the surface"],
    ["Magpie Court", "Outer web of the consigliere"],
    ["Smagol Magpie", "He talks like Honey Bun. He isn't."],
  ],
};
