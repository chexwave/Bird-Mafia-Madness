import { asset } from "./asset";
import { HERO_SHEET_SRC } from "./heroSprites";
import type { Beat } from "./narrative";
import { opOpen } from "./narrative";
import type { IntermissionDef } from "./seasons/types";
import { drawPartIcon, partGrip } from "./vanIntermissionParts";

const VAN_SRC = "/sprites/story/van-cutout.png?v=hood19";
/** Hinge sits on the cowl, where the windshield meets the painted hood. */
const HINGE: [number, number] = [550, 340];
/**
 * The van's own painted hood, traced from the 683×557 cutout.
 * Top edge follows the slope from the cowl to the nose.
 * The shut line stays above the orange side marker and the headlight.
 */
const HOOD_POLY: [number, number][] = [
  [550, 342],
  [572, 348],
  [596, 356],
  [618, 366],
  [638, 376],
  [654, 386],
  [666, 394],
  [658, 398],
  [636, 396],
  [612, 392],
  [588, 386],
  [566, 380],
  [552, 372],
  [546, 356],
];
/**
 * Opening left when that hood lifts. A little deeper than the painted panel
 * so the engine bay reads, while the headlight and orange marker stay on the body.
 */
const BAY_POLY: [number, number][] = [
  [548, 344],
  [586, 352],
  [622, 364],
  [650, 378],
  [666, 392],
  [658, 404],
  [624, 402],
  [588, 394],
  [560, 384],
  [546, 366],
];
const HOOD_OPEN_RAD = -0.92;

/** Beak and talon points in the 256px sprite. Sprites face left. */
const CARRY_ANCHOR: Record<string, { beak: [number, number]; talon: [number, number] }> = {
  crow: { beak: [80, 67], talon: [108, 220] },
  magpie: { beak: [52, 88], talon: [142, 192] },
  kestrel: { beak: [26, 92], talon: [124, 166] },
  vulture_mortar: { beak: [48, 102], talon: [128, 214] },
  pigeon: { beak: [80, 81], talon: [148, 214] },
  owl_tech: { beak: [61, 64], talon: [126, 222] },
  pelican: { beak: [49, 94], talon: [150, 222] },
  hawk: { beak: [26, 120], talon: [112, 190] },
};

function spriteFrac(px: number, py: number): [number, number] {
  return [(px - 128) / 256, (py - 128) / 256];
}

let vanScratch: HTMLCanvasElement | null = null;
let bayScratch: HTMLCanvasElement | null = null;
let hoodScratch: HTMLCanvasElement | null = null;
let maskScratch: HTMLCanvasElement | null = null;

function scratchCtx(which: "van" | "bay" | "hood" | "mask", w: number, h: number): CanvasRenderingContext2D {
  const slot =
    which === "van" ? vanScratch : which === "bay" ? bayScratch : which === "hood" ? hoodScratch : maskScratch;
  const canvas = slot ?? document.createElement("canvas");
  if (which === "van") vanScratch = canvas;
  else if (which === "bay") bayScratch = canvas;
  else if (which === "hood") hoodScratch = canvas;
  else maskScratch = canvas;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Van scratch canvas unavailable");
  // Width assignment is the reliable way to drop a leaked clip region.
  if (canvas.width === w && canvas.height === h) {
    canvas.width = w;
  }
  return canvas.getContext("2d") ?? ctx;
}

export const T_BIRDS = 1.2;
export const T_OPEN0 = 3.0;
export const T_OPEN1 = 3.7;
export const T_PART0 = 3.8;
export const T_PART1 = 4.3;
export const T_LEAVE = 4.5;
export const T_GONE = 6.3;
export const T_SHIELD = 6.4;
export const T_HERO = 6.7;
export const T_STOP = 8.7;
export const T_SURP = 8.9;
export const T_DIAL = 10.2;
export const LINE_SPAN = 1.7;

export type IntermissionAssets = {
  van: HTMLImageElement;
  bg: HTMLImageElement;
  grokRun: HTMLImageElement;
  gobRun: HTMLImageElement;
  grokIdle: HTMLImageElement;
  gobIdle: HTMLImageElement;
  lead: HTMLImageElement;
  escorts: HTMLImageElement;
  crowFlight?: Record<string, HTMLImageElement>;
};

/** PREVIEW ONLY (Op 1 crow flight). 512px cells, all facing left, eye aligned at (150, 250). */
const CROW_FLIGHT_FRAMES = ["fly_up", "fly_mid", "fly_mid_b", "fly_down", "brake_land", "perch_grab"];
const CROW_CELL = 704;
const CROW_EYE: [number, number] = [150, 250];
/** Body-centre anchor per frame, cell px. Keeps the torso steady while the wings sweep. */
const CROW_BODY: Record<string, [number, number]> = {
  fly_up: [291, 420],
  fly_mid: [345, 365],
  fly_mid_b: [345, 365],
  fly_down: [287, 330],
  brake_land: [345, 349],
  perch_grab: [296, 360],
};
/** Lowest foot pixel and its x, cell px, for the perched pose. */
const CROW_PERCH_FOOT: Record<string, [number, number]> = {
  // x is under the body, not the rear toe, so mirroring to face right keeps the bird on its perch.
  brake_land: [330, 495],
  perch_grab: [300, 492],
};
const CROW_FLAP = ["fly_up", "fly_mid", "fly_down", "fly_mid_b"];
const CROW_FLAP_FPS = 8;

/**
 * PREVIEW ONLY: slower Op 1 theft timeline (seconds).
 * fly in/over -> land on roof -> hop to hood -> pull hood open -> take sensor -> fly away,
 * with Grok-9 and Goblin returning the moment the birds fly away.
 */
const OP1 = {
  birds: 0.8,
  over0: 3.4,
  over1: 5.0,
  land: 6.4,
  hop0: 7.4,
  hop1: 8.2,
  open0: 8.5,
  open1: 9.9,
  reach0: 10.5,
  grab: 11.3,
  lift: 12.5,
  leave: 13.2,
  gone: 15.8,
  stop: 15.8,
  surp: 16.1,
  dial: 17.4,
};
const isOp1Theft = (scene: IntermissionDef) => scene.afterOp === 1 && scene.kind === "theft";
/** Cell px -> screen px. Tuned so the flying crow reads about the same size as the old standing crow. */
const crowScale = (L: Layout) => (L.portrait ? 0.25 : 0.3);
void CROW_CELL; void CROW_EYE;


export type Layout = {
  W: number;
  H: number;
  portrait: boolean;
  vanW: number;
  vanX: number;
  ground: number;
  heroH: number;
  barH: number;
  fs: number;
};

type Loaded = HTMLImageElement;

function loadImage(src: string): Promise<Loaded> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

async function loadFirst(paths: string[]): Promise<Loaded> {
  let last: unknown;
  for (const path of paths) {
    try {
      return await loadImage(asset(path));
    } catch (err) {
      last = err;
    }
  }
  throw last instanceof Error ? last : new Error("asset load failed");
}

export async function loadIntermissionAssets(scene: IntermissionDef): Promise<IntermissionAssets> {
  const bgPaths = [scene.bgFar, scene.bgFallbackFar].filter(Boolean) as string[];
  const [van, bg, grokRun, gobRun, grokIdle, gobIdle, lead, escorts] = await Promise.all([
    loadImage(asset(VAN_SRC)),
    loadFirst(bgPaths),
    loadImage(asset(HERO_SHEET_SRC.grok.run)),
    loadImage(asset(HERO_SHEET_SRC.goblin.run)),
    loadImage(asset(HERO_SHEET_SRC.grok.idle)),
    loadImage(asset(HERO_SHEET_SRC.goblin.idle)),
    loadImage(asset(`/sprites/enemies/${scene.lead.sprite}.png`)),
    loadImage(asset(`/sprites/enemies/${scene.escorts.sprite}.png`)),
  ]);
  let crowFlight: Record<string, HTMLImageElement> | undefined;
  if (scene.afterOp === 1 && scene.kind === "theft") {
    const imgs = await Promise.all(CROW_FLIGHT_FRAMES.map((f) => loadImage(asset(`/sprites/enemies/smagol_flight/${f}.png`))));
    crowFlight = {};
    CROW_FLIGHT_FRAMES.forEach((f, i) => (crowFlight![f] = imgs[i]!));
  }
  return { van, bg, grokRun, gobRun, grokIdle, gobIdle, lead, escorts, crowFlight };
}

