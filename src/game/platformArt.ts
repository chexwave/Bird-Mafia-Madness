/**
 * Option 3 vertical-wall platform art.
 * Collision tops stay at platform.y — extra thickness is visual only.
 * All stone / crack / crust placement is seeded from x,y,w,h so frames never jitter.
 */

export type RockThemeKey =
  | "dunes"
  | "bridges"
  | "spikes"
  | "storm"
  | "vertical"
  | "hq"
  | "boss"
  | "cave"
  | "hardpan"
  | "radio"
  | "glare";

export type RockPalette = {
  crust0: string;
  crust1: string;
  crust2: string;
  crustSeam: string;
  body0: string;
  body1: string;
  body2: string;
  body3: string;
  facetHi: string;
  facetLo: string;
  strata: string;
  strataDark: string;
  crack: string;
  energy: string;
  rim: string;
  lip: string;
  scrub: string;
  leftLit: string;
  rightShade: string;
  steel0: string;
  steel1: string;
  steel2: string;
  steelHi: string;
  hazard: string;
  underglow: string;
};

const ROCK: Record<RockThemeKey, RockPalette> = {
  dunes: {
    crust0: "#f6d48a",
    crust1: "#e0a24e",
    crust2: "#c47838",
    crustSeam: "#8a4a22",
    body0: "#d46832",
    body1: "#b04a2c",
    body2: "#6e3050",
    body3: "#2a1238",
    facetHi: "rgba(255,186,110,0.16)",
    facetLo: "rgba(40,12,28,0.28)",
    strata: "rgba(255,196,130,0.10)",
    strataDark: "rgba(40,10,24,0.16)",
    crack: "rgba(18,6,16,0.72)",
    energy: "#00e6ff",
    rim: "#ffe6b0",
    lip: "rgba(20,6,14,0.55)",
    scrub: "#2a1810",
    leftLit: "rgba(255,210,140,0.14)",
    rightShade: "rgba(18,4,16,0.22)",
    steel0: "#4a5564",
    steel1: "#2a3340",
    steel2: "#141820",
    steelHi: "#d8e4f0",
    hazard: "#f0b429",
    underglow: "#00e6ff",
  },
  bridges: {
    crust0: "#d4f0ff",
    crust1: "#7eb8e0",
    crust2: "#3a78a8",
    crustSeam: "#1a4060",
    body0: "#3a78a8",
    body1: "#245878",
    body2: "#163850",
    body3: "#0a1828",
    facetHi: "rgba(160,220,255,0.16)",
    facetLo: "rgba(4,12,24,0.32)",
    strata: "rgba(140,210,255,0.14)",
    strataDark: "rgba(4,16,28,0.16)",
    crack: "rgba(4,10,18,0.7)",
    energy: "#00f0ff",
    rim: "#e8f8ff",
    lip: "rgba(4,10,20,0.55)",
    scrub: "#102030",
    leftLit: "rgba(180,230,255,0.14)",
    rightShade: "rgba(4,10,20,0.34)",
    steel0: "#4a6880",
    steel1: "#243848",
    steel2: "#101820",
    steelHi: "#d8f4ff",
    hazard: "#7ef9ff",
    underglow: "#00f0ff",
  },
  spikes: {
    crust0: "#ffc0b0",
    crust1: "#e07068",
    crust2: "#a03840",
    crustSeam: "#601828",
    body0: "#c04850",
    body1: "#8a2838",
    body2: "#501828",
    body3: "#200810",
    facetHi: "rgba(255,150,140,0.16)",
    facetLo: "rgba(24,4,10,0.32)",
    strata: "rgba(255,140,130,0.14)",
    strataDark: "rgba(20,4,10,0.16)",
    crack: "rgba(16,4,8,0.72)",
    energy: "#ff6688",
    rim: "#ffd8d0",
    lip: "rgba(16,4,8,0.55)",
    scrub: "#281018",
    leftLit: "rgba(255,170,150,0.12)",
    rightShade: "rgba(16,4,8,0.34)",
    steel0: "#5a3840",
    steel1: "#301820",
    steel2: "#14080c",
    steelHi: "#ffd0d4",
    hazard: "#ff6688",
    underglow: "#ff4466",
  },
  storm: {
    crust0: "#f4e4bc",
    crust1: "#d0b078",
    crust2: "#a08850",
    crustSeam: "#605030",
    body0: "#c4a468",
    body1: "#8a7048",
    body2: "#585040",
    body3: "#282018",
    facetHi: "rgba(255,230,170,0.14)",
    facetLo: "rgba(20,14,8,0.28)",
    strata: "rgba(255,220,150,0.14)",
    strataDark: "rgba(20,14,8,0.16)",
    crack: "rgba(16,10,6,0.7)",
    energy: "#ffcc33",
    rim: "#fff0c8",
    lip: "rgba(16,10,6,0.5)",
    scrub: "#2a2418",
    leftLit: "rgba(255,230,180,0.12)",
    rightShade: "rgba(16,10,6,0.3)",
    steel0: "#6a6050",
    steel1: "#3a3428",
    steel2: "#181410",
    steelHi: "#fff0c8",
    hazard: "#ffcc33",
    underglow: "#ffcc66",
  },
  vertical: {
    crust0: "#e0e8ff",
    crust1: "#98a8e0",
    crust2: "#6070b0",
    crustSeam: "#303868",
    body0: "#7080c0",
    body1: "#485890",
    body2: "#303868",
    body3: "#141828",
    facetHi: "rgba(190,200,255,0.16)",
    facetLo: "rgba(8,8,24,0.32)",
    strata: "rgba(180,190,255,0.14)",
    strataDark: "rgba(8,8,24,0.16)",
    crack: "rgba(8,8,18,0.7)",
    energy: "#c77dff",
    rim: "#f0f4ff",
    lip: "rgba(8,8,20,0.55)",
    scrub: "#181828",
    leftLit: "rgba(200,210,255,0.14)",
    rightShade: "rgba(8,8,20,0.34)",
    steel0: "#4a5080",
    steel1: "#282848",
    steel2: "#101020",
    steelHi: "#e8e0ff",
    hazard: "#c77dff",
    underglow: "#a070ff",
  },
  hq: {
    crust0: "#ffd0f4",
    crust1: "#e070c8",
    crust2: "#a03890",
    crustSeam: "#601858",
    body0: "#b848a8",
    body1: "#802878",
    body2: "#501850",
    body3: "#200820",
    facetHi: "rgba(255,160,230,0.16)",
    facetLo: "rgba(16,4,20,0.32)",
    strata: "rgba(255,140,220,0.14)",
    strataDark: "rgba(16,4,20,0.16)",
    crack: "rgba(12,2,16,0.72)",
    energy: "#ff2bd6",
    rim: "#ffe0f8",
    lip: "rgba(12,2,16,0.55)",
    scrub: "#201028",
    leftLit: "rgba(255,170,230,0.12)",
    rightShade: "rgba(12,2,16,0.34)",
    steel0: "#583868",
    steel1: "#301838",
    steel2: "#140818",
    steelHi: "#ffd0f4",
    hazard: "#ff2bd6",
    underglow: "#ff2bd6",
  },
  boss: {
    crust0: "#ffb0d0",
    crust1: "#e05088",
    crust2: "#a02050",
    crustSeam: "#601028",
    body0: "#c03068",
    body1: "#801840",
    body2: "#481028",
    body3: "#180410",
    facetHi: "rgba(255,120,180,0.16)",
    facetLo: "rgba(12,0,8,0.34)",
    strata: "rgba(255,100,170,0.14)",
    strataDark: "rgba(12,0,8,0.16)",
    crack: "rgba(10,0,8,0.74)",
    energy: "#ff2bd6",
    rim: "#ffd0e4",
    lip: "rgba(10,0,8,0.55)",
    scrub: "#200818",
    leftLit: "rgba(255,140,190,0.12)",
    rightShade: "rgba(10,0,8,0.36)",
    steel0: "#502038",
    steel1: "#281018",
    steel2: "#100408",
    steelHi: "#ffd0e0",
    hazard: "#ff4466",
    underglow: "#ff2bd6",
  },
  cave: {
    crust0: "#4a7880",
    crust1: "#2a5058",
    crust2: "#163038",
    crustSeam: "#0a181c",
    body0: "#1e3840",
    body1: "#142830",
    body2: "#0c181c",
    body3: "#06080c",
    facetHi: "rgba(0,240,255,0.12)",
    facetLo: "rgba(0,0,0,0.36)",
    strata: "rgba(0,220,240,0.1)",
    strataDark: "rgba(0,0,0,0.18)",
    crack: "rgba(0,0,0,0.7)",
    energy: "#00f0ff",
    rim: "#7ef9ff",
    lip: "rgba(0,0,0,0.55)",
    scrub: "#081014",
    leftLit: "rgba(80,200,220,0.1)",
    rightShade: "rgba(0,0,0,0.38)",
    steel0: "#243840",
    steel1: "#142028",
    steel2: "#080c10",
    steelHi: "#b8f8ff",
    hazard: "#00f0ff",
    underglow: "#00e5ff",
  },
  hardpan: {
    crust0: "#c8bca8",
    crust1: "#8a8070",
    crust2: "#5a5044",
    crustSeam: "#2e2820",
    body0: "#6a6054",
    body1: "#4a443c",
    body2: "#2e2a24",
    body3: "#14100c",
    facetHi: "rgba(255,220,160,0.1)",
    facetLo: "rgba(8,6,4,0.32)",
    strata: "rgba(220,190,140,0.12)",
    strataDark: "rgba(8,6,4,0.16)",
    crack: "rgba(8,6,4,0.7)",
    energy: "#ff9f43",
    rim: "#efe0c4",
    lip: "rgba(8,6,4,0.5)",
    scrub: "#1c1810",
    leftLit: "rgba(255,220,170,0.1)",
    rightShade: "rgba(8,6,4,0.32)",
    steel0: "#4a443c",
    steel1: "#2a2620",
    steel2: "#12100c",
    steelHi: "#efe0c4",
    hazard: "#ffcc66",
    underglow: "#ff9f43",
  },
  radio: {
    crust0: "#ffd0ea",
    crust1: "#e070b0",
    crust2: "#a03878",
    crustSeam: "#601848",
    body0: "#8a2858",
    body1: "#5a1840",
    body2: "#301028",
    body3: "#140814",
    facetHi: "rgba(255,160,210,0.16)",
    facetLo: "rgba(16,4,16,0.32)",
    strata: "rgba(255,140,200,0.14)",
    strataDark: "rgba(16,4,16,0.16)",
    crack: "rgba(12,2,12,0.72)",
    energy: "#ff4ad2",
    rim: "#ffe0f4",
    lip: "rgba(12,2,12,0.55)",
    scrub: "#201018",
    leftLit: "rgba(255,170,220,0.14)",
    rightShade: "rgba(12,2,12,0.34)",
    steel0: "#6a4860",
    steel1: "#3a2438",
    steel2: "#181018",
    steelHi: "#ffe8f8",
    hazard: "#ff4ad2",
    underglow: "#ff2bd6",
  },
  glare: {
    crust0: "#fff4c0",
    crust1: "#f0d060",
    crust2: "#d0a020",
    crustSeam: "#806010",
    body0: "#3aa8c8",
    body1: "#207090",
    body2: "#104058",
    body3: "#081828",
    facetHi: "rgba(180,250,255,0.18)",
    facetLo: "rgba(4,12,24,0.32)",
    strata: "rgba(160,240,255,0.14)",
    strataDark: "rgba(4,16,28,0.16)",
    crack: "rgba(4,10,18,0.7)",
    energy: "#ffe066",
    rim: "#fff8d8",
    lip: "rgba(4,10,20,0.55)",
    scrub: "#102030",
    leftLit: "rgba(255,240,160,0.16)",
    rightShade: "rgba(4,10,20,0.34)",
    steel0: "#4a7890",
    steel1: "#244858",
    steel2: "#101820",
    steelHi: "#f8ffff",
    hazard: "#ffe066",
    underglow: "#00f0ff",
  },
};

