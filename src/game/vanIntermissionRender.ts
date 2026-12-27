import { asset } from "./asset";
import { HERO_SHEET_SRC } from "./heroSprites";
import type { Beat } from "./narrative";
import { opOpen } from "./narrative";
import type { IntermissionDef } from "./seasons/types";
import { drawPartIcon } from "./vanIntermissionParts";

const VAN_SRC = "/sprites/story/van-cutout.png?v=hood2";
/** Hood panel on the 683×557 van cutout, hinge at the windshield base. Headlight and bumper stay put. */
const HOOD_POLY: [number, number][] = [
  [510, 320],
  [548, 314],
  [588, 330],
  [626, 352],
  [654, 376],
  [670, 396],
  [662, 406],
  [632, 404],
  [592, 390],
  [548, 366],
  [520, 344],
  [508, 330],
];
const HINGE: [number, number] = [514, 324];
const BAY_POLY: [number, number][] = [
  [518, 328],
  [550, 324],
  [586, 338],
  [620, 358],
  [646, 380],
  [658, 396],
  [650, 402],
  [620, 400],
  [584, 386],
  [544, 364],
  [522, 346],
  [516, 334],
];
const HOOD_OPEN_RAD = -1.02;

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
};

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
  return { van, bg, grokRun, gobRun, grokIdle, gobIdle, lead, escorts };
}