export function layoutFor(cssW: number, cssH: number, shieldScene = false): Layout {
  const portrait = cssH > cssW * 1.05;
  if (portrait) {
    // Theft scenes use a larger van so the open hood and engine bay stay readable.
    // Shield scenes shrink and shift the van so the dome, rear bumper gap, and both heroes fit.
    if (shieldScene) {
      const heroRoom = 122;
      const right = 10;
      const rearPadF = 0.24;
      const nosePadF = 0.08;
      const maxDome = Math.max(160, cssW - heroRoom - right);
      const vanW = Math.min(cssW * 0.5, 198, maxDome / (1 + rearPadF + nosePadF));
      const vanX = heroRoom + vanW * rearPadF;
      return {
        W: cssW,
        H: cssH,
        portrait: true,
        vanW,
        vanX,
        ground: cssH * 0.82,
        heroH: Math.min(112, cssH * 0.132),
        barH: 58,
        fs: 18,
      };
    }
    const vanW = Math.min(cssW * 0.74, 292);
    const vanX = Math.max(84, cssW - vanW - 8);
    return {
      W: cssW,
      H: cssH,
      portrait: true,
      vanW,
      vanX,
      ground: cssH * 0.82,
      heroH: Math.min(112, cssH * 0.132),
      barH: 58,
      fs: 18,
    };
  }
  // Short landscape (Pixel 9 Pro XL sideways) has to keep the roof cannon
  // below the dialogue band, so the van scales down with the viewport height.
  const short = cssH < 560;
  // Keep the roof cannon, and the Op 8/9 dome above it, below the dialogue band.
  const vanW = short ? Math.min(cssW * 0.34, cssH * 0.56, 292) : Math.min(cssW * 0.4, 440);
  return {
    W: cssW,
    H: cssH,
    portrait: false,
    vanW,
    vanX: Math.max(short ? 118 : 168, cssW * 0.5 - vanW * 0.34),
    ground: cssH * (short ? 0.92 : 0.86),
    heroH: short ? Math.min(118, cssH * 0.26) : Math.min(176, cssH * 0.32),
    barH: short ? 40 : 46,
    fs: short ? 16 : 18,
  };
}

export function dialogueLines(scene: IntermissionDef): Beat[] {
  return opOpen(scene.afterOp + 1);
}

export function sceneDuration(scene: IntermissionDef): number {
  if (isOp1Theft(scene)) return OP1.dial + dialogueLines(scene).length * LINE_SPAN + 0.6;
  const extra = scene.raiseShieldAtEnd ? 1.1 : 0;
  return T_DIAL + extra + dialogueLines(scene).length * LINE_SPAN + 0.6;
}

export function dialogueStart(scene: IntermissionDef): number {
  if (isOp1Theft(scene)) return OP1.dial;
  return T_DIAL + (scene.raiseShieldAtEnd ? 1.1 : 0);
}