export function resolveRockTheme(
  theme: string | undefined,
  operation?: number,
  levelId?: number,
): RockThemeKey {
  if (operation === 1 && levelId === 2) return "cave";
  if (operation === 1 && levelId === 8) return "hardpan";
  if (operation === 2) return "radio";
  if (operation === 3) return "glare";
  if (theme && theme in ROCK) return theme as RockThemeKey;
  return "dunes";
}

export function rockPalette(key: RockThemeKey): RockPalette {
  return ROCK[key] ?? ROCK.dunes;
}

/** Deterministic 0..1 from platform identity + salt. */
export function platRand(x: number, y: number, w: number, h: number, salt: number): number {
  let n =
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(w | 0, 1274126177) ^
    Math.imul(h | 0, 2246822519) ^
    Math.imul(salt | 0, 3266489917);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function crag(x: number, y: number, w: number, h: number, salt: number): number {
  return (platRand(x, y, w, h, salt) - 0.5) * 6;
}

export type MesaDrawOpts = {
  pal: RockPalette;
  visH: number;
  camX: number;
  viewW: number;
  form?: string;
  wrecked?: boolean;
};

function pathVerticalWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  visH: number,
  seedH: number,
) {
  const steps = Math.max(4, Math.min(18, Math.floor(visH / 18)));
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const yy = y + visH * t;
    const jag = i === steps ? 0 : crag(x, y, w, seedH, 40 + i);
    ctx.lineTo(x + w + jag, yy);
  }
  ctx.lineTo(x, y + visH);
  for (let i = steps - 1; i >= 1; i--) {
    const t = i / steps;
    const yy = y + visH * t;
    const jag = crag(x, y, w, seedH, 80 + i);
    ctx.lineTo(x + jag, yy);
  }
  ctx.closePath();
}

