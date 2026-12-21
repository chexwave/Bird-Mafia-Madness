/**
 * Campaign is assembled from Season 1 data:
 * Op 1 hand-built pack, Op 2/3 JSON rooms, Ops 4–10 generated with the 3-checkpoint rule.
 */
import { buildSeason1Campaign } from "./seasons";
import { buildGeneratedLevel, campaignChunkStats as genStats } from "./levelGen";

export const CAMPAIGN = buildSeason1Campaign(buildGeneratedLevel);

export function campaignChunkStats() {
  return {
    ...genStats(),
    levels: CAMPAIGN.length,
    sampleIds: CAMPAIGN.slice(0, 5).map((L) => ({
      id: L.id,
      key: L.key,
      w: L.width,
      plats: L.platforms.length,
      birds: L.birds.length,
      theme: L.theme,
    })),
  };
}