function ease(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, L: Layout) {
  const s = Math.max(L.W / img.width, L.H / img.height);
  const dw = img.width * s;
  const dh = img.height * s;
  ctx.drawImage(img, (L.W - dw) / 2, (L.H - dh) / 2, dw, dh);
  const gy = L.ground;
  const g = ctx.createLinearGradient(0, gy, 0, L.H);
  g.addColorStop(0, "rgba(120, 62, 48, 0.92)");
  g.addColorStop(1, "rgba(60, 30, 34, 0.96)");
  ctx.fillStyle = g;
  ctx.fillRect(0, gy, L.W, L.H - gy);
  ctx.strokeStyle = "rgba(255, 120, 200, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, gy);
  ctx.lineTo(L.W, gy);
  ctx.stroke();
  const vg = ctx.createRadialGradient(L.W / 2, L.H / 2, L.W * 0.2, L.W / 2, L.H / 2, L.W * 0.72);
  vg.addColorStop(0, "rgba(10,0,20,0)");
  vg.addColorStop(1, "rgba(10,0,20,0.38)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, L.W, L.H);
}

function pathPoly(ctx: CanvasRenderingContext2D, poly: [number, number][], ox: number, oy: number, s: number) {
  ctx.beginPath();
  poly.forEach(([x, y], i) => {
    const px = ox + x * s;
    const py = oy + y * s;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
}

function drawEngineBay(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  s: number,
  openK: number,
  missing: boolean,
) {
  if (openK <= 0.02) return;
  ctx.save();
  pathPoly(ctx, BAY_POLY, ox, oy, s);
  ctx.clip();
  ctx.globalAlpha = Math.min(1, openK * 1.6);

  const bay = ctx.createLinearGradient(ox + 548 * s, oy + 346 * s, ox + 662 * s, oy + 402 * s);
  bay.addColorStop(0, "#4a3a32");
  bay.addColorStop(0.45, "#241c1c");
  bay.addColorStop(1, "#100e12");
  ctx.fillStyle = bay;
  ctx.fillRect(ox + 540 * s, oy + 338 * s, 136 * s, 72 * s);

  const px = (x: number) => ox + x * s;
  const py = (y: number) => oy + y * s;
  const ink = Math.max(1.8, 2.6 * s);

  // Firewall under the windshield.
  ctx.fillStyle = "#c4a48c";
  ctx.fillRect(px(550), py(348), 18 * s, 34 * s);
  ctx.strokeStyle = "#1a1014";
  ctx.lineWidth = ink;
  ctx.strokeRect(px(550), py(348), 18 * s, 34 * s);
  ctx.strokeStyle = "#6a5044";
  ctx.lineWidth = Math.max(1.2, 1.6 * s);
  ctx.beginPath();
  ctx.moveTo(px(554), py(358));
  ctx.lineTo(px(564), py(358));
  ctx.moveTo(px(554), py(368));
  ctx.lineTo(px(564), py(368));
  ctx.stroke();

  // Olive inner fender along the shut line, matching the van body.
  ctx.fillStyle = "#5a7058";
  ctx.beginPath();
  ctx.moveTo(px(550), py(378));
  ctx.lineTo(px(658), py(398));
  ctx.lineTo(px(656), py(406));
  ctx.lineTo(px(550), py(386));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1a1014";
  ctx.lineWidth = ink;
  ctx.stroke();

  // Radiator against the nose, with bright fins so the bay reads at phone size.
  ctx.fillStyle = "#f4f8fc";
  ctx.fillRect(px(628), py(368), 30 * s, 28 * s);
  ctx.strokeStyle = "#1a1014";
  ctx.lineWidth = ink;
  ctx.strokeRect(px(628), py(368), 30 * s, 28 * s);
  ctx.fillStyle = "#8aa0b4";
  ctx.fillRect(px(632), py(372), 22 * s, 20 * s);
  ctx.strokeStyle = "#243040";
  ctx.lineWidth = Math.max(1.2, 1.6 * s);
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(px(634 + i * 3.4), py(373));
    ctx.lineTo(px(634 + i * 3.4), py(391));
    ctx.stroke();
  }

  // Battery by the cowl, with yellow and red terminals.
  ctx.fillStyle = "#1c2838";
  ctx.fillRect(px(570), py(356), 26 * s, 18 * s);
  ctx.strokeStyle = "#1a1014";
  ctx.lineWidth = ink;
  ctx.strokeRect(px(570), py(356), 26 * s, 18 * s);
  ctx.fillStyle = "#f0c14a";
  ctx.fillRect(px(574), py(351), 6 * s, 6 * s);
  ctx.fillStyle = "#e0563c";
  ctx.fillRect(px(586), py(351), 6 * s, 6 * s);

  // Engine block and pale valve cover.
  ctx.fillStyle = "#b7c4d2";
  ctx.fillRect(px(594), py(368), 32 * s, 20 * s);
  ctx.strokeStyle = "#1a1014";
  ctx.lineWidth = ink;
  ctx.strokeRect(px(594), py(368), 32 * s, 20 * s);
  ctx.fillStyle = "#f7fbff";
  ctx.fillRect(px(598), py(356), 26 * s, 13 * s);
  ctx.strokeRect(px(598), py(356), 26 * s, 13 * s);
  ctx.fillStyle = "#c5d0da";
  ctx.fillRect(px(602), py(360), 7 * s, 3.4 * s);
  ctx.fillRect(px(613), py(360), 7 * s, 3.4 * s);

  // Air box and alternator.
  ctx.fillStyle = "#2a323c";
  ctx.fillRect(px(596), py(374), 14 * s, 11 * s);
  ctx.strokeRect(px(596), py(374), 14 * s, 11 * s);
  ctx.fillStyle = "#e4edf4";
  ctx.fillRect(px(614), py(374), 12 * s, 11 * s);
  ctx.strokeRect(px(614), py(374), 12 * s, 11 * s);

  // Rubber hoses.
  ctx.strokeStyle = "#161214";
  ctx.lineWidth = Math.max(3, 5 * s);
  ctx.beginPath();
  ctx.moveTo(px(576), py(372));
  ctx.quadraticCurveTo(px(586), py(388), px(598), py(384));
  ctx.stroke();
  ctx.strokeStyle = "#5a6878";
  ctx.lineWidth = Math.max(2.2, 3.2 * s);
  ctx.beginPath();
  ctx.moveTo(px(590), py(352));
  ctx.quadraticCurveTo(px(614), py(348), px(632), py(368));
  ctx.stroke();

  if (missing) {
    ctx.fillStyle = "#120e10";
    ctx.fillRect(px(604), py(360), 16 * s, 8 * s);
    ctx.strokeStyle = "#f0d090";
    ctx.lineWidth = Math.max(1.6, 2 * s);
    ctx.strokeRect(px(604), py(360), 16 * s, 8 * s);
    ctx.beginPath();
    ctx.moveTo(px(620), py(364));
    ctx.lineTo(px(630), py(372));
    ctx.stroke();
  }
  ctx.restore();
}

/** Lift the van's own painted hood on the cowl hinge, with a metal underside and prop rod. */
function drawRaisedHood(ctx: CanvasRenderingContext2D, hood: HTMLCanvasElement, openK: number) {
  if (openK <= 0.02) return;
  const ang = HOOD_OPEN_RAD * openK;

  // Prop sits behind the raised panel so it holds the hood without covering the bay.
  if (openK > 0.35) {
    const holdX = 618;
    const holdY = 378;
    const tipX = HINGE[0] + (holdX - HINGE[0]) * Math.cos(ang) - (holdY - HINGE[1]) * Math.sin(ang);
    const tipY = HINGE[1] + (holdX - HINGE[0]) * Math.sin(ang) + (holdY - HINGE[1]) * Math.cos(ang);
    ctx.lineCap = "round";
    ctx.strokeStyle = `rgba(16, 14, 12, ${0.98 * openK})`;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(612, 400);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.strokeStyle = `rgba(176, 184, 192, ${0.98 * openK})`;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(612, 400);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.fillStyle = `rgba(28, 26, 24, ${openK})`;
    ctx.beginPath();
    ctx.arc(612, 400, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tipX, tipY, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(HINGE[0], HINGE[1]);
  ctx.rotate(ang);
  ctx.translate(-HINGE[0], -HINGE[1]);

  // Sheet-metal thickness under the van's own hood paint, so the panel is not a flat flap.
  ctx.save();
  ctx.translate(1.6, 8);
  pathPoly(ctx, HOOD_POLY, 0, 0, 1);
  ctx.fillStyle = `rgba(42, 48, 54, ${0.98 * openK})`;
  ctx.fill();
  ctx.strokeStyle = `rgba(12, 14, 16, ${0.96 * openK})`;
  ctx.lineWidth = 3.6;
  ctx.stroke();
  ctx.restore();

  ctx.globalAlpha = openK;
  ctx.drawImage(hood, 0, 0);
  ctx.globalAlpha = 1;
  pathPoly(ctx, HOOD_POLY, 0, 0, 1);
  ctx.strokeStyle = `rgba(18, 16, 14, ${0.94 * openK})`;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  // Olive shut-line lip, matching the van body along the nose edge.
  ctx.strokeStyle = `rgba(90, 112, 88, ${0.92 * openK})`;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(554, 374);
  ctx.lineTo(656, 396);
  ctx.stroke();
  ctx.restore();
}

function drawVan(
  ctx: CanvasRenderingContext2D,
  van: HTMLImageElement,
  L: Layout,
  openK: number,
  missingPart: boolean,
) {
  const s = L.vanW / van.width;
  const vanH = van.height * s;
  const vx = L.vanX;
  const vy = L.ground + 6 - vanH;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.38)";
  ctx.beginPath();
  ctx.ellipse(vx + L.vanW * 0.5, L.ground + 8, L.vanW * 0.46, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const scratch = scratchCtx("van", van.width, van.height);
  scratch.setTransform(1, 0, 0, 1, 0, 0);
  scratch.globalCompositeOperation = "source-over";
  scratch.clearRect(0, 0, van.width, van.height);
  scratch.drawImage(van, 0, 0);
  if (openK > 0.02) {
    // Lift the painted hood, and open a slightly deeper well so the engine bay reads.
    const hoodMask = scratchCtx("mask", van.width, van.height);
    hoodMask.setTransform(1, 0, 0, 1, 0, 0);
    hoodMask.globalCompositeOperation = "source-over";
    hoodMask.clearRect(0, 0, van.width, van.height);
    hoodMask.fillStyle = "#fff";
    hoodMask.lineJoin = "round";
    pathPoly(hoodMask, HOOD_POLY, 0, 0, 1);
    hoodMask.fill();

    const hood = scratchCtx("hood", van.width, van.height);
    hood.setTransform(1, 0, 0, 1, 0, 0);
    hood.globalCompositeOperation = "source-over";
    hood.clearRect(0, 0, van.width, van.height);
    hood.drawImage(van, 0, 0);
    hood.globalCompositeOperation = "destination-in";
    hood.drawImage(hoodMask.canvas, 0, 0);
    hood.globalCompositeOperation = "source-over";

    // Hood paint is saved. Reuse the mask canvas for the engine-bay well.
    hoodMask.globalCompositeOperation = "source-over";
    hoodMask.clearRect(0, 0, van.width, van.height);
    hoodMask.fillStyle = "#fff";
    pathPoly(hoodMask, BAY_POLY, 0, 0, 1);
    hoodMask.fill();
    hoodMask.globalCompositeOperation = "destination-out";
    hoodMask.beginPath();
    hoodMask.ellipse(556, 392, 11, 7, 0, 0, Math.PI * 2);
    hoodMask.fill();
    hoodMask.beginPath();
    hoodMask.ellipse(658, 414, 16, 12, 0, 0, Math.PI * 2);
    hoodMask.fill();
    hoodMask.globalCompositeOperation = "source-over";

    scratch.globalCompositeOperation = "destination-out";
    scratch.drawImage(hoodMask.canvas, 0, 0);
    scratch.globalCompositeOperation = "source-over";

    const bay = scratchCtx("bay", van.width, van.height);
    bay.setTransform(1, 0, 0, 1, 0, 0);
    bay.globalCompositeOperation = "source-over";
    bay.clearRect(0, 0, van.width, van.height);
    drawEngineBay(bay, 0, 0, 1, openK, missingPart);
    bay.globalCompositeOperation = "destination-in";
    bay.drawImage(hoodMask.canvas, 0, 0);
    bay.globalCompositeOperation = "source-over";
    scratch.drawImage(bay.canvas, 0, 0);
    drawRaisedHood(scratch, hood.canvas, openK);
  }
  ctx.drawImage(scratch.canvas, vx, vy, L.vanW, vanH);

  const hoodC = { x: vx + 604 * s, y: vy + 372 * s };
  const nose = { x: vx + 668 * s, y: vy + 400 * s };
  return { vx, vy, vanH, s, hoodC, nose, vanW: L.vanW };
}

function drawSheetFrame(
  ctx: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  frame: number,
  frames: number,
  x: number,
  y: number,
  h: number,
  faceRight: boolean,
  sheetFacesRight: boolean,
) {
  const fw = sheet.width / frames;
  const fh = sheet.height;
  const dw = (fw / fh) * h;
  const flip = sheetFacesRight ? !faceRight : faceRight;
  ctx.save();
  if (flip) {
    ctx.translate(x + dw, y);
    ctx.scale(-1, 1);
    ctx.drawImage(sheet, frame * fw, 0, fw, fh, 0, 0, dw, h);
  } else {
    ctx.drawImage(sheet, frame * fw, 0, fw, fh, x, y, dw, h);
  }
  ctx.restore();
  return dw;
}

function drawBirdSprite(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  flock: boolean,
  frame: number,
  x: number,
  y: number,
  size: number,
  faceRight: boolean,
) {
  const sw = flock ? 128 : img.width;
  const sh = flock ? 128 : img.height;
  const sx = flock ? (frame % 2) * 128 : 0;
  const scale = size / Math.max(sw, sh);
  const dw = sw * scale;
  const dh = sh * scale;
  ctx.save();
  ctx.translate(x, y);
  if (faceRight) ctx.scale(-1, 1);
  ctx.drawImage(img, sx, 0, sw, sh, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

function drawShield(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  t: number,
  flash: number,
  ground: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 9999, ground + 10);
  ctx.clip();
  const a = 0.34 + 0.08 * Math.sin(t * 6);
  const g = ctx.createRadialGradient(cx, cy - ry * 0.15, rx * 0.12, cx, cy, Math.max(rx, ry));
  g.addColorStop(0, `rgba(0, 240, 255, ${a * 0.28})`);
  g.addColorStop(0.62, `rgba(40, 220, 255, ${a * 0.42})`);
  g.addColorStop(1, `rgba(255, 70, 210, ${0.16 + flash * 0.2})`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(255, 80, 220, ${0.55 + flash * 0.3})`;
  ctx.lineWidth = 7 + flash * 6;
  ctx.stroke();
  ctx.strokeStyle = `rgba(150, 255, 255, ${0.95})`;
  ctx.lineWidth = 3.5 + flash * 5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.92, ry * 0.92, 0, Math.PI * 1.1, Math.PI * 1.45);
  ctx.stroke();
  ctx.strokeStyle = "rgba(180, 255, 255, 0.38)";
  ctx.lineWidth = 1.2;
  for (let k = -5; k <= 5; k++) {
    const xx = cx + (k * rx) / 5;
    const h = ry * Math.sqrt(Math.max(0, 1 - (k / 5) ** 2));
    ctx.beginPath();
    ctx.moveTo(xx, cy - h);
    ctx.lineTo(xx, Math.min(ground + 2, cy + h));
    ctx.stroke();
  }
  for (let row = 1; row <= 4; row++) {
    const yy = cy - ry + (ry * row) / 4.2;
    if (yy > ground) continue;
    const span = rx * Math.sqrt(Math.max(0, 1 - ((yy - cy) / ry) ** 2));
    ctx.beginPath();
    ctx.moveTo(cx - span, yy);
    ctx.lineTo(cx + span, yy);
    ctx.stroke();
  }
  if (flash > 0) {
    ctx.strokeStyle = `rgba(255,255,255,${flash})`;
    ctx.lineWidth = 6 + 10 * flash;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const word of words) {
    const next = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(next).width <= maxW) cur = next;
    else {
      if (cur) lines.push(cur);
      cur = word;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function outlineText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fill: string,
  align: CanvasTextAlign = "left",
) {
  ctx.textAlign = align;
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(20, 4, 30, 0.9)";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

export function renderIntermission(
  ctx: CanvasRenderingContext2D,
  scene: IntermissionDef,
  assets: IntermissionAssets,
  L: Layout,
  t: number,
) {
  const theft = scene.kind === "theft";
  const dialAt = dialogueStart(scene);
  const op1 = isOp1Theft(scene);
  const heroAt = op1 ? OP1.leave : T_HERO + (scene.raiseShieldAtEnd ? 1.1 : 0);
  const stopAt = op1 ? OP1.stop : T_STOP + (scene.raiseShieldAtEnd ? 1.1 : 0);
  const surpAt = op1 ? OP1.surp : T_SURP + (scene.raiseShieldAtEnd ? 1.1 : 0);
  const birdsAt = op1 ? OP1.birds : T_BIRDS;
  const leaveAt = op1 ? OP1.leave : T_LEAVE;
  const goneAt = op1 ? OP1.gone : T_GONE;
  const partGoneAt = op1 ? OP1.grab : T_PART1;

  drawCover(ctx, assets.bg, L);

  let openK = 0;
  if (theft && op1) {
    if (t < OP1.open0) openK = 0;
    else if (t < OP1.open1) openK = ease((t - OP1.open0) / (OP1.open1 - OP1.open0));
    else openK = 1;
  } else if (theft) {
    if (t < T_OPEN0) openK = 0;
    else if (t < T_OPEN1) openK = ease((t - T_OPEN0) / (T_OPEN1 - T_OPEN0));
    else openK = 1;
  }
  const van = drawVan(ctx, assets.van, L, openK, theft && t >= partGoneAt);

  const shieldK = scene.shieldAlreadyUp
    ? 1
    : scene.raiseShieldAtEnd
      ? t < T_SHIELD
        ? 0
        : ease((t - T_SHIELD) / 1.0)
      : 0;
  // The roof cannon sits left of center and reaches the top of the cutout, so the
  // dome has to stay tall at that offset instead of only clearing the van roof.
  const lines = dialogueLines(scene);
  const dialogueUp = t >= dialAt && lines.length > 0;
  const ceiling = L.barH + (dialogueUp ? (L.portrait ? 168 : 108) : 0) + 8;
  const sry = Math.min(van.vanH * 1.34, Math.max(72, L.ground + 2 - ceiling));
  // Portrait needs a visible gap past the rear bumper. Landscape keeps the nose inside the rim.
  const rearPad = van.vanW * (L.portrait ? 0.24 : 0.06);
  const nosePad = van.vanW * (L.portrait ? 0.1 : 0.1);
  const shieldLeft = van.vx - rearPad;
  const shieldRight = van.vx + van.vanW + nosePad;
  const scx = (shieldLeft + shieldRight) / 2;
  const srxWide = (shieldRight - shieldLeft) / 2;
  const flash = !theft && t > 3.35 && t < 4.15 ? 1 - (t - 3.35) / 0.8 : 0;

  if (shieldK > 0 && scene.shieldAlreadyUp) {
    drawShield(ctx, scx, L.ground + 2, srxWide, sry * shieldK, t, flash, L.ground);
  }

  const birds: { x: number; y: number; faceRight: boolean; lead?: boolean; frame: number }[] = [];
  let carry: { x: number; y: number } | null = null;

  if (theft) {
    for (let i = 0; i < scene.escorts.count; i++) {
      const tt = t - birdsAt - i * (op1 ? 0.3 : 0.15);
      if (tt < 0) continue;
      const size = (L.portrait ? 52 : 58) * scene.escorts.scale;
      const ybase = (L.portrait ? L.H * 0.28 : 110) + (i % 2) * 42 + Math.floor(i / 2) * 16;
      const hx = L.portrait ? van.hoodC.x - 150 + i * 52 : van.hoodC.x + 90 + i * 42;
      let x: number;
      let y: number;
      let faceRight = false;
      if (tt < (op1 ? 2.6 : 1.6)) {
        const k = ease(tt / (op1 ? 2.6 : 1.6));
        x = lerp(L.W + 80, hx, k);
        y = lerp(ybase - 50, ybase, k) + Math.sin(t * 5 + i) * 8;
      } else if (t < leaveAt) {
        x = hx + Math.sin(t * 2 + i) * 10;
        y = ybase + Math.sin(t * 5 + i) * 8;
      } else {
        const k = ease((t - leaveAt) / (goneAt - leaveAt));
        x = lerp(hx, L.W + 80, k);
        y = ybase - k * 120 + Math.sin(t * 5 + i) * 8;
        faceRight = true;
      }
      if (x < L.W + 100 && x > -80 && t < goneAt + 0.3) {
        birds.push({ x, y, faceRight, frame: Math.floor(t * 9 + i * 2) });
      }
    }

    const tt = t - birdsAt;
    const faceRight = t >= leaveAt;
    if (tt >= 0) {
      let x: number;
      let y: number;
      if (tt < 1.6) {
        const k = ease(tt / 1.6);
        x = lerp(L.W + 120, van.hoodC.x + 130, k);
        y = lerp(L.portrait ? 200 : 70, van.hoodC.y - 140, k);
      } else if (t < T_OPEN0) {
        const k = ease((t - 2.8) / (T_OPEN0 - 2.8));
        x = lerp(van.hoodC.x + 130, van.hoodC.x + 62, k);
        y = lerp(van.hoodC.y - 140, van.hoodC.y - 86, k) + Math.sin(t * 6) * 4;
      } else if (t < T_LEAVE) {
        const k = (t - T_OPEN0) / (T_LEAVE - T_OPEN0);
        x = van.hoodC.x + 62 - 22 * k;
        y = van.hoodC.y - 86 + Math.sin(t * 7) * 5;
      } else {
        const k = ease((t - T_LEAVE) / (T_GONE - T_LEAVE));
        x = lerp(van.hoodC.x + 40, L.W + 90, k);
        y = van.hoodC.y - 86 - k * 150 + Math.sin(t * 6) * 6;
      }
      if (t < goneAt - 0.15) x = Math.min(x, L.W - (L.portrait ? 78 : 96));
      if (t >= T_PART1) carry = { x, y };
      if (assets.crowFlight) {
        const pose = crowPoseAt(L, van, t);
        carry = pose && pose.carry ? { x: pose.x, y: pose.y } : null;
      } else if (x < L.W + 150 && x > -100 && t < goneAt + 0.3) {
        birds.push({ x, y, faceRight, lead: true, frame: 0 });
      }
    }

    const open0 = op1 ? OP1.open0 : T_OPEN0;
    const open1 = op1 ? OP1.open1 : T_OPEN1;
    if (open0 < t && t < open1 + 0.4) {
      const k = Math.sin(((t - open0) / (open1 + 0.4 - open0)) * Math.PI);
      ctx.save();
      ctx.globalAlpha = 0.7 * k;
      ctx.fillStyle = "#ffc85a";
      ctx.beginPath();
      ctx.arc(van.hoodC.x + 18, van.hoodC.y + 8, 7 * k + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (T_PART0 <= t && t < T_PART1 && !(assets.crowFlight && theft)) {
      const k = ease((t - T_PART0) / (T_PART1 - T_PART0));
      drawPartIcon(
        ctx,
        scene.partId,
        van.hoodC.x + 8,
        lerp(van.hoodC.y - 8, van.hoodC.y - 70, k),
        L.portrait ? 2.15 : 2.55,
      );
    }
  } else {
    for (let i = 0; i < scene.escorts.count; i++) {
      const tt = t - T_BIRDS - i * 0.18;
      if (tt < 0) continue;
      const ybase = (L.portrait ? L.H * 0.3 : 120) + i * 36;
      let x: number;
      let y: number;
      let faceRight = false;
      const hoverX = Math.min(L.W - (L.portrait ? 36 : 42), scx + srxWide + 28 + i * 18);
      const hoverY = L.ground - sry * 0.55 - i * 18;
      if (tt < 1.6) {
        const k = ease(tt / 1.6);
        x = lerp(L.W + 80, hoverX, k);
        y = lerp(hoverY - 40, hoverY, k);
      } else if (t < 4.6) {
        x = hoverX + Math.sin(t * 3 + i) * 12;
        y = hoverY + Math.sin(t * 5 + i) * 8;
        if (x < scx + srxWide + 16) x = scx + srxWide + 22;
      } else {
        const k = (t - 4.6) / 1.8;
        x = hoverX + k * L.W * 0.8;
        y = hoverY - k * 180;
        faceRight = true;
      }
      if (t < 6.6) birds.push({ x, y, faceRight, frame: Math.floor(t * 9 + i * 2) });
    }
    const tt = t - T_BIRDS;
    const hitX = Math.min(L.W - (L.portrait ? 62 : 78), scx + srxWide + (L.portrait ? 10 : 28));
    const hitY = L.ground - sry * 0.42;
    if (tt >= 0 && t < 6.8) {
      let x: number;
      let y: number;
      let faceRight = false;
      if (tt < 1.6) {
        const k = ease(tt / 1.6);
        x = lerp(L.W + 120, hitX + 78, k);
        y = lerp(L.portrait ? 190 : 80, hitY - 16, k);
      } else if (t < 3.55) {
        const k = ease((t - 3.0) / 0.55);
        x = lerp(hitX + 78, hitX, Math.max(0, k));
        y = lerp(hitY - 16, hitY, Math.max(0, k));
      } else if (t < 4.8) {
        const k = (t - 3.55) / 1.25;
        x = Math.min(L.W - (L.portrait ? 62 : 70), hitX + k * (L.portrait ? 28 : 120));
        y = hitY - Math.sin(k * Math.PI) * 110 - k * 16;
        faceRight = true;
      } else {
        const k = (t - 4.8) / 1.6;
        x = hitX + (L.portrait ? 90 : 150) + k * L.W * 0.8;
        y = hitY - 110 - k * 150;
        faceRight = true;
      }
      birds.push({ x, y, faceRight, lead: true, frame: 0 });
    }
  }

  const inTalons = scene.partId === "converter" || scene.partId === "belt";
  const crowNow = theft && assets.crowFlight ? crowPoseAt(L, van, t) : null;
  const showCarry = !!(carry && t < goneAt + 0.3 && carry.x < L.W + 150) || !!(crowNow && crowNow.showSeated);
  const drawCarry = () => {
    if (!carry) return;
    if (assets.crowFlight && theft) {
      const pose = crowPoseAt(L, van, t);
      if (pose && pose.showSeated) {
        const [sx, sy] = enginePart(van, 0);
        // Portrait: the nose is at the screen edge, so slide the seated sensor left with the crow.
        drawPartIcon(ctx, scene.partId, sx, sy, L.portrait ? 1.7 : 2.0);
        return;
      }
      if (pose) {
        const [bx, by] = crowTalon(pose, L);
        const facing2 = pose.faceRight ? 1 : -1;
        // Big enough to read on a phone, small enough that the talons stay visible around it.
        const partScale2 = L.portrait ? 1.0 : 1.2;
        // Seat the sensor body up inside the claws; the crow is drawn over it so the toes close around it.
        const iconX2 = bx + (facing2 > 0 ? -8 : 8);
        const iconY2 = by - 4 * partScale2 - 3;
        ctx.save();
        if (facing2 > 0) {
          ctx.translate(iconX2, iconY2);
          ctx.scale(-1, 1);
          drawPartIcon(ctx, scene.partId, 0, 0, partScale2);
        } else {
          drawPartIcon(ctx, scene.partId, iconX2, iconY2, partScale2);
        }
        ctx.restore();
        return;
      }
    }
    const leadSize = (L.portrait ? 108 : 128) * scene.lead.scale;
    const facing = t >= T_LEAVE ? 1 : -1;
    const anchor = CARRY_ANCHOR[scene.lead.sprite] ?? { beak: [56, 96], talon: [128, 200] };
    const holdPx = inTalons ? anchor.talon : anchor.beak;
    const hold = spriteFrac(holdPx[0], holdPx[1]);
    const holdX = carry.x + (facing > 0 ? -hold[0] : hold[0]) * leadSize;
    const holdY = carry.y + hold[1] * leadSize;
    // About half the bird, so the part reads on a phone and the beak or talons stay visible.
    const partScale = (leadSize / 256) * (inTalons ? 1.95 : 2.08);
    const grip = partGrip(scene.partId);
    // Tuck the held end under the beak or talons. The bird is drawn on top of that overlap.
    const tuck = inTalons ? 0 : facing > 0 ? -4 : 4;
    const iconX = holdX - grip[0] * partScale * (facing > 0 ? -1 : 1) + tuck;
    const iconY = holdY - grip[1] * partScale + (inTalons ? 3 : 0);
    ctx.save();
    if (facing > 0) {
      ctx.translate(iconX, iconY);
      ctx.scale(-1, 1);
      drawPartIcon(ctx, scene.partId, 0, 0, partScale);
    } else {
      drawPartIcon(ctx, scene.partId, iconX, iconY, partScale);
    }
    ctx.restore();
  };

  for (const b of birds) {
    if (b.lead) continue;
    drawBirdSprite(
      ctx,
      assets.escorts,
      !!scene.escorts.flock,
      b.frame,
      b.x,
      b.y,
      (L.portrait ? 52 : 58) * scene.escorts.scale,
      b.faceRight,
    );
  }

  // The part sits behind the lead bird so the beak or talons close over the grip.
  if (showCarry) drawCarry();

  for (const b of birds) {
    if (!b.lead) continue;
    drawBirdSprite(
      ctx,
      assets.lead,
      !!scene.lead.flock,
      b.frame,
      b.x,
      b.y,
      (L.portrait ? 108 : 128) * scene.lead.scale,
      b.faceRight,
    );
  }
  if (theft && assets.crowFlight) {
    const pose = crowPoseAt(L, van, t);
    if (pose) drawCrowPose(ctx, assets, pose, L);
    if (pose && typeof location !== "undefined" && location.search.includes("dbg")) {
      const pts: [number, number, string][] = [[pose.x, pose.y, "#ff00ff"], [...crowTalon(pose, L), "#00ff00"] as [number, number, string]];
      for (const [px, py, col] of pts) { ctx.fillStyle = col; ctx.fillRect(px - 3, py - 3, 6, 6); }
    }

  }

  if (shieldK > 0 && !scene.shieldAlreadyUp) {
    drawShield(ctx, scx, L.ground + 2, srxWide, sry * shieldK, t, 0, L.ground);
  }
  if (scene.shieldAlreadyUp && flash > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(255,255,255,${flash})`;
    ctx.lineWidth = 6 + 10 * flash;
    ctx.beginPath();
    ctx.ellipse(scx, L.ground + 2, srxWide, sry, 0, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();
  }

  if (t >= heroAt) {
    const running = t < stopAt;
    const fi = Math.floor(t * 12) % 8;
    const ii = Math.floor(t * 8) % 8;
    let hop = 0;
    if (theft && t > surpAt && t < surpAt + 0.5) hop = -16 * Math.sin(((t - surpAt) / 0.5) * Math.PI);
    const shielded = shieldK > 0.2;
    const heroScale = shielded && L.portrait ? 0.62 : 1;
    const grokW = L.heroH * heroScale;
    const gobW = L.heroH * 0.92 * heroScale;
    const gap = L.portrait ? 8 : 14;
    let grokStop: number;
    let gobStop: number;
    if (shielded) {
      // Stand fully left of the dome rim, including the stroke, in both orientations.
      const rim = shieldLeft - (L.portrait ? 18 : 16);
      gobStop = Math.max(gap, rim - gobW);
      grokStop = Math.max(2, gobStop - grokW * 0.72);
    } else {
      grokStop = L.portrait ? Math.max(2, van.vx - 108) : Math.max(12, van.vx - 196);
      gobStop = L.portrait ? Math.max(54, van.vx - 58) : Math.max(96, van.vx - 86);
    }
    const stops = [grokStop, gobStop];
    const specs: { sheet: HTMLImageElement; frames: number; x: number; h: number; bob: number }[] = [];
    const heroes = [
      { run: assets.grokRun, idle: assets.grokIdle, stop: stops[0]!, scale: heroScale, idx: 0 },
      { run: assets.gobRun, idle: assets.gobIdle, stop: stops[1]!, scale: 0.92 * heroScale, idx: 1 },
    ];
    for (const hero of heroes) {
      // Op 1 preview: begin just off the left edge so the pair is visible the moment the birds fly away.
      const startx = op1 ? -L.heroH * 0.8 + hero.idx * (L.heroH * 0.62) : -220 + hero.idx * 110;
      const k = ease((t - heroAt) / (stopAt - heroAt));
      const x = lerp(startx, hero.stop, k);
      const h = L.heroH * hero.scale;
      const sheet = running ? hero.run : hero.idle;
      const frame = running ? fi : (ii + hero.idx * 3) % 8;
      const bob = running ? 0 : hero.idx === 1 ? hop : hop * 0.6;
      const dw = drawSheetFrame(ctx, sheet, frame, 8, x, L.ground + 8 - h + bob, h, true, true);
      specs.push({ sheet, frames: 8, x, h, bob });
      if (theft && t >= surpAt + 0.15) {
        const pop = ease((t - surpAt - 0.15) / 0.25);
        ctx.font = `900 ${Math.round((L.portrait ? 36 : 42) * (0.6 + 0.4 * pop))}px Impact, sans-serif`;
        // Idle sheets leave transparent padding above the head, so pin the mark to the visible crown.
        const headY = L.ground + 8 - h + bob + h * (72 / 512);
        outlineText(ctx, "!", x + dw * 0.54, headY - 8, "#ffe650", "center");
      }
    }
    void specs;
  }

  ctx.fillStyle = "rgba(8, 2, 16, 0.82)";
  ctx.fillRect(0, 0, L.W, L.barH);
  ctx.fillRect(0, L.H - L.barH, L.W, L.barH);
  const skipLabel = "SKIP  ▶▶";
  ctx.font = `800 ${L.portrait ? 15 : 20}px "Segoe UI", sans-serif`;
  const skipW = ctx.measureText(skipLabel).width;
  const kickerMax = L.W - skipW - 36;
  let kickerSize = L.portrait ? 15 : 22;
  ctx.font = `800 ${kickerSize}px "Segoe UI", sans-serif`;
  while (ctx.measureText(scene.kicker).width > kickerMax && kickerSize > 11) {
    kickerSize -= 1;
    ctx.font = `800 ${kickerSize}px "Segoe UI", sans-serif`;
  }
  outlineText(ctx, scene.kicker, 14, L.barH * 0.64, "#ff5ad2");
  ctx.font = `800 ${L.portrait ? 15 : 20}px "Segoe UI", sans-serif`;
  outlineText(ctx, skipLabel, L.W - 14, L.barH * 0.64, "#ffffff", "right");

  if (op1 && theft && t > leaveAt + 0.1 && t < OP1.dial - 0.2) {
    // PREVIEW ONLY: Smagol Magpie (Op 2 boss) brags instead of the "STOLEN" label.
    drawSmagolBubble(ctx, L, t, leaveAt + 0.1, OP1.dial - 0.2);
  } else if (theft && t > leaveAt + 0.1 && t < goneAt + 0.2 && scene.part) {
    const label = `STOLEN: ${scene.part.toUpperCase()}`;
    let size = L.portrait ? 28 : 34;
    ctx.font = `900 ${size}px Impact, sans-serif`;
    while (ctx.measureText(label).width > L.W - 36 && size > 16) {
      size -= 2;
      ctx.font = `900 ${size}px Impact, sans-serif`;
    }
    outlineText(ctx, label, L.W / 2, L.portrait ? L.barH + 78 : 96, "#ffd65a", "center");
  }
  if (!theft && t > 3.5 && t < 4.9) {
    ctx.font = `900 ${L.portrait ? 28 : 34}px Impact, sans-serif`;
    outlineText(
      ctx,
      "BLOCKED!",
      Math.min(L.W - 86, Math.max(86, Math.min(L.W - (L.portrait ? 62 : 78), scx + srxWide + (L.portrait ? 10 : 28)))),
      Math.max(L.barH + 42, L.ground - sry * 0.72),
      "#8cfaff",
      "center",
    );
  }
  if (!theft && t > 4.8 && t < 6.9) {
    const label = "FORCEFIELD HOLDING  ·  NOTHING STOLEN";
    let size = L.portrait ? 22 : 28;
    ctx.font = `900 ${size}px Impact, sans-serif`;
    while (ctx.measureText(label).width > L.W - 36 && size > 14) {
      size -= 2;
      ctx.font = `900 ${size}px Impact, sans-serif`;
    }
    outlineText(ctx, label, L.W / 2, L.portrait ? L.barH + 78 : 96, "#8cfaff", "center");
  }

  if (t >= dialAt && lines.length) {
    const idx = Math.min(lines.length - 1, Math.floor((t - dialAt) / LINE_SPAN));
    const line = lines[idx]!;
    const bandH = L.portrait ? 168 : 108;
    const bandTop = L.barH;
    ctx.fillStyle = "rgba(10, 3, 20, 0.88)";
    ctx.fillRect(0, bandTop, L.W, bandH);
    ctx.fillStyle = line.who === "GROK-9" ? "#00f0ff" : "#78ff5a";
    ctx.fillRect(0, bandTop + bandH - 3, L.W, 3);
    ctx.font = `800 ${L.fs}px "Segoe UI", sans-serif`;
    ctx.fillStyle = line.who === "GROK-9" ? "#00f0ff" : "#78ff5a";
    ctx.textAlign = "left";
    ctx.fillText(line.who, 22, bandTop + 26);
    ctx.font = `700 ${L.fs + 1}px "Segoe UI", sans-serif`;
    ctx.fillStyle = "#ffffff";
    const wrapped = wrapText(ctx, line.text, L.W - 44);
    wrapped.forEach((ln, i) => {
      ctx.fillText(ln, 22, bandTop + 52 + i * (L.fs + 6));
    });
  }

  if (t > sceneDuration(scene) - 1.2) {
    ctx.font = `800 18px "Segoe UI", sans-serif`;
    outlineText(ctx, "TAP TO CONTINUE", L.W - 16, L.H - L.barH * 0.38, "#ffffff", "right");
  }
}



type CrowPose = {
  frame: string;
  x: number;
  y: number;
  faceRight: boolean;
  foot?: boolean;
  carry: boolean;
  /** 0..1: how far the sensor has been pulled out of the engine (before it is carried). */
  pull?: number;
  /** Draw the sensor seated in the open engine bay (crow reaching for it). */
  showSeated?: boolean;
};

type VanGeom = { hoodC: { x: number; y: number }; s: number; vx: number; vy: number; vanW: number };

/** Lowest drawn pixel of each grounded pose, cell px (the perch pose's back toe sits lowest). */
const CROW_FOOT_Y: Record<string, number> = { brake_land: 495, perch_grab: 492 };

/** Talon grip point in cell px, sprites face left. */
const CROW_TALON: Record<string, [number, number]> = {
  fly_up: [338, 500],
  fly_mid: [345, 434],
  fly_mid_b: [345, 434],
  fly_down: [298, 413],
  brake_land: [225, 428],
  perch_grab: [250, 470],
};

function crowAnchor(pose: CrowPose): [number, number] {
  return pose.foot ? (CROW_PERCH_FOOT[pose.frame] ?? CROW_PERCH_FOOT.perch_grab!) : CROW_BODY[pose.frame]!;
}

function crowPoint(pose: CrowPose, L: Layout, pt: [number, number]): [number, number] {
  const k = crowScale(L);
  const [ax, ay] = crowAnchor(pose);
  const dx = (pt[0] - ax) * k;
  const dy = (pt[1] - ay) * k;
  return [pose.x + (pose.faceRight ? -dx : dx), pose.y + dy];
}

function crowTalon(pose: CrowPose, L: Layout): [number, number] {
  return crowPoint(pose, L, CROW_TALON[pose.frame] ?? CROW_TALON.fly_mid!);
}

/** Screen point of a van-cutout pixel. */
function vanPt(van: VanGeom, px: number, py: number): [number, number] {
  return [van.vx + px * van.s, van.vy + py * van.s];
}

/** Anchor that puts the lowest foot pixel of a grounded pose on a van point. */
function standAt(L: Layout, van: VanGeom, frame: string, px: number, py: number): { x: number; y: number } {
  const k = crowScale(L);
  const foot = CROW_PERCH_FOOT[frame] ?? CROW_PERCH_FOOT.perch_grab!;
  const [sx, sy] = vanPt(van, px, py);
  // Grounded poses face right, so x is mirrored around the anchor.
  return { x: sx + (foot[0] - CROW_PERCH_FOOT[frame]![0]) * k, y: sy - ((CROW_FOOT_Y[frame] ?? foot[1]) - foot[1]) * k };
}

/** Anchor that puts this frame's talons on a target point, facing right. */
function grabAnchor(L: Layout, frame: string, target: [number, number]): { x: number; y: number } {
  const probe: CrowPose = { frame, x: 0, y: 0, faceRight: true, foot: true, carry: true };
  const [tx, ty] = crowTalon(probe, L);
  return { x: target[0] - tx, y: target[1] - ty };
}

/** Sensor position in the engine bay. k=0 seated, k=1 pulled clear. */
function enginePart(van: VanGeom, k: number): [number, number] {
  return [van.hoodC.x + 8, lerp(van.hoodC.y - 8, van.hoodC.y - 70, k)];
}

/** Where the raised hood's front lip is, van-cutout px, for openK 0..1. */
function hoodLip(openK: number): [number, number] {
  const ang = -0.92 * openK;
  const dx = 658 - 550;
  const dy = 396 - 340;
  return [550 + dx * Math.cos(ang) - dy * Math.sin(ang), 340 + dx * Math.sin(ang) + dy * Math.cos(ang)];
}

/** PREVIEW ONLY: Op 1 lead crow flight choreography. Returns null outside the bird window. */
/** Portrait: the van nose sits near the right edge, so slide the perched/working crow left to keep its head, wings and the sensor on screen. */
function op1PortraitShift(L: Layout, van: VanGeom, t: number): number {
  if (!L.portrait) return 0;
  const nose = van.vx + van.vanW;
  const want = Math.min(0, L.W - 8 - (nose + 34));
  let k = 0;
  if (t >= OP1.land - 0.6 && t < OP1.land) k = ease((t - (OP1.land - 0.6)) / 0.6);
  else if (t >= OP1.land && t < OP1.leave) k = 1;
  else if (t >= OP1.leave && t < OP1.leave + 0.8) k = 1 - ease((t - OP1.leave) / 0.8);
  return want * k;
}

function crowPoseAt(L: Layout, van: VanGeom, t: number): CrowPose | null {
  const pose = crowPoseRaw(L, van, t);
  if (pose) {
    pose.x += op1PortraitShift(L, van, t);
    // While it works at the nose, keep the sensor (held out in front) inside the portrait screen.
  }
  return pose;
}

function crowPoseRaw(L: Layout, van: VanGeom, t: number): CrowPose | null {
  if (t < OP1.birds || t >= OP1.gone + 0.3) return null;
  const P = L.portrait;
  const flap = CROW_FLAP[Math.floor(t * CROW_FLAP_FPS) % 4]!;
  const hc = van.hoodC;
  const bob = Math.sin(t * 7) * (P ? 2.5 : 3);

  // Flight anchors are body centres.
  const hoverX = hc.x + (P ? 64 : 110);
  const hoverY = hc.y - (P ? 150 : 118);
  const overX = hc.x - (P ? 70 : 150);
  const overY = hoverY - (P ? 16 : 6);

  // Roof perch: feet between the roof turret and the windshield.
  const roof = standAt(L, van, "perch_grab", 372, 203);
  // Standing on the closed hood, near its front lip.
  const hoodStand = standAt(L, van, "perch_grab", 566, 350);
  const cowl = standAt(L, van, "perch_grab", 540, 338);

  if (t < OP1.over0) {
    // fly in from the right, facing left
    const k = ease((t - OP1.birds) / (OP1.over0 - OP1.birds));
    return { frame: flap, x: lerp(L.W + 170, hoverX, k), y: lerp(P ? 230 : 96, hoverY, k) + bob, faceRight: false, carry: false };
  }
  if (t < OP1.over1) {
    // fly over the van, still heading left
    const k = ease((t - OP1.over0) / (OP1.over1 - OP1.over0));
    return { frame: flap, x: lerp(hoverX, overX, k), y: lerp(hoverY, overY, k) + bob, faceRight: false, carry: false };
  }
  if (t < OP1.land) {
    // turn around and come down onto the roof, braking with wings up
    const u = (t - OP1.over1) / (OP1.land - OP1.over1);
    const k = ease(u);
    const landRoof = standAt(L, van, "brake_land", 372, 203);
    const frame = u > 0.45 ? "brake_land" : flap;
    const foot = frame === "brake_land";
    const target = foot ? landRoof : roof;
    return {
      frame,
      x: lerp(overX, target.x, k),
      y: lerp(overY, target.y, k) - Math.sin(k * Math.PI) * (P ? 10 : 12) + (foot ? 0 : bob),
      faceRight: u > 0.12,
      foot,
      carry: false,
    };
  }
  if (t < OP1.hop0) {
    // perched on the roof, hood still closed
    const settle = t < OP1.land + 0.25;
    return { frame: settle ? "brake_land" : "perch_grab", x: roof.x, y: roof.y, faceRight: true, foot: true, carry: false };
  }
  if (t < OP1.hop1) {
    // hop forward onto the closed hood
    const k = ease((t - OP1.hop0) / (OP1.hop1 - OP1.hop0));
    return {
      frame: "perch_grab",
      x: lerp(roof.x, hoodStand.x, k),
      y: lerp(roof.y, hoodStand.y, k) - Math.sin(k * Math.PI) * (P ? 28 : 36),
      faceRight: true,
      foot: true,
      carry: false,
    };
  }
  if (t < OP1.open0) {
    // standing on the closed hood, about to pry it open
    return { frame: "perch_grab", x: hoodStand.x, y: hoodStand.y, faceRight: true, foot: true, carry: false };
  }
  if (t < OP1.reach0) {
    // tug the hood open: step back toward the cowl as the panel lifts in front, with two pulls
    const u = Math.max(0, Math.min(1, (t - OP1.open0) / (OP1.open1 - OP1.open0)));
    const back = ease(Math.min(1, u / 0.85));
    const tug = Math.max(0, Math.sin(u * Math.PI * 2));
    const pull = tug * (P ? 6 : 8);
    return {
      frame: "perch_grab",
      x: lerp(hoodStand.x, cowl.x, back) - pull,
      y: lerp(hoodStand.y, cowl.y, back) - pull * 0.45,
      faceRight: true,
      foot: true,
      carry: false,
    };
  }
  if (t < OP1.grab) {
    // hop up and drop the talons into the open engine bay toward the sensor
    const k = ease((t - OP1.reach0) / (OP1.grab - OP1.reach0));
    const to = grabAnchor(L, "brake_land", enginePart(van, 0));
    return {
      frame: k < 0.3 ? "perch_grab" : "brake_land",
      x: lerp(cowl.x, to.x, k),
      y: lerp(cowl.y, to.y, k) - Math.sin(k * Math.PI) * (P ? 22 : 26),
      faceRight: true,
      foot: true,
      carry: false,
      showSeated: true,
    };
  }
  if (t < OP1.lift) {
    // pull the sensor up out of the engine
    const k = ease((t - OP1.grab) / (OP1.lift - OP1.grab));
    const g = grabAnchor(L, "brake_land", enginePart(van, k));
    return { frame: "brake_land", x: g.x, y: g.y, faceRight: true, foot: true, carry: true, pull: k };
  }
  if (t < OP1.leave) {
    // hold the stolen sensor up
    const k = ease((t - OP1.lift) / (OP1.leave - OP1.lift));
    const g = grabAnchor(L, "brake_land", enginePart(van, 1));
    return { frame: "brake_land", x: g.x + 6 * k, y: g.y - 14 * k, faceRight: true, foot: true, carry: true };
  }
  // fly away to the right, facing right, carrying the sensor
  const k = ease((t - OP1.leave) / (OP1.gone - OP1.leave));
  const g = grabAnchor(L, "brake_land", enginePart(van, 1));
  const early = t < OP1.leave + 0.3;
  return {
    frame: early ? "brake_land" : flap,
    x: lerp(g.x + 6, L.W + 190, k),
    y: g.y - 14 - k * (P ? 120 : 90) + (early ? 0 : bob),
    faceRight: true,
    foot: early,
    carry: true,
  };
}

function drawCrowPose(ctx: CanvasRenderingContext2D, assets: IntermissionAssets, pose: CrowPose, L: Layout) {
  const img = assets.crowFlight?.[pose.frame];
  if (!img) return;
  const k = crowScale(L);
  const [ax, ay] = crowAnchor(pose);
  ctx.save();
  ctx.translate(pose.x, pose.y);
  if (pose.faceRight) ctx.scale(-1, 1);
  ctx.drawImage(img, -ax * k, -ay * k, img.width * k, img.height * k);
  ctx.restore();
}

/** PREVIEW ONLY: Op 1 speech bubble from Smagol Magpie, the bird that steals the camshaft sensor. */
function drawSmagolBubble(
  ctx: CanvasRenderingContext2D,
  L: Layout,
  t: number,
  t0: number,
  t1: number,
) {
  const P = L.portrait;
  const fadeIn = Math.min(1, (t - t0) / 0.18);
  const fadeOut = Math.min(1, (t1 - t) / 0.25);
  const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
  const pop = 0.85 + 0.15 * ease(fadeIn);
  const text = "Do-di-doda-di-DI! A camshaft position sensor! I've always wanted one!";
  const name = "SMAGOL MAGPIE";
  const fs = P ? 23 : 27;
  const nfs = P ? 14 : 16;
  const padX = P ? 16 : 22;
  const padY = P ? 12 : 12;
  const lh = fs + 6;
  ctx.save();
  ctx.font = `800 ${fs}px "Segoe UI", sans-serif`;
  const maxTextW = P ? L.W - 28 - padX * 2 : 560;
  const lines = wrapText(ctx, text, maxTextW);
  let textW = 0;
  for (const ln of lines) textW = Math.max(textW, ctx.measureText(ln).width);
  ctx.font = `900 ${nfs}px "Segoe UI", sans-serif`;
  const nameW = ctx.measureText(name).width + 18;
  const bw = Math.min(L.W - 24, Math.max(textW, nameW) + padX * 2);
  const bh = padY * 2 + lines.length * lh + 2;
  // Landscape: upper right sky, clear of the van and the pair running in on the left.
  // Portrait: top of the sky under the kicker bar, above the escort flock.
  const bx = P ? (L.W - bw) / 2 : L.W - bw - 22;
  const by = L.barH + (P ? 22 : 18);
  ctx.globalAlpha = alpha;
  ctx.translate(bx + bw / 2, by + bh / 2);
  ctx.scale(pop, pop);
  ctx.translate(-(bx + bw / 2), -(by + bh / 2));
  const r = 16;
  ctx.beginPath();
  ctx.moveTo(bx + r, by);
  ctx.lineTo(bx + bw - r, by);
  ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
  ctx.lineTo(bx + bw, by + bh - r);
  ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
  // tail points down toward where Smagol flies off with the sensor
  const tailX = P ? bx + bw * 0.66 : bx + bw * 0.78;
  ctx.lineTo(tailX + 16, by + bh);
  ctx.lineTo(tailX + 26, by + bh + (P ? 22 : 20));
  ctx.lineTo(tailX - 8, by + bh);
  ctx.lineTo(bx + r, by + bh);
  ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
  ctx.lineTo(bx, by + r);
  ctx.quadraticCurveTo(bx, by, bx + r, by);
  ctx.closePath();
  ctx.fillStyle = "rgba(255, 250, 240, 0.96)";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#1a0a2e";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#22e0ff";
  ctx.stroke();
  // name tag sitting on the top edge
  const nh = nfs + 8;
  const nx = bx + 14;
  const ny = by - nh / 2;
  ctx.beginPath();
  ctx.roundRect(nx, ny, nameW, nh, nh / 2);
  ctx.fillStyle = "#1a0a2e";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#22e0ff";
  ctx.stroke();
  ctx.font = `900 ${nfs}px "Segoe UI", sans-serif`;
  ctx.fillStyle = "#7df3ff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(name, nx + 9, ny + nh / 2 + 1);
  ctx.font = `800 ${fs}px "Segoe UI", sans-serif`;
  ctx.fillStyle = "#1a0a2e";
  ctx.textAlign = "center";
  lines.forEach((ln, i) => {
    ctx.fillText(ln, bx + bw / 2, by + padY + lh * i + lh / 2 + 1);
  });
  ctx.restore();
}

export function hitSkip(L: Layout, x: number, y: number) {
  return y <= L.barH && x >= L.W * 0.62;
}