function drawScrub(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pal: RockPalette,
  scale: number,
) {
  ctx.save();
  ctx.strokeStyle = pal.scrub;
  ctx.fillStyle = pal.scrub;
  ctx.lineWidth = 1.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 3 * scale, y - 7 * scale);
  ctx.moveTo(x, y);
  ctx.lineTo(x + 1 * scale, y - 9 * scale);
  ctx.moveTo(x, y);
  ctx.lineTo(x + 4 * scale, y - 6 * scale);
  ctx.stroke();
  ctx.restore();
}

function drawEnergyCrack(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  pal: RockPalette,
  seedX: number,
  seedY: number,
  seedW: number,
  seedH: number,
  salt: number,
  len: number,
) {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const pts: { x: number; y: number }[] = [{ x: x0, y: y0 }];
  let cx = x0;
  let cy = y0;
  const segs = 4 + Math.floor(platRand(seedX, seedY, seedW, seedH, salt) * 3);
  for (let i = 0; i < segs; i++) {
    cx += (platRand(seedX, seedY, seedW, seedH, salt + 10 + i) - 0.45) * 10;
    cy += len / segs;
    pts.push({ x: cx, y: cy });
  }
  ctx.strokeStyle = pal.energy;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(pts[0]!.x, pts[0]!.y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i]!.x, pts[i]!.y);
  ctx.stroke();
  ctx.globalAlpha = 0.95;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(pts[0]!.x, pts[0]!.y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i]!.x, pts[i]!.y);
  ctx.stroke();
  ctx.restore();
}

