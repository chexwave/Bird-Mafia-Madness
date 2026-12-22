import type { OperationDef } from "../../types";

export const OP05: OperationDef = {
  id: 5,
  name: "The Modded Payload",
  boss: "D. Parrot",
  seed: "amber",
  theme: "4.6 warning / dual use",
  biome: "geyser",
  signal: "Real tech drops that also arm the flock.",
  bgFar: "/assets/biomes/op05/far.jpg",
  bgFallbackFar: "/sprites/bg/op1-far.jpg",
  cagePart: "idle air control valve",
  levelNames: [
    ["Scrap Briefing", "A 4.6 payload warning, gift-wrapped"],
    ["Forge Dunes", "They are building with his help"],
    ["Cable Bridges", "Power lines that hum like him"],
    ["Shrapnel Gorge", "Useful ammo. Hostile trajectory."],
    ["Ash Storm", "The payload burned a path"],
    ["Silo Climb", "He left the door open, of course. The idle air control valve is in the cage at the top."],
    ["Drone Flock", "Modded birds. Familiar firmware."],
    ["Coolant Flood", "Stay high or cook"],
    ["Parrot Lab", "Outer hangar of the thief who talks like a king"],
    ["D. Parrot", "You want your Honey Bun? He left him in one place."],
  ],
};