export function layoutFor(cssW: number, cssH: number): Layout {
  const portrait = cssH > cssW * 1.05;
  if (portrait) {
    const vanW = Math.min(cssW * 0.56, 248);
    return {
      W: cssW,
      H: cssH,
      portrait: true,
      vanW,
      vanX: Math.max(118, Math.min(cssW - vanW - 52, cssW * 0.56 - vanW * 0.38)),
      ground: cssH * 0.82,
      heroH: Math.min(148, cssH * 0.17),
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
  const extra = scene.raiseShieldAtEnd ? 1.1 : 0;
  return T_DIAL + extra + dialogueLines(scene).length * LINE_SPAN + 0.6;
}

export function dialogueStart(scene: IntermissionDef): number {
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

  const bay = ctx.createLinearGradient(ox + 518 * s, oy + 324 * s, ox + 658 * s, oy + 402 * s);
  bay.addColorStop(0, "#3a2a24");
  bay.addColorStop(0.45, "#1a1214");
  bay.addColorStop(1, "#0c080a");
  ctx.fillStyle = bay;
  ctx.fill();

  // Inner lip so the opening reads as a cavity in the van, not a sticker.
  ctx.strokeStyle = "rgba(255, 196, 140, 0.35)";
  ctx.lineWidth = Math.max(2, 3.2 * s);
  pathPoly(ctx, BAY_POLY, ox, oy, s);
  ctx.stroke();

  const px = (x: number) => ox + x * s;
  const py = (y: number) => oy + y * s;

  // Radiator against the nose, still inside the bay so the headlight stays visible.
  ctx.fillStyle = "#d7e2ef";
  ctx.fillRect(px(626), py(366), 28 * s, 30 * s);
  ctx.strokeStyle = "#1b2430";
  ctx.lineWidth = Math.max(1.2, 1.6 * s);
  ctx.strokeRect(px(626), py(366), 28 * s, 30 * s);
  ctx.strokeStyle = "#5d6b7c";
  ctx.lineWidth = Math.max(1, 1.1 * s);
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(px(630 + i * 4.4), py(370));
    ctx.lineTo(px(630 + i * 4.4), py(392));
    ctx.stroke();
  }

  // Battery by the cowl.
  ctx.fillStyle = "#243044";
  ctx.fillRect(px(526), py(340), 26 * s, 20 * s);
  ctx.strokeStyle = "#f4f7fb";
  ctx.lineWidth = Math.max(1.2, 1.5 * s);
  ctx.strokeRect(px(526), py(340), 26 * s, 20 * s);
  ctx.fillStyle = "#ffcc33";
  ctx.fillRect(px(530), py(334), 7 * s, 7 * s);
  ctx.fillStyle = "#ff5a6a";
  ctx.fillRect(px(541), py(334), 7 * s, 7 * s);

  // Engine block and valve cover.
  ctx.fillStyle = "#c5d0de";
  ctx.beginPath();
  ctx.roundRect(px(556), py(350), 54 * s, 36 * s, 4 * s);
  ctx.fill();
  ctx.strokeStyle = "#1b2430";
  ctx.stroke();
  ctx.fillStyle = "#8b97a8";
  ctx.fillRect(px(566), py(342), 34 * s, 10 * s);
  ctx.fillStyle = "#2a3140";
  ctx.beginPath();
  ctx.arc(px(580), py(368), 8 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f0c14a";
  ctx.lineWidth = Math.max(1.2, 1.6 * s);
  ctx.stroke();

  // Alternator pulley.
  ctx.fillStyle = "#9aa6b6";
  ctx.beginPath();
  ctx.arc(px(606), py(366), 9 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1b2430";
  ctx.stroke();
  ctx.fillStyle = "#2a3140";
  ctx.beginPath();
  ctx.arc(px(606), py(366), 3.2 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#1a1e26";
  ctx.lineWidth = Math.max(2.2, 3.4 * s);
  ctx.beginPath();
  ctx.moveTo(px(532), py(360));
  ctx.quadraticCurveTo(px(548), py(370), px(558), py(384));
  ctx.stroke();
  ctx.strokeStyle = "#3df0ff";
  ctx.lineWidth = Math.max(1.6, 2.4 * s);
  ctx.beginPath();
  ctx.moveTo(px(528), py(336));
  ctx.quadraticCurveTo(px(562), py(342), px(604), py(348));
  ctx.stroke();
  ctx.strokeStyle = "#ff5ad2";
  ctx.beginPath();
  ctx.moveTo(px(540), py(384));
  ctx.quadraticCurveTo(px(590), py(394), px(636), py(388));
  ctx.stroke();

  if (missing) {
    ctx.fillStyle = "#120c10";
    ctx.fillRect(px(568), py(360), 26 * s, 18 * s);
    ctx.strokeStyle = "#ffe08a";
    ctx.lineWidth = Math.max(1.4, 1.8 * s);
    ctx.setLineDash([4 * s, 3 * s]);
    ctx.strokeRect(px(568), py(360), 26 * s, 18 * s);
    ctx.setLineDash([]);
  }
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
    // Punch with a mask. Clip + destination-out left the closed hood in place.
    const mask = scratchCtx("mask", van.width, van.height);
    mask.setTransform(1, 0, 0, 1, 0, 0);
    mask.globalCompositeOperation = "source-over";
    mask.clearRect(0, 0, van.width, van.height);
    mask.fillStyle = "#fff";
    pathPoly(mask, HOOD_POLY, 0, 0, 1);
    mask.fill();
    scratch.globalCompositeOperation = "destination-out";
    scratch.drawImage(mask.canvas, 0, 0);
    scratch.globalCompositeOperation = "source-over";

    const bay = scratchCtx("bay", van.width, van.height);
    bay.setTransform(1, 0, 0, 1, 0, 0);
    bay.globalCompositeOperation = "source-over";
    bay.clearRect(0, 0, van.width, van.height);
    drawEngineBay(bay, 0, 0, 1, openK, missingPart);
    bay.globalCompositeOperation = "destination-in";
    bay.drawImage(mask.canvas, 0, 0);
    bay.globalCompositeOperation = "source-over";
    scratch.drawImage(bay.canvas, 0, 0);

    // Extract the hood panel first, then rotate that bitmap. Clipping a rotated
    // drawImage left only a sliver of the hood in Chromium.
    const hood = scratchCtx("hood", van.width, van.height);
    hood.setTransform(1, 0, 0, 1, 0, 0);
    hood.globalCompositeOperation = "source-over";
    hood.clearRect(0, 0, van.width, van.height);
    hood.save();
    pathPoly(hood, HOOD_POLY, 0, 0, 1);
    hood.clip();
    hood.drawImage(van, 0, 0);
    hood.restore();
    hood.globalCompositeOperation = "source-atop";
    hood.fillStyle = `rgba(18, 14, 16, ${0.28 * openK})`;
    hood.fillRect(0, 0, van.width, van.height);
    hood.globalCompositeOperation = "source-over";

    scratch.save();
    scratch.translate(HINGE[0], HINGE[1]);
    scratch.rotate(HOOD_OPEN_RAD * openK);
    scratch.translate(-HINGE[0], -HINGE[1]);
    // Underside first, so the raised panel has thickness instead of a paper edge.
    scratch.save();
    scratch.translate(3, 4);
    pathPoly(scratch, HOOD_POLY, 0, 0, 1);
    scratch.fillStyle = `rgba(28, 22, 24, ${0.55 + 0.35 * openK})`;
    scratch.fill();
    scratch.restore();
    scratch.drawImage(hood.canvas, 0, 0);
    scratch.strokeStyle = `rgba(255, 214, 150, ${0.4 + 0.5 * openK})`;
    scratch.lineWidth = 2.4;
    pathPoly(scratch, HOOD_POLY, 0, 0, 1);
    scratch.stroke();
    scratch.restore();

    if (openK > 0.45) {
      const ang = HOOD_OPEN_RAD * openK;
      const tipX = HINGE[0] + (656 - HINGE[0]) * Math.cos(ang) - (404 - HINGE[1]) * Math.sin(ang);
      const tipY = HINGE[1] + (656 - HINGE[0]) * Math.sin(ang) + (404 - HINGE[1]) * Math.cos(ang);
      scratch.strokeStyle = `rgba(210, 190, 150, ${0.8 * openK})`;
      scratch.lineWidth = 2.4;
      scratch.beginPath();
      scratch.moveTo(546, 392);
      scratch.lineTo(tipX - 8, tipY + 6);
      scratch.stroke();
    }
  }
  ctx.drawImage(scratch.canvas, vx, vy, L.vanW, vanH);
  if (openK > 0.2) {
    // Paint the bay in screen space so the radiator, battery, and hoses stay
    // readable after the hood bitmap is punched out and rotated.
    drawEngineBay(ctx, vx, vy, s, openK, missingPart);
  }
  if (openK > 0.55) {
    ctx.save();
    pathPoly(ctx, BAY_POLY, vx, vy, s);
    ctx.strokeStyle = `rgba(255, 206, 140, ${0.55 + 0.35 * openK})`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  const hoodC = { x: vx + 590 * s, y: vy + 362 * s };
  const nose = { x: vx + 662 * s, y: vy + 408 * s };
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
  const heroAt = T_HERO + (scene.raiseShieldAtEnd ? 1.1 : 0);
  const stopAt = T_STOP + (scene.raiseShieldAtEnd ? 1.1 : 0);
  const surpAt = T_SURP + (scene.raiseShieldAtEnd ? 1.1 : 0);

  drawCover(ctx, assets.bg, L);

  let openK = 0;
  if (theft) {
    if (t < T_OPEN0) openK = 0;
    else if (t < T_OPEN1) openK = ease((t - T_OPEN0) / (T_OPEN1 - T_OPEN0));
    else openK = 1;
  }
  const van = drawVan(ctx, assets.van, L, openK, theft && t >= T_PART1);

  const shieldK = scene.shieldAlreadyUp
    ? 1
    : scene.raiseShieldAtEnd
      ? t < T_SHIELD
        ? 0
        : ease((t - T_SHIELD) / 1.0)
      : 0;
  // The roof cannon sits left of center and reaches the top of the cutout, so the
  // dome has to stay tall at that offset instead of only clearing the van roof.
  const scx = van.vx + van.vanW * 0.46;
  const lines = dialogueLines(scene);
  const dialogueUp = t >= dialAt && lines.length > 0;
  const ceiling = L.barH + (dialogueUp ? (L.portrait ? 168 : 108) : 0) + 8;
  const sry = Math.min(van.vanH * 1.34, Math.max(72, L.ground + 2 - ceiling));
  const srxWide = van.vanW * (L.portrait ? 0.58 : 0.68);
  const flash = !theft && t > 3.35 && t < 4.15 ? 1 - (t - 3.35) / 0.8 : 0;

  if (shieldK > 0 && scene.shieldAlreadyUp) {
    drawShield(ctx, scx, L.ground + 2, srxWide, sry * shieldK, t, flash, L.ground);
  }

  const birds: { x: number; y: number; faceRight: boolean; lead?: boolean; frame: number }[] = [];
  let carry: { x: number; y: number } | null = null;

  if (theft) {
    for (let i = 0; i < scene.escorts.count; i++) {
      const tt = t - T_BIRDS - i * 0.15;
      if (tt < 0) continue;
      const size = (L.portrait ? 52 : 58) * scene.escorts.scale;
      const ybase = (L.portrait ? L.H * 0.28 : 110) + (i % 2) * 42 + Math.floor(i / 2) * 16;
      const hx = L.portrait ? van.hoodC.x - 150 + i * 52 : van.hoodC.x + 90 + i * 42;
      let x: number;
      let y: number;
      let faceRight = false;
      if (tt < 1.6) {
        const k = ease(tt / 1.6);
        x = lerp(L.W + 80, hx, k);
        y = lerp(ybase - 50, ybase, k) + Math.sin(t * 5 + i) * 8;
      } else if (t < T_LEAVE) {
        x = hx + Math.sin(t * 2 + i) * 10;
        y = ybase + Math.sin(t * 5 + i) * 8;
      } else {
        const k = ease((t - T_LEAVE) / (T_GONE - T_LEAVE));
        x = lerp(hx, L.W + 80, k);
        y = ybase - k * 120 + Math.sin(t * 5 + i) * 8;
        faceRight = true;
      }
      if (x < L.W + 100 && x > -80 && t < T_GONE + 0.3) {
        birds.push({ x, y, faceRight, frame: Math.floor(t * 9 + i * 2) });
      }
    }

    const tt = t - T_BIRDS;
    const faceRight = t >= T_LEAVE;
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
      if (t < T_GONE - 0.15) x = Math.min(x, L.W - (L.portrait ? 78 : 96));
      if (t >= T_PART1) carry = { x, y };
      if (x < L.W + 150 && x > -100 && t < T_GONE + 0.3) {
        birds.push({ x, y, faceRight, lead: true, frame: 0 });
      }
    }

    if (T_OPEN0 < t && t < T_OPEN1 + 0.4) {
      const k = Math.sin(((t - T_OPEN0) / (T_OPEN1 + 0.4 - T_OPEN0)) * Math.PI);
      ctx.save();
      ctx.globalAlpha = 0.7 * k;
      ctx.fillStyle = "#ffc85a";
      ctx.beginPath();
      ctx.arc(van.hoodC.x + 18, van.hoodC.y + 8, 7 * k + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (T_PART0 <= t && t < T_PART1) {
      const k = ease((t - T_PART0) / (T_PART1 - T_PART0));
      drawPartIcon(ctx, scene.partId, van.hoodC.x + 8, lerp(van.hoodC.y - 8, van.hoodC.y - 78, k), L.portrait ? 2.15 : 2.45);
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

  for (const b of birds) {
    if (b.lead) {
      drawBirdSprite(
        ctx,
        assets.lead,
        !!scene.lead.flock,
        b.frame,
        b.x,
        b.y,
        (L.portrait ? 100 : 118) * scene.lead.scale,
        b.faceRight,
      );
    } else {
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
  }

  if (carry && t < T_GONE + 0.3 && carry.x < L.W + 150) {
    const iconX = Math.min(L.W - (L.portrait ? 36 : 48), carry.x + (t >= T_LEAVE ? 16 : -10));
    drawPartIcon(
      ctx,
      scene.partId,
      iconX,
      carry.y + 38,
      L.portrait ? 2.25 : 2.55,
    );
    for (let j = 0; j < 5; j++) {
      ctx.save();
      ctx.globalAlpha = 0.55 - j * 0.08;
      ctx.fillStyle = "#ffe08a";
      ctx.beginPath();
      ctx.arc(carry.x - 28 - j * 20, carry.y + 48 + Math.sin(t * 10 + j) * 8, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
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
    const stops = L.portrait
      ? [Math.max(4, van.vx - 108), Math.max(68, van.vx - 36)]
      : [Math.max(12, van.vx - 176), Math.max(96, van.vx - 36)];
    const specs: { sheet: HTMLImageElement; frames: number; x: number; h: number; bob: number }[] = [];
    const heroes = [
      { run: assets.grokRun, idle: assets.grokIdle, stop: stops[0]!, scale: 1, idx: 0 },
      { run: assets.gobRun, idle: assets.gobIdle, stop: stops[1]!, scale: 0.92, idx: 1 },
    ];
    for (const hero of heroes) {
      const startx = -220 + hero.idx * 110;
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

  if (theft && t > T_LEAVE + 0.1 && t < T_GONE + 0.2 && scene.part) {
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

export function hitSkip(L: Layout, x: number, y: number) {
  return y <= L.barH && x >= L.W * 0.62;
}