/** Solid sandstone / biome mesa with straight vertical cliff walls. */
export function drawVerticalMesa(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: MesaDrawOpts,
) {
  const { pal, visH, camX, viewW } = opts;
  const crust = Math.min(24, Math.max(20, 22));
  const visL = camX - 56;
  const visR = camX + viewW + 56;
  const detailL = Math.max(x, visL);
  const detailR = Math.min(x + w, visR);

  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.38)";
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + visH + 6, Math.min(w * 0.42, 220), 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  pathVerticalWall(ctx, x, y, w, visH, h);
  ctx.save();
  ctx.clip();

  const body = ctx.createLinearGradient(x, y, x, y + visH);
  body.addColorStop(0, pal.body0);
  body.addColorStop(0.28, pal.body1);
  body.addColorStop(0.62, pal.body2);
  body.addColorStop(1, pal.body3);
  ctx.fillStyle = body;
  ctx.fillRect(x - 8, y, w + 16, visH + 4);

  const lit = ctx.createLinearGradient(x, y, x + w, y);
  lit.addColorStop(0, pal.leftLit);
  lit.addColorStop(0.22, "rgba(255,255,255,0)");
  lit.addColorStop(0.78, "rgba(0,0,0,0)");
  lit.addColorStop(1, pal.rightShade);
  ctx.fillStyle = lit;
  ctx.fillRect(x - 8, y, w + 16, visH + 4);

  // Horizontal strata — thin seeded seams, camera-clipped on wide floors
  const strataCount = Math.max(3, Math.min(8, Math.floor((visH - crust) / 22)));
  for (let i = 0; i < strataCount; i++) {
    const sy = y + crust + 10 + i * ((visH - crust - 18) / strataCount);
    const wave = (platRand(x, y, w, h, 200 + i) - 0.5) * 4;
    ctx.strokeStyle = i % 2 === 0 ? pal.strataDark : pal.strata;
    ctx.lineWidth = i % 3 === 0 ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.moveTo(detailL - 8, sy);
    const span = Math.max(24, detailR - detailL);
    const segs = Math.max(2, Math.ceil(span / 56));
    for (let s = 0; s <= segs; s++) {
      const sx = detailL + (span * s) / segs;
      const oy = Math.sin(s * 1.5 + i + platRand(x, y, w, h, 210 + i) * 6) * 2.4 + wave;
      ctx.lineTo(sx, sy + oy);
    }
    ctx.stroke();
  }

  // Angular rock facets
  const facets = Math.max(3, Math.min(9, Math.floor(w / 64) + 2));
  for (let i = 0; i < facets; i++) {
    const fx = x + 10 + platRand(x, y, w, h, 300 + i) * Math.max(8, w - 36);
    if (fx < visL - 20 || fx > visR + 20) continue;
    const fy = y + crust + 12 + platRand(x, y, w, h, 320 + i) * Math.max(12, visH - crust - 32);
    const fw = 16 + platRand(x, y, w, h, 340 + i) * 26;
    const fh = 12 + platRand(x, y, w, h, 360 + i) * 20;
    ctx.fillStyle = i % 2 === 0 ? pal.facetLo : pal.facetHi;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + fw, fy + fh * 0.18);
    ctx.lineTo(fx + fw * 0.72, fy + fh);
    ctx.lineTo(fx - fw * 0.18, fy + fh * 0.68);
    ctx.closePath();
    ctx.fill();
  }

  // Vertical dark cracks
  const cracks = Math.max(1, Math.min(6, Math.floor(w / 90) + 1));
  ctx.strokeStyle = pal.crack;
  ctx.lineWidth = 1.8;
  ctx.lineJoin = "miter";
  for (let i = 0; i < cracks; i++) {
    const cx = x + 16 + platRand(x, y, w, h, 400 + i) * Math.max(8, w - 32);
    if (cx < visL - 8 || cx > visR + 8) continue;
    const top = y + crust + 4 + platRand(x, y, w, h, 420 + i) * 18;
    const bot = Math.min(y + visH - 8, top + 28 + platRand(x, y, w, h, 440 + i) * (visH * 0.45));
    ctx.beginPath();
    ctx.moveTo(cx, top);
    ctx.lineTo(cx + (platRand(x, y, w, h, 460 + i) - 0.5) * 8, (top + bot) * 0.5);
    ctx.lineTo(cx + (platRand(x, y, w, h, 480 + i) - 0.5) * 10, bot);
    ctx.stroke();
  }

  // Theme-accent energy cracks
  const bolts = Math.max(1, Math.min(4, Math.floor(w / 140) + 1));
  for (let i = 0; i < bolts; i++) {
    const bx = x + 20 + platRand(x, y, w, h, 500 + i) * Math.max(8, w - 40);
    if (bx < visL - 8 || bx > visR + 8) continue;
    const by = y + crust + 12 + platRand(x, y, w, h, 520 + i) * 24;
    const len = 22 + platRand(x, y, w, h, 540 + i) * Math.min(48, visH * 0.28);
    drawEnergyCrack(ctx, bx, by, pal, x, y, w, h, 560 + i * 17, len);
  }

  if (opts.wrecked) {
    ctx.strokeStyle = pal.crack;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + crust + 6);
    ctx.lineTo(x + w * 0.55, y + visH * 0.62);
    ctx.lineTo(x + w - 10, y + visH - 10);
    ctx.stroke();
  }

  // Chunky beveled crust cap
  const crustGrad = ctx.createLinearGradient(x, y, x, y + crust);
  crustGrad.addColorStop(0, pal.crust0);
  crustGrad.addColorStop(0.45, pal.crust1);
  crustGrad.addColorStop(1, pal.crust2);
  ctx.fillStyle = crustGrad;
  ctx.fillRect(x - 6, y, w + 12, crust);

  // Stepped stone blocks along the walk crust
  let bx = x - 4;
  let bi = 0;
  while (bx < x + w + 4) {
    const bw = 18 + platRand(x, y, w, h, 600 + bi) * 16;
    const step = platRand(x, y, w, h, 620 + bi) > 0.62 ? 3 : 0;
    if (bx + bw > visL && bx < visR) {
      ctx.fillStyle = bi % 2 === 0 ? pal.crust1 : pal.crust2;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(bx, y + 3 + step, bw - 2, crust - 6 - step);
      ctx.globalAlpha = 1;
      ctx.fillStyle = pal.crust0;
      ctx.fillRect(bx + 1, y + 2 + step, Math.max(4, bw - 6), 3);
      ctx.fillStyle = pal.crustSeam;
      ctx.fillRect(bx + bw - 2, y + 2, 2, crust - 3);
    }
    bx += bw;
    bi += 1;
    if (bi > 480) break;
  }

  ctx.fillStyle = pal.rim;
  ctx.fillRect(x, y, w, 3);
  ctx.fillStyle = pal.lip;
  ctx.fillRect(x - 4, y + crust - 3, w + 8, 4);
  ctx.restore();

  // Outline + left/right depth
  pathVerticalWall(ctx, x, y, w, visH, h);
  ctx.strokeStyle = "rgba(8,4,10,0.7)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = pal.leftLit;
  ctx.fillRect(x + 1, y + crust, 4, visH - crust);
  ctx.fillStyle = pal.rightShade;
  ctx.fillRect(x + w - 5, y + crust, 4, visH - crust);

  // Occasional scrub / debris on the crust
  const tufts = Math.max(1, Math.min(5, Math.floor(w / 80)));
  for (let i = 0; i < tufts; i++) {
    if (platRand(x, y, w, h, 700 + i) < 0.38) continue;
    const tx = x + 14 + platRand(x, y, w, h, 720 + i) * Math.max(8, w - 28);
    if (tx < visL || tx > visR) continue;
    drawScrub(ctx, tx, y + 1, pal, 0.85 + platRand(x, y, w, h, 740 + i) * 0.4);
  }
}

function drawSteelPylon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  top: number,
  bottom: number,
  pal: RockPalette,
  anchored: boolean,
) {
  const pw = 32;
  const x = cx - pw * 0.5;
  const h = Math.max(18, bottom - top);
  const body = ctx.createLinearGradient(x, top, x + pw, top);
  body.addColorStop(0, pal.steelHi);
  body.addColorStop(0.18, pal.steel0);
  body.addColorStop(0.55, pal.steel1);
  body.addColorStop(1, pal.steel2);
  ctx.fillStyle = body;
  ctx.fillRect(x, top, pw, h);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(x + 2, top, 4, h);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(x + pw - 6, top, 5, h);
  // Neon core
  ctx.fillStyle = pal.underglow;
  ctx.globalAlpha = 0.9;
  ctx.fillRect(cx - 2, top + 6, 4, h - 14);
  ctx.globalAlpha = 0.28;
  ctx.fillRect(cx - 5, top + 6, 10, h - 14);
  ctx.globalAlpha = 1;
  // Panel seams
  ctx.strokeStyle = "rgba(0,0,0,0.45)";
  ctx.lineWidth = 1.5;
  for (let yy = top + 16; yy < top + h - 12; yy += 18) {
    ctx.beginPath();
    ctx.moveTo(x + 3, yy);
    ctx.lineTo(x + pw - 3, yy);
    ctx.stroke();
  }
  // Anchor foot only when the pylon actually lands on solid ground.
  if (anchored) {
    ctx.fillStyle = pal.steel1;
    ctx.fillRect(x - 8, bottom - 10, pw + 16, 10);
    ctx.fillStyle = pal.steel0;
    ctx.fillRect(x - 6, bottom - 10, pw + 12, 4);
    ctx.fillStyle = pal.underglow;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(x - 4, bottom - 4, pw + 8, 2);
    ctx.globalAlpha = 1;
  }
}

type SolidRect = { x: number; y: number; w: number; h: number; kind: string; gone?: boolean };

/** Nearest solid top directly under a pylon, or null over an open pit. */
function solidTopUnder(px: number, deckBot: number, solids: SolidRect[]): number | null {
  let best: number | null = null;
  for (const p of solids) {
    if (p.gone) continue;
    if (p.kind !== "solid") continue;
    if (px < p.x || px > p.x + p.w) continue;
    if (p.y < deckBot + 2) continue;
    if (best == null || p.y < best) best = p.y;
  }
  return best;
}

function drawBrace(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  pal: RockPalette,
) {
  ctx.save();
  ctx.strokeStyle = pal.steel0;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.strokeStyle = pal.steelHi;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0 - 1);
  ctx.lineTo(x1, y1 - 1);
  ctx.stroke();
  ctx.restore();
}

function drawHazardChevrons(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 10, y + 8, w - 20, h - 16);
  ctx.clip();
  ctx.fillStyle = color;
  const step = 22;
  for (let i = -1; i < w / step + 2; i++) {
    const sx = x + 8 + i * step;
    ctx.beginPath();
    ctx.moveTo(sx, y + h - 10);
    ctx.lineTo(sx + 10, y + 10);
    ctx.lineTo(sx + 18, y + 10);
    ctx.lineTo(sx + 8, y + h - 10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export type GantryDrawOpts = {
  pal: RockPalette;
  floorY: number;
  camX: number;
  camY: number;
  viewW: number;
  viewH: number;
  solids: SolidRect[];
};

/** Chunky 36px industrial one-way gantry with pylons, braces, hazard chevrons. */
export function drawOnewayGantry(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  opts: GantryDrawOpts,
) {
  const { pal } = opts;
  const deckH = 36;
  const deckBot = y + deckH;
  const pylons = w < 150 ? [x + w * 0.5] : [x + w * 0.28, x + w * 0.72];
  const viewBottom = opts.camY + opts.viewH;

  ctx.save();
  for (const px of pylons) {
    const land = solidTopUnder(px, deckBot, opts.solids);
    const anchored = land != null;
    // Pit pylons run past the bottom of the visible playfield. Grounded pylons
    // stop on the solid top and keep the anchor foot.
    const pylonBot = anchored
      ? Math.max(deckBot + 28, land + 8)
      : Math.max(deckBot + 28, viewBottom + 64);
    drawSteelPylon(ctx, px, deckBot - 2, pylonBot, pal, anchored);
    drawBrace(ctx, px - 10, deckBot + 28, x + 10, deckBot, pal);
    drawBrace(ctx, px + 10, deckBot + 28, x + w - 10, deckBot, pal);
  }

  // Deck body
  const steel = ctx.createLinearGradient(x, y, x, y + deckH);
  steel.addColorStop(0, pal.steel0);
  steel.addColorStop(0.35, pal.steel1);
  steel.addColorStop(1, pal.steel2);
  ctx.fillStyle = steel;
  ctx.fillRect(x, y, w, deckH);

  // Recessed hazard band
  ctx.fillStyle = "rgba(8,8,12,0.55)";
  ctx.fillRect(x + 8, y + 8, w - 16, deckH - 16);
  drawHazardChevrons(ctx, x, y, w, deckH, pal.hazard);

  // Bright top steel bevel
  ctx.fillStyle = pal.steelHi;
  ctx.fillRect(x, y, w, 5);
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.fillRect(x + 2, y + 1, w - 4, 2);

  // End caps
  ctx.fillStyle = pal.steel0;
  ctx.fillRect(x, y, 8, deckH);
  ctx.fillRect(x + w - 8, y, 8, deckH);
  ctx.fillStyle = pal.steelHi;
  ctx.fillRect(x + 1, y + 1, 3, deckH - 2);
  ctx.fillStyle = pal.steel2;
  ctx.fillRect(x + w - 4, y + 1, 3, deckH - 2);

  // Neon under-rail
  ctx.fillStyle = pal.underglow;
  ctx.globalAlpha = 0.95;
  ctx.fillRect(x + 2, y + deckH - 4, w - 4, 3);
  ctx.globalAlpha = 0.28;
  ctx.fillRect(x, y + deckH - 7, w, 8);
  ctx.globalAlpha = 1;

  ctx.strokeStyle = "rgba(0,0,0,0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, deckH - 1);
  ctx.restore();
}

/** Crumbling sandstone chunks — same vertical-wall language, still drops on timer. */
export function drawCrumbleMesa(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: RockPalette,
  k: number,
  camX: number,
  viewW: number,
) {
  const drop = k * k * 36;
  ctx.save();
  ctx.translate(0, drop);
  ctx.globalAlpha = 1 - k * 0.35;
  const chunks = 3;
  for (let i = 0; i < chunks; i++) {
    const cw = w / chunks;
    const tilt = (i - 1) * k * 0.35;
    ctx.save();
    ctx.translate(x + cw * (i + 0.5), y);
    ctx.rotate(tilt);
    drawVerticalMesa(ctx, -cw * 0.5, 0, cw - 2, Math.max(h, 28), {
      pal,
      visH: Math.max(h + 18, 52),
      camX: camX - (x + cw * (i + 0.5)),
      viewW,
      wrecked: true,
    });
    ctx.restore();
  }
  ctx.restore();
  if (k > 0.05) {
    ctx.save();
    ctx.fillStyle = pal.crust2;
    ctx.globalAlpha = 0.35 * (1 - k);
    for (let i = 0; i < 4; i++) {
      const px = x + w * (0.2 + i * 0.2);
      const py = y - 8 - k * (12 + i * 6);
      ctx.beginPath();
      ctx.ellipse(px, py, 8 + k * 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

/** Moving industrial rail — chunky steel deck with neon lip and thruster glow. */
export function drawMovingGantry(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  pal: RockPalette,
  dir: number,
  pulse: number,
) {
  const deckH = 34;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.fillRect(x + 6, y + deckH, w - 10, 6);

  const steel = ctx.createLinearGradient(x, y, x, y + deckH);
  steel.addColorStop(0, pal.steel0);
  steel.addColorStop(0.4, pal.steel1);
  steel.addColorStop(1, pal.steel2);
  ctx.fillStyle = steel;
  ctx.fillRect(x, y, w, deckH);

  const panels = Math.max(2, Math.floor(w / 28));
  for (let i = 0; i < panels; i++) {
    const px = x + 8 + i * ((w - 16) / panels);
    const pw = (w - 16) / panels - 4;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.22)";
    ctx.fillRect(px, y + 10, pw, deckH - 18);
    ctx.fillStyle = pal.steelHi;
    ctx.fillRect(px + 3, y + 13, 3, 3);
    ctx.fillRect(px + pw - 6, y + 13, 3, 3);
  }

  ctx.fillStyle = pal.steelHi;
  ctx.fillRect(x, y, w, 5);
  ctx.fillStyle = pal.underglow;
  ctx.globalAlpha = 0.55 + pulse * 0.35;
  ctx.fillRect(x + 2, y + deckH - 4, w - 4, 3);
  ctx.globalAlpha = 1;

  // Direction chevrons
  ctx.fillStyle = pal.hazard;
  const cx = dir >= 0 ? x + w - 22 : x + 10;
  ctx.beginPath();
  if (dir >= 0) {
    ctx.moveTo(cx, y + 12);
    ctx.lineTo(cx + 12, y + deckH * 0.5);
    ctx.lineTo(cx, y + deckH - 12);
  } else {
    ctx.moveTo(cx + 12, y + 12);
    ctx.lineTo(cx, y + deckH * 0.5);
    ctx.lineTo(cx + 12, y + deckH - 12);
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = pal.steel0;
  ctx.fillRect(x, y, 7, deckH);
  ctx.fillRect(x + w - 7, y, 7, deckH);
  ctx.strokeStyle = "rgba(0,0,0,0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, deckH - 1);
  ctx.restore();
}

/** Conveyor belt with chunky housing, rollers, and scrolling treads. */
export function drawConveyorDeck(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  pal: RockPalette,
  dir: number,
  scroll: number,
) {
  const hh = 34;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.42)";
  ctx.fillRect(x + 6, y + hh, w - 12, 6);

  const steel = ctx.createLinearGradient(x, y, x, y + hh);
  steel.addColorStop(0, pal.steel0);
  steel.addColorStop(0.45, pal.steel1);
  steel.addColorStop(1, pal.steel2);
  ctx.fillStyle = steel;
  ctx.fillRect(x, y, w, hh);

  ctx.fillStyle = pal.steelHi;
  ctx.fillRect(x, y, w, 4);

  // End rollers
  for (const rx of [x + 14, x + w - 14]) {
    ctx.fillStyle = pal.steel2;
    ctx.beginPath();
    ctx.arc(rx, y + hh * 0.52, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.steelHi;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = pal.underglow;
    ctx.beginPath();
    ctx.arc(rx, y + hh * 0.52, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 24, y + 7, w - 48, hh - 14);
  ctx.clip();
  ctx.fillStyle = "#12100e";
  ctx.fillRect(x + 24, y + 7, w - 48, hh - 14);
  for (let i = -2; i < w / 16 + 3; i++) {
    ctx.fillStyle = i % 2 === 0 ? pal.steel0 : pal.steel2;
    ctx.fillRect(x + i * 16 + scroll, y + 8, 9, hh - 16);
  }
  ctx.restore();

  // Direction ticks
  ctx.fillStyle = pal.hazard;
  const n = Math.max(2, Math.floor(w / 48));
  for (let i = 0; i < n; i++) {
    const cx = x + 28 + ((w - 56) / n) * i + ((scroll * dir + 200) % 12);
    ctx.beginPath();
    ctx.moveTo(cx, y + hh - 10);
    ctx.lineTo(cx + 7 * dir, y + hh * 0.5);
    ctx.lineTo(cx, y + 10);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = pal.underglow;
  ctx.globalAlpha = 0.85;
  ctx.fillRect(x + 2, y + hh - 4, w - 4, 3);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = "rgba(0,0,0,0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, hh - 1);
  ctx.restore();
}

export function mesaVisualHeight(
  y: number,
  h: number,
  floorY: number,
  theme: RockThemeKey,
  form?: string,
): number {
  const canyon = theme === "dunes" || theme === "spikes" || theme === "storm" || theme === "cave" || theme === "hardpan";
  const gap = floorY - (y + h);
  const grounded = h >= 180 || (canyon && gap > -24 && gap < 280 && y + 12 < floorY);
  let visH = Math.max(h + 36, form === "pillar" ? 96 : 88);
  if (form === "mesa" || form === "slab" || !form) visH = Math.max(visH, h + 48, 108);
  if (grounded) visH = Math.max(visH, floorY + 22 - y);
  if (h >= 180) visH = Math.max(visH, h + 8);
  return visH;
}

export function drawBlinkLedge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  pal: RockPalette,
  solid: boolean,
  telegraph: boolean,
  time: number,
) {
  ctx.save();
  const flash = telegraph ? 0.45 + Math.sin(time * 22) * 0.45 : 1;
  ctx.globalAlpha = solid ? (telegraph ? 0.55 + flash * 0.35 : 1) : 0.18;
  const steel = ctx.createLinearGradient(x, y, x, y + 28);
  steel.addColorStop(0, pal.steel0);
  steel.addColorStop(1, pal.steel2);
  ctx.fillStyle = steel;
  ctx.fillRect(x, y, w, 28);
  ctx.strokeStyle = telegraph ? "#ffe066" : pal.underglow;
  ctx.lineWidth = telegraph ? 3 : 2;
  ctx.shadowColor = telegraph ? "#ffe066" : pal.underglow;
  ctx.shadowBlur = telegraph ? 16 : 8;
  ctx.strokeRect(x, y, w, 28);
  ctx.fillStyle = pal.steelHi;
  ctx.fillRect(x, y, w, 4);
  ctx.restore();
}

export function drawUpdraftColumn(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  time: number,
  neon: string,
) {
  ctx.save();
  const g = ctx.createLinearGradient(x, y + h, x, y);
  g.addColorStop(0, "rgba(0,240,255,0.04)");
  g.addColorStop(0.5, "rgba(126,249,255,0.16)");
  g.addColorStop(1, "rgba(255,255,255,0.08)");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = neon;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.globalAlpha = 0.85;
  for (let i = 0; i < 10; i++) {
    const px = x + 8 + ((i * 37) % Math.max(12, w - 16));
    const py = y + h - ((time * 90 + i * 46) % h);
    ctx.fillStyle = i % 2 ? "#ffffff" : neon;
    ctx.beginPath();
    ctx.moveTo(px, py + 10);
    ctx.lineTo(px + 4, py);
    ctx.lineTo(px + 8, py + 10);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCrateCover(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: RockPalette,
) {
  ctx.save();
  ctx.fillStyle = pal.steel1;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = pal.hazard;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.strokeStyle = pal.steelHi;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 6);
  ctx.lineTo(x + w - 6, y + h - 6);
  ctx.moveTo(x + w - 6, y + 6);
  ctx.lineTo(x + 6, y + h - 6);
  ctx.stroke();
  ctx.fillStyle = pal.steelHi;
  ctx.fillRect(x, y, w, 4);
  ctx.restore();
}

export function drawPerchSwitch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  active: boolean,
) {
  ctx.save();
  ctx.fillStyle = active ? "#143820" : "#071820";
  ctx.strokeStyle = active ? "#39ff9a" : "#00f0ff";
  ctx.lineWidth = 2;
  ctx.shadowColor = ctx.strokeStyle;
  ctx.shadowBlur = 12;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = ctx.strokeStyle;
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(active ? "LIVE" : "SHOOT", x + w * 0.5, y + h * 0.68);
  ctx.restore();
}
