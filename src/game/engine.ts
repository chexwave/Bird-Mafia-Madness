import { asset } from "./asset";
import { gameAudio, weaponSfx } from "./audio";
import {
  GOBLIN_JUMP_VERTICAL_SRC,
  HERO_ACTIONS,
  HERO_SHEET_SRC,
  applyHeroJumpTransform,
  drawHeroActionFrame,
  drawHeroActionFrameLocal,
  heroCellToWorld,
  heroDrawPose,
  heroImgKey,
  heroJumpPivot,
  heroMuzzleWorld,
  heroSoleFrameAnchor,
  type HeroAction,
} from "./heroSprites";
import {
  drawGrokFlameEmbers,
  drawGrokJumpFlamesLocal,
  grokFlameMode,
} from "./jetFlames";
import { CAMPAIGN } from "./campaign";
import { input } from "./input";
import {
  CHAOS_META,
  POWER_META,
  SLOT_SEEDS,
  grantLevelChaos,
  hasLevelChaos,
  hexesReady,
  loadSave,
  markCleared,
  bossArmed,
  opOfLevel,
  passivesFrom,
  seedForLevel,
  slotOfLevel,
  unlockPower,
  type ChaosId,
  type PowerKind,
  type SaveData,
} from "./progression";
import { cageCheer, cagePartBeat, chaosBeat, collectBeat, formatRadio, neonBeat } from "./narrative";
import { HEX_CARD } from "./deployCards";
import { ParticleSystem } from "./particles";
import {
  drawBlinkLedge,
  drawConveyorDeck,
  drawCrateCover,
  drawCrumbleMesa,
  drawLiftGuideRail,
  drawMovingGantry,
  drawOnewayGantry,
  drawPerchSwitch,
  drawUpdraftColumn,
  drawVerticalMesa,
  mesaVisualHeight,
  resolveRockTheme,
  rockPalette,
} from "./platformArt";
import { SEED_SIZE } from "./types";
import { drawWaveAPlatform } from "./renderer";
import { drawWaveBPlatform } from "./waveBRender";
import { drawWaveCPlatform, drawWarpTethers } from "./waveCRender";
import {
  EQ_BPM,
  HOLO_SHOT_RANGE,
  HOLO_SHIELD_RANGE,
  HOLO_SOLID,
  HONEY_CARAMEL,
  MIRROR_DMG_BONUS,
  MIRROR_RICOCHET_CAP,
  PRISM_CHARGE_MAX,
  PRISM_DECAY,
  ZIP_GRAB,
  ZIP_SPEED,
  distToZip,
  eqWave,
  holoSolid,
  honeyCaramelized,
  SLOPE_STEP,
  isHoneyWall,
  isSlopeKind,
  nearRect,
  prismBounceVy,
  waveASurfaceY,
  reflectShot,
  zipLength,
  zipPoint,
  zipTangent,
} from "./waveA";
import {
  GRAV_FLIP_GRAB,
  POLARITY_FLIP,
  POLARITY_SPEED,
  SEESAW_CATAPULT,
  SEESAW_MAX,
  SEESAW_RETURN,
  SEESAW_TILT_RATE,
  SLOPE_STEP_B,
  BARGE_BOB,
  beltDir,
  droneWorld,
  geyserPhase,
  geyserY,
  isWaveBKind,
  isWaveBSlopeKind,
  nearBelt,
  surfaceY,
} from "./waveB";
import {
  SLOPE_STEP_C,
  WARP_COOLDOWN,
  findPortalPartner,
  isWaveCKind,
  isWaveCSlopeKind,
  portalColor,
  portalPairValid,
  warpExitPose,
} from "./waveC";
import type {
  Bird,
  BossState,
  CharacterId,
  Coin,
  HazardEvent,
  HudState,
  Laser,
  LevelDef,
  Platform,
  PowerSeed,
  Rect,
  WeaponId,
  AmmoPickup,
  SupplyPad,
} from "./types";
import { snapCheckpointsToSurfaces } from "./checkpointSnap";
import {
  archetypeOf,
  isFlockKind,
  kindsForSlot,
  maxConcurrentAggro,
  type EnemyId,
} from "./enemyRoster";
import { expandMiniFlocks, formationOffset, isFlockFollower } from "./enemies";
import { drawEnemyAfterimage, drawEnemySprite, loadEnemySprites } from "./enemySprites";
import {
  HITSTOP_HEAVY,
  HITSTOP_KO,
  HITSTOP_PHASE,
  WHITE_FLASH,
  STOMP_STUN,
  STOMP_BOUNCE,
  OVERDRIVE_TIME,
  HEAT_PER_HIT,
  HEAT_PER_STOMP,
  HEAT_PER_BREAK,
  HEAT_PER_REFLECT,
  perfectShieldWindow,
  reflectDamageMul,
  heatMultiplier,
  isHeavyHit,
  weaponCounter,
  stompDamage,
  dropBoost,
  formatDamage,
  type FloatPop,
  type BurstRing,
} from "./combat";

const LEVELS = CAMPAIGN;

/** Neon Chaos edge cycle — full synthwave palette, not just player accents */
const NEON_CHAOS = ["#ff2bd6", "#00f0ff", "#ffcc33", "#39ff9a", "#c77dff", "#ff9f43", "#ff4466", "#7ef9ff"];

/** ART v10 stamp is DEV ONLY — prod playfield stays clean. */
function isBmmDebug(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (window.localStorage?.getItem("bmmDebug") === "1") return true;
  } catch {
    /* private mode */
  }
  try {
    return new URLSearchParams(window.location.search).get("debug") === "1";
  } catch {
    return false;
  }
}

function hexA(hex: string, a: number): string {
  const h = hex.replace("#", "").slice(0, 6);
  const aa = Math.round(Math.max(0, Math.min(1, a)) * 255)
    .toString(16)
    .padStart(2, "0");
  return `#${h}${aa}`;
}

let VIEW_W = 960;
let VIEW_H = 720;

/** Larger, wider player for readability */
const PLAYER_W = 84;
const PLAYER_H = 86;
const HIT_OX = 16;
const HIT_OY = 12;
const HIT_W = 50;
/** Must reach sprite feet (PLAYER_H - HIT_OY) so ground snap keeps AABB contact */
const HIT_H = PLAYER_H - HIT_OY; // 74 — was 70 (4px gap → grounded flicker)
const GROUND_SKIN = 6;
const BIRD_SCALE = 1.5;
const FIXED_DT = 1 / 60;
/** Bounce pads must clear at least 5 body heights (asymmetric rise gravity 1400). */
const GRAV_UP = 1400;
const GRAV_DOWN = 2200;
const SPRING_HEIGHT = PLAYER_H * 5;
const SPRING_VY = -Math.sqrt(2 * GRAV_UP * SPRING_HEIGHT) * 1.1;

const WEAPONS: Record<
  WeaponId,
  {
    name: string;
    cost: number;
    dmg: number;
    speed: number;
    cooldown: number;
    spread: number;
    stamina: number;
    pattern: "line" | "beam" | "fan" | "seek" | "charge" | "nova" | "bounce";
  }
> = {
  pulse: { name: "Pulse", cost: 1, dmg: 1, speed: 520, cooldown: 0.18, spread: 0, stamina: 4, pattern: "line" },
  beam: { name: "Beam", cost: 2, dmg: 2, speed: 780, cooldown: 0.32, spread: 0, stamina: 10, pattern: "beam" },
  spread: { name: "Spread", cost: 3, dmg: 1, speed: 480, cooldown: 0.4, spread: 3, stamina: 14, pattern: "fan" },
  homing: { name: "Homing", cost: 2, dmg: 2, speed: 340, cooldown: 0.35, spread: 0, stamina: 8, pattern: "seek" },
  charge: { name: "Charge", cost: 3, dmg: 4, speed: 900, cooldown: 0.15, spread: 0, stamina: 16, pattern: "charge" },
  nova: { name: "Nova", cost: 4, dmg: 2, speed: 280, cooldown: 0.55, spread: 8, stamina: 18, pattern: "nova" },
  ricochet: { name: "Prism", cost: 2, dmg: 2, speed: 520, cooldown: 0.28, spread: 0, stamina: 10, pattern: "bounce" },
};

const WEAPON_ORDER: WeaponId[] = [
  "homing",
  "pulse",
  "beam",
  "spread",
  "charge",
  "nova",
  "ricochet",
];

function aabb(a: Rect, b: Rect) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith("blob:")) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src.startsWith("/sprites") || src.startsWith("/assets") ? asset(src) : src;
  });
}

/** Probe first so a missing Wave C plate does not spam the console with 404s. */
async function loadImageIfPresent(src: string): Promise<HTMLImageElement | null> {
  const url = src.startsWith("/sprites") || src.startsWith("/assets") ? asset(src) : src;
  try {
    const res = await fetch(url, { method: "GET" });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (blob.size < 32) return null;
    const obj = URL.createObjectURL(blob);
    try {
      return await loadImage(obj);
    } finally {
      URL.revokeObjectURL(obj);
    }
  } catch {
    return null;
  }
}

function isStudioChroma(r: number, g: number, b: number, a: number) {
  if (a < 10) return true;
  if (g > 220 && r < 50 && b < 50) return true;
  // classic #FF00FF
  if (r > 190 && b > 170 && g < 110) return true;
  // live sheets: rose plate ~ (176–221, 24–40, 110–153), not hot magenta
  if (r > 140 && g < 90 && b > 70 && r - g > 70 && b - g > 30) return true;
  return false;
}

type FrameBox = { sx: number; sy: number; sw: number; sh: number };

function prepHeroSheet(img: HTMLImageElement, cols = 2, rows = 2): {
  canvas: HTMLCanvasElement;
  frames: FrameBox[];
} {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, img.naturalWidth || img.width);
  canvas.height = Math.max(1, img.naturalHeight || img.height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { canvas, frames: [] };
  ctx.drawImage(img, 0, 0);
  const w = canvas.width;
  const h = canvas.height;
  let data: ImageData;
  try {
    data = ctx.getImageData(0, 0, w, h);
  } catch {
    return { canvas, frames: [] };
  }
  const px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    if (isStudioChroma(px[i], px[i + 1], px[i + 2], px[i + 3])) {
      px[i] = 0; px[i + 1] = 0; px[i + 2] = 0; px[i + 3] = 0;
    }
  }
  ctx.putImageData(data, 0, 0);
  const fw = w / cols;
  const fh = h / rows;
  const frames: FrameBox[] = [];
  for (let f = 0; f < cols * rows; f++) {
    const col = f % cols;
    const row = Math.floor(f / cols);
    const x0 = Math.floor(col * fw);
    const y0 = Math.floor(row * fh);
    const x1 = Math.floor(x0 + fw);
    const y1 = Math.floor(y0 + fh);
    let minX = x1, minY = y1, maxX = x0, maxY = y0;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        if (px[(y * w + x) * 4 + 3] > 12) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) {
      frames.push({ sx: x0, sy: y0, sw: fw, sh: fh });
      continue;
    }
    const padX = Math.max(2, (maxX - minX) * 0.08);
    const padY = Math.max(2, (maxY - minY) * 0.06);
    const sx = Math.max(x0, minX - padX);
    const sy = Math.max(y0, minY - padY);
    const sw = Math.min(x1, maxX + padX + 1) - sx;
    const sh = Math.min(y1, maxY + padY + 1) - sy;
    frames.push({ sx, sy, sw, sh });
  }
  return { canvas, frames };
}

export type EngineCallbacks = {
  onHud: (hud: HudState) => void;
  onScreen: (screen: "playing" | "dead" | "win" | "paused") => void;
};

export class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  private running = false;
  private raf = 0;
  private acc = 0;
  private last = 0;
  private character: CharacterId = "grok";
  private levelIdx = 0;
  private level!: LevelDef;
  private platforms: Platform[] = [];
  private coins: Coin[] = [];
  private birds: Bird[] = [];
  private ammoPickups: AmmoPickup[] = [];
  private supplyPads: SupplyPad[] = [];
  private lasers: Laser[] = [];
  private fx = new ParticleSystem();
  private powerSeeds: PowerSeed[] = [];
  private hazard: HazardEvent | null = null;
  private hazardTimer = 0;
  private lightningBolts: { x: number; warn: number; struck: boolean }[] = [];

  private px = 0;
  private py = 0;
  private pvx = 0;
  private pvy = 0;
  private facing = 1;
  private grounded = false;
  private wasGrounded = false;
  private coyote = 0;
  private jumpBuf = 0;
  private jumpsLeft = 2;
  private anim = 0;
  private frame = 0;
  private fireCd = 0;
  private invuln = 0;
  private hurtFlash = 0;
  private platformRideVx = 0;
  private platformRideVy = 0;
  private dropLock = 0;
  private downHeld = false;
  private ridingId: number | null = null;
  /** Wave A: zip-cable grind */
  private grindId: number | null = null;
  private grindT = 0;
  private grindDir = 1;
  /** Wave A: honey wall-slide */
  private honeySlide = 0;
  private honeyWallNx = 0;
  private standHoney: Platform | null = null;
  /** Wave B: inverted gravity on magnetic catwalks. */
  private gravFlip = false;
  private flipRail: Platform | null = null;
  private shieldWas = false;
  /** Wave C: remaining seconds before a Warp-Portal rim can fire again. */
  private warpCd = 0;

  /** Phase 3 juice */
  private chromPulse = 0;
  private powerPulse = 0;
  private slowMo = 0;
  private chaosEdge = 0;
  private vignetteBoost = 0;
  private homingBurst = 0;
  private overloadT = 0;
  private rapidT = 0;
  private zapperT = 0;
  private bossSeedCd = 0;
  private radio = "";
  private muteOpenRadio = false;
  private lastChaos: ChaosId | undefined;
  private chaosGem: {
    x: number;
    y: number;
    w: number;
    h: number;
    collected: boolean;
    bob: number;
    id: ChaosId;
    neon?: boolean;
  } | null = null;
  private neonAmp = 0;
  private cageSlide = 0;
  private donEnter = 0;
  private plateBuf: HTMLCanvasElement | null = null;
  private save: SaveData = loadSave();
  private passives = passivesFrom(loadSave(), false);

  private score = 0;
  private coinCount = 0;
  private health = 100;
  private maxHealth = 100;
  private stamina = 100;
  private maxStamina = 100;
  private ammo = 24;
  private maxAmmo = 40;
  private weapon: WeaponId = "homing";
  private lives = 3;
  private checkpointId: string | null = null;
  private spawnX = 0;
  private spawnY = 0;
  /** Seconds of fall-death immunity after spawn/respawn */
  private spawnProtect = 0;
  private camX = 0;
  private camY = 0;
  private shake = 0;
  private time = 0;
  private paused = false;
  private won = false;
  private dead = false;
  private beamActive = 0;
  private keepProgress = false;
  /** Max hold-time seconds */
  private maxShield = 5;
  /** Current shield energy in seconds of hold */
  private shield = 5;
  private shielding = false;
  private shieldRegenAcc = 0;
  /** Grok jetpack / Goblin multi-jump state */
  private airJumpsUsed = 0;
  private jetpacking = false;
  private honeySlideWas = 0;
  private geyserRiseKey: string | null = null;
  private shieldAudioOn = false;
  private shieldHitCd = 0;
  /** Seconds since Shield was raised this hold. Perfect Reflect uses this window. */
  private shieldAge = 99;
  private hitstopFrames = 0;
  private birdUid = 1;
  private heatCombo = 0;
  private heat = 0;
  private overdriveT = 0;
  private heatReady = false;
  private pops: FloatPop[] = [];
  private burstRings: BurstRing[] = [];
  /** Ignore jump-cut / jetpack so a bounce pad can finish its arc */
  private springLock = 0;
  private jumpRings: { x: number; y: number; life: number; max: number }[] = [];
  /** Smoothed airborne lean, radians. Positive leans toward +X. */
  private jumpTilt = 0;
  /** True while a jump is mostly vertical (`|vx|` under the hop threshold). */
  private jumpVertical = true;
  private airTime = 0;
  /** Held jump, used to pick Goblin hover after the first air jump. */
  private jumpHeld = false;
  /** Remaining seconds of the Warp-Portal exit dash pose. */
  private dashPoseT = 0;
  /** Phase 4 — cinematic motion ghosts */
  private ghosts: {
    x: number;
    y: number;
    frame: number;
    facing: number;
    life: number;
    max: number;
    air: boolean;
    running: boolean;
    action: HeroAction;
    jumpVertical: boolean;
    tilt: number;
  }[] = [];
  private ghostAcc = 0;
  private landSquash = 0;
  private landRing = 0;
  private muzzleFlash = 0;
  private muzzleColor = "#00f0ff";
  private lookX = 0;
  private lookY = 0;
  private attackT = 0;
  private hurtPoseT = 0;
  private landPoseT = 0;
  private stride = 0;
  private shootAnim = 0;
  private heroActionSheets = new WeakSet<CanvasImageSource>();
  private boss: BossState | null = null;
  private lastBossPhase: 1 | 2 | 3 = 1;
  private bossGoalOpen = true;
  private weaponCharge = 0;
  private chargeFiring = false;

  private imgs: Record<string, HTMLImageElement | HTMLCanvasElement> = {};
  private frameBoxes = new WeakMap<CanvasImageSource, FrameBox[]>();
  private ready = false;
  private cbs: EngineCallbacks;

  /**
   * Raster scale from world units to the canvas bitmap. Landscape stays
   * near 1 so fills stay cheap; portrait phones rasterize at CSS × DPR.
   */
  private viewScale = 1;
  /** Stage is taller than wide — camera zooms by height instead of width. */
  private portraitCam = false;
  private framedW = 0;
  private framedH = 0;
  private appliedFilter = "";
  /** css width/height last rasterized, so the frame loop does not remeasure layout. */
  private rasterW = 0;
  private rasterH = 0;
  private rasterDpr = 0;

  constructor(canvas: HTMLCanvasElement, cbs: EngineCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2d context missing");
    this.ctx = ctx;
    this.cbs = cbs;
    this.syncView();
  }

  /**
   * Landscape / desktop keep a 960-wide world so level layout framing
   * stays put. Portrait phones zoom by height (VIEW_H ≈ 640) so the
   * hero fills the tall stage instead of shrinking into a 960-wide
   * squeeze. Bitmap DPR caps at 2; portrait width is CSS × DPR so the
   * narrower world is not crushed below the phone's pixel grid.
   */
  syncView() {
    const cssW = this.canvas.clientWidth;
    const cssH = this.canvas.clientHeight;
    if (cssW < 32 || cssH < 32) return;
    const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    if (cssW === this.rasterW && cssH === this.rasterH && dpr === this.rasterDpr) return;
    this.rasterW = cssW;
    this.rasterH = cssH;
    this.rasterDpr = dpr;
    const portrait = cssH > cssW;
    this.portraitCam = portrait;
    if (portrait) {
      VIEW_H = 640;
      VIEW_W = Math.max(1, VIEW_H * (cssW / cssH));
    } else {
      VIEW_W = 960;
      VIEW_H = Math.max(1, (VIEW_W * cssH) / cssW);
    }
    // Portrait: full CSS × DPR. Landscape: min(css × dpr, 960-wide world)
    // so a desktop / landscape phone does not rasterize a huge frame.
    const bw = portrait
      ? Math.max(1, Math.round(cssW * dpr))
      : Math.max(1, Math.round(Math.min(cssW * dpr, VIEW_W)));
    const scale = bw / VIEW_W;
    const bh = Math.max(1, Math.round(VIEW_H * scale));
    if (this.canvas.width !== bw || this.canvas.height !== bh) {
      this.canvas.width = bw;
      this.canvas.height = bh;
    }
    this.viewScale = scale;
    this.ctx.setTransform(scale, 0, 0, scale, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
    this.holdPlayerInView();
  }

  private camAnchorX() {
    return this.portraitCam ? 0.32 : 0.38;
  }

  private camAnchorY() {
    return this.portraitCam ? 0.56 : 0.55;
  }

  private followTargetX() {
    return this.px + 20 - VIEW_W * this.camAnchorX() + this.lookX;
  }

  private followTargetY() {
    return this.py + 30 - VIEW_H * this.camAnchorY() + this.lookY;
  }

  /** Keep the runner in frame when the stage aspect changes (rotate, HUD, pause). */
  private holdPlayerInView() {
    if (!this.level) return;
    if (Math.abs(VIEW_W - this.framedW) < 1 && Math.abs(VIEW_H - this.framedH) < 1) return;
    this.framedW = VIEW_W;
    this.framedH = VIEW_H;
    const targetX = this.followTargetX();
    const targetY = this.followTargetY();
    const maxCamX = Math.max(0, this.level.width - VIEW_W);
    const maxCamY = this.level.height - VIEW_H;
    const minCamY = Math.min(0, maxCamY);
    this.camX = Math.max(0, Math.min(maxCamX, targetX));
    this.camY = Math.max(minCamY, Math.min(maxCamY, targetY));
  }

  private adoptHeroSheet(key: string, img: HTMLImageElement | null) {
    if (!img) return;
    try {
      const prepped = prepHeroSheet(img);
      this.imgs[key] = prepped.canvas;
      if (prepped.frames.length) this.frameBoxes.set(prepped.canvas, prepped.frames);
    } catch {
      this.imgs[key] = img;
    }
  }

  /** Keep locked-canon sheets as raw RGBA — chroma/crop would break the sole baseline. */
  private adoptHeroActionSheet(key: string, img: HTMLImageElement | null) {
    if (!img) return;
    this.imgs[key] = img;
    this.heroActionSheets.add(img);
  }

  async load() {
    const loadHero = (src: string) =>
      fetch(asset(src), { cache: "no-store" })
        .then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.blob();
        })
        .then((blob) => {
          const url = URL.createObjectURL(blob);
          return loadImage(url).finally(() => URL.revokeObjectURL(url));
        })
        .catch(() => loadImage(asset(src)).catch(() => null));
    const actionLoads = (["grok", "goblin"] as const).flatMap((ch) =>
      HERO_ACTIONS.map((action) => loadHero(HERO_SHEET_SRC[ch][action])),
    );
    const [
      ...actionImgs
    ] = await Promise.all(actionLoads);
    const [
      goblinJumpVertical,
      grokIdleOld, grokRunOld, grokJumpOld, grokAttackOld,
      goblinIdleOld, goblinRunOld, goblinJumpOld, goblinAttackOld,
      bird, boss, props
    ] = await Promise.all([
      loadHero(GOBLIN_JUMP_VERTICAL_SRC),
      loadHero("/sprites/characters/grok-idle.png?v=hero13"),
      loadHero("/sprites/characters/grok-run.png?v=hero11"),
      loadHero("/sprites/characters/grok-jump.png?v=jump3"),
      loadHero("/sprites/characters/grok-attack.png?v=hero6"),
      loadHero("/sprites/characters/goblin-idle.png?v=hero6"),
      loadHero("/sprites/characters/goblin-run.png?v=hero6"),
      loadHero("/sprites/characters/goblin-jump.png?v=hero6"),
      loadHero("/sprites/characters/goblin-attack.png?v=hero6"),
      loadHero("/sprites/bird.png?v=bird2"),
      loadImage("/sprites/don-corvone.png?v=don1"),
      loadImage("/sprites/props.png"),
    ]);
    let actionIdx = 0;
    for (const ch of ["grok", "goblin"] as const) {
      for (const action of HERO_ACTIONS) {
        this.adoptHeroActionSheet(heroImgKey(ch, action), actionImgs[actionIdx++] ?? null);
      }
    }
    this.adoptHeroActionSheet("goblinJumpVertical", goblinJumpVertical);
    if (!this.imgs.grokIdle) this.adoptHeroSheet("grokIdle", grokIdleOld);
    if (!this.imgs.grokRun) this.adoptHeroSheet("grokRun", grokRunOld);
    if (!this.imgs.grokJump) this.adoptHeroSheet("grokJump", grokJumpOld);
    if (!this.imgs.grokShoot) this.adoptHeroSheet("grokAttack", grokAttackOld);
    if (!this.imgs.goblinIdle) this.adoptHeroSheet("goblinIdle", goblinIdleOld);
    if (!this.imgs.goblinRun) this.adoptHeroSheet("goblinRun", goblinRunOld);
    if (!this.imgs.goblinJump) this.adoptHeroSheet("goblinJump", goblinJumpOld);
    if (!this.imgs.goblinShoot) this.adoptHeroSheet("goblinAttack", goblinAttackOld);
    this.adoptHeroSheet("bird", bird);
    if (boss) this.imgs.boss = boss;
    if (props) this.imgs.props = props;
    await loadEnemySprites();
    // Op 1 visual kit plates — optional; procedural mesas remain the fallback
    try {
      this.imgs.bgFar = await loadImage("/sprites/bg/op1-far.jpg");
      this.imgs.bgMid = await loadImage("/sprites/bg/op1-mid.jpg");
    } catch {
      /* keep procedural-only */
    }
    for (let i = 1; i <= 10; i++) {
      try {
        this.imgs[`bgL${i}`] = await loadImage(`/sprites/bg/l${i}-far.jpg?v=theme1`);
      } catch {
        /* plate optional */
      }
    }
    for (const op of [2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      const tag = String(op).padStart(2, "0");
      const candidates =
        op <= 3
          ? [`/sprites/biomes/op${tag}/far.jpg`]
          : [`/assets/biomes/op${tag}/far.jpg`, `/sprites/biomes/op${tag}/far.jpg`];
      let loaded = false;
      let allow = true;
      if (op >= 8) {
        try {
          const man = await fetch(asset("/assets/biomes/manifest.json"));
          if (man.ok) {
            const data = (await man.json()) as { far?: string[] };
            allow = Array.isArray(data.far) && data.far.includes(tag);
          } else {
            allow = false;
          }
        } catch {
          allow = false;
        }
      }
      if (allow) {
        for (const src of candidates) {
          const img = op >= 8 ? await loadImageIfPresent(src) : await loadImage(src).catch(() => null);
          if (img) {
            this.imgs[`biome${tag}Far`] = img;
            loaded = true;
            break;
          }
        }
      }
      if (!loaded) {
        try {
          this.imgs[`biome${tag}Far`] = await loadImage("/sprites/bg/op1-far.jpg");
        } catch {
          /* procedural fallback */
        }
      }
      /* mid plates are optional and not shipped yet — skip the request so preview stays clean */
    }
    this.ready = true;
  }

  /**
   * @param keepProgress when true (Next Level), keep score/lives/ammo instead of full reset
   */
  startLevel(character: CharacterId, levelIndex: number, keepProgress = false, muteOpenRadio = false) {
    this.muteOpenRadio = muteOpenRadio;
    this.syncView();
    this.character = character;
    this.levelIdx = Math.max(0, Math.min(LEVELS.length - 1, levelIndex));
    this.level = LEVELS[this.levelIdx]!;
    this.keepProgress = keepProgress;
    this.save = loadSave();
    this.neonAmp = 0;
    this.cageSlide = 0;
    this.donEnter = 0;
    this.applyPassives();
    this.resetLevel(!keepProgress);
    this.paused = false;
    this.won = false;
    this.dead = false;
    this.running = true;
    this.last = performance.now();
    this.acc = 0;
    this.radio = this.muteOpenRadio ? "" : (this.level.radio ?? "");
    // Kill stuck run/fire from previous stage (especially mobile D-pad)
    input.lockFor(450);
    cancelAnimationFrame(this.raf);
    this.loop(this.last);
    gameAudio.stopJetpack(false);
    gameAudio.playStageMusic(this.level);
    this.emitHud();
    this.cbs.onScreen("playing");
    this.exposeControlsTest();
  }

  private applyPassives() {
    this.save = loadSave();
    this.passives = passivesFrom(this.save, !!this.level?.epic, this.neonAmp);
    this.maxHealth = this.passives.maxHealth;
    this.maxStamina = this.passives.maxStamina;
    this.maxAmmo = this.passives.maxAmmo;
    this.maxShield = this.passives.maxShield;
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    input.clear();
    if (this.canvas?.style) this.canvas.style.filter = "";
    this.appliedFilter = "";
    this.slowMo = 0;
    this.chromPulse = 0;
    gameAudio.stopJetpack(false);
  }

  setPaused(p: boolean, silent = false) {
    if (this.won || this.dead) return;
    this.paused = p;
    if (p) {
      input.clear();
      gameAudio.stopJetpack();
    }
    if (!silent) {
      gameAudio.play("sfx_ui_pause", { volume: 0.55, vary: false });
      this.cbs.onScreen(p ? "paused" : "playing");
    }
  }

  togglePause() {
    this.setPaused(!this.paused);
  }

  restartFromCheckpoint() {
    input.lockFor(450);
    if (this.lives <= 0) {
      this.lives = 3;
      this.score = Math.max(0, this.score - 200);
      this.checkpointId = null;
      this.spawnX = this.level.spawn.x;
      this.spawnY = this.level.spawn.y;
    }
    this.dead = false;
    this.paused = false;
    this.won = false;
    this.health = this.maxHealth;
    this.stamina = this.maxStamina;
    this.ammo = Math.max(this.ammo, 12);
    this.restoreTransientPlatforms();
    this.applySpawnPose();
    this.lasers = [];
    this.hazard = null;
    this.shield = Math.max(this.shield, this.maxShield * 0.4);
    this.shielding = false;
    this.shieldRegenAcc = 0;
    this.resetCombatJuice();
    this.cbs.onScreen("playing");
    gameAudio.stopJetpack(false);
    gameAudio.playStageMusic(this.level);
    this.emitHud();
  }

  private resetLevel(full: boolean) {
    const L = this.level;
    this.platforms = snapCheckpointsToSurfaces(
      L.platforms.map((p) => ({
        ...p,
        gone: p.job === "span" ? true : p.gone,
        active: p.job === "span" ? false : p.active,
        timer: 0,
      })),
    );
    this.coins = L.coins.map((c, i) => ({ ...c, collected: false, bob: i * 0.4 }));
    this.birdUid = 1;
    const op = L.operation ?? Math.floor((L.id - 1) / 10) + 1;
    const slot = (L.id - 1) % 10;
    const seeded = expandMiniFlocks(
      L.birds.map((b) => ({ ...b, kind: (b.kind ?? "pigeon") as EnemyId })),
      op,
      slot,
    );
    this.birds = seeded.map((b) => {
      const kind = (b.kind ?? "pigeon") as EnemyId;
      const arch = archetypeOf(kind);
      const scale = BIRD_SCALE * arch.visual.scale;
      const hp = Math.max(1, b.hp || arch.hp);
      const guard = arch.behavior === "shield" ? 3 : 0;
      return {
        ...b,
        kind,
        w: Math.round(Math.max(isFlockKind(kind) ? 28 : 48, b.w) * scale),
        h: Math.round(Math.max(isFlockKind(kind) ? 22 : 36, b.h) * scale),
        hp,
        maxHp: hp,
        frame: 0,
        t: Math.random() * 10,
        dead: false,
        homeX: b.x,
        homeY: b.y,
        facing: b.vx >= 0 ? 1 : -1,
        fireCd: 0.4 + Math.random() * 0.8,
        guard,
        guardMax: guard,
        windup: 0,
        uid: this.birdUid++,
        stun: 0,
        knockVx: 0,
        knockVy: 0,
        owlShield: 0,
        tetherTo: 0,
        tetherFrom: 0,
        flapPhase: b.flapPhase ?? Math.random() * Math.PI * 2,
        recover: 0,
        dashing: false,
        ghosts: [],
      };
    });
    this.resetCombatJuice();
    this.ammoPickups = L.ammo.map((a) => ({ ...a, collected: false }));
    this.supplyPads = (L.supplyPads ?? []).map((p) => ({
      ...p,
      cooldown: 0,
      recharge: p.kind === "ammo" ? 11 : 17,
      ready: p.kind === "ammo",
    }));
    // Power-surge diamonds (OVR, HOM, …) are not Hexes. The level only plants the Hex.
    this.powerSeeds = [];
    this.placeChaosGem();
    // Boss arenas start dry unless inventory already has unlocks — those spawn in-fight
    this.homingBurst = 0;
    this.overloadT = 0;
    this.rapidT = 0;
    this.zapperT = 0;
    this.bossSeedCd = 2.5;
    this.lastChaos = undefined;
    this.lasers = [];
    this.fx.clear();
    this.chromPulse = 0;
    this.powerPulse = 0;
    this.slowMo = 0;
    this.chaosEdge = 0;
    this.vignetteBoost = 0;
    this.ghosts = [];
    this.ghostAcc = 0;
    this.landSquash = 0;
    this.landRing = 0;
    this.muzzleFlash = 0;
    this.lookX = 0;
    this.lookY = 0;
    this.attackT = 0;
    this.hurtPoseT = 0;
    this.landPoseT = 0;
    this.dashPoseT = 0;
    this.jumpHeld = false;
    this.stride = 0;
    this.shootAnim = 0;
    this.hazard = null;
    this.lightningBolts = [];
    this.hazardTimer = L.disasterInterval * 0.55;
    this.spawnX = L.spawn.x;
    this.spawnY = L.spawn.y;
    this.checkpointId = null;
    this.applySpawnPose();
    this.facing = 1;
    this.grounded = false;
    this.coyote = 0;
    this.jumpBuf = 0;
    this.jumpsLeft = 2;
    this.fireCd = 0;
    this.invuln = 1.0;
    this.anim = 0;
    this.frame = 0;
    this.camX = Math.max(0, this.px - VIEW_W * (this.portraitCam ? 0.28 : 0.3));
    {
      const maxCamY = this.level.height - VIEW_H;
      const minCamY = Math.min(0, maxCamY);
      const targetY = this.py - VIEW_H * this.camAnchorY();
      this.camY = Math.max(minCamY, Math.min(maxCamY, targetY));
    }
    this.shake = 0;
    this.time = 0;
    this.warpCd = 0;
    this.beamActive = 0;
    this.shield = this.maxShield;
    this.shielding = false;
    this.shieldRegenAcc = 0;
    this.airJumpsUsed = 0;
    this.jetpacking = false;
    this.honeySlideWas = 0;
    this.geyserRiseKey = null;
    this.shieldAudioOn = false;
    this.shieldHitCd = 0;
    this.shieldAge = 99;
    gameAudio.stopJetpack(false);
    this.jumpRings = [];
    this.jumpTilt = 0;
    this.jumpVertical = true;
    this.airTime = 0;
    this.weaponCharge = 0;
    this.chargeFiring = false;
    this.boss = null;
    this.bossGoalOpen = !L.boss && !L.horde;
    if (L.horde) {
      for (const pl of this.platforms) {
        if (pl.kind === "goal") pl.active = false;
      }
    }
    if (L.boss) {
      const op = opOfLevel(L.id);
      if (!bossArmed(this.save, op.id)) {
        this.boss = null;
        this.bossGoalOpen = true;
        this.radio = "GROK-9 · No handler. Level 6 was not finished. The cage at the top of the vertical ascent is still shut.";
      } else {
        const hp = Math.round((L.epic ? 220 : 80) * (1 + (op.id - 1) * 0.18));
        this.boss = {
          x: L.width * 0.5 - 60,
          y: 100,
          w: 168,
          h: 128,
          hp,
          maxHp: hp,
          phase: 1,
          t: 0,
          vx: 80,
          vy: 0,
          dead: false,
          flash: 0,
          attackCd: 1.2,
        };
        this.bossGoalOpen = false;
        this.lastBossPhase = 1;
        for (const pl of this.platforms) {
          if (pl.kind === "goal") pl.active = false;
        }
      }
    }
    if (full) {
      this.health = this.maxHealth;
      this.stamina = this.maxStamina;
      this.ammo = 36;
      this.weapon = "homing";
      this.coinCount = 0;
      this.lives = 3;
      this.score = 0;
    } else {
      // next level: top off a bit
      this.health = Math.max(this.health, 60);
      this.stamina = this.maxStamina;
      this.ammo = Math.max(this.ammo, 16);
    }
  }

  private emitHud() {
    const op = opOfLevel(this.level.id);
    const unlocked = this.save.inventory[op.id] ?? [];
    const buffs: string[] = [];
    if (this.slowMo > 0) buffs.push("SLOW");
    if (this.homingBurst > 0) buffs.push("HOM");
    if (this.overloadT > 0) buffs.push("OVR");
    if (this.rapidT > 0) buffs.push("RPD");
    if (this.neonAmp > 0) buffs.push(`NEON ×${this.neonAmp}`);
    if (this.overdriveT > 0) buffs.push("OVERDRIVE");
    const heatMul = heatMultiplier(this.heatCombo);
    this.cbs.onHud({
      score: this.score,
      coins: this.coinCount,
      health: this.health,
      maxHealth: this.maxHealth,
      stamina: this.stamina,
      maxStamina: this.maxStamina,
      ammo: this.ammo,
      maxAmmo: this.maxAmmo,
      weapon: this.weapon,
      character: this.character,
      level: this.level.id,
      lives: this.lives,
      checkpoint: this.checkpointId,
      shield: this.shield,
      maxShield: this.maxShield,
      shielding: this.shielding,
      bossHp: this.boss && !this.boss.dead ? this.boss.hp : undefined,
      bossMaxHp: this.boss && !this.boss.dead ? this.boss.maxHp : undefined,
      bossName: this.boss && !this.boss.dead ? (this.level.bossName ?? "BOSS") : undefined,
      weaponCharge: this.weapon === "charge" ? this.weaponCharge : undefined,
      unlockedPowers: unlocked,
      radio: this.radio,
      operation: op.id,
      chaosGot: (Object.entries(this.save.chaos) as [ChaosId, number][])
        .filter(([, n]) => n > 0)
        .map(([id]) => id),
      lastChaos: this.lastChaos,
      flags: this.platforms
        .filter((p) => p.kind === "checkpoint")
        .sort((a, b) => a.x - b.x)
        .map((p) => !!p.active),
      chaosHere: this.level.boss ? "fuchsia" : (this.level.chaosId ?? seedForLevel(this.level.id)),
      chaosHereGot: this.level.boss
        ? !!this.chaosGem?.collected
        : hasLevelChaos(this.save, this.level.id) || !!this.chaosGem?.collected,
      chaosNeon: !!this.level.boss,
      chaosSlots: SLOT_SEEDS.map((_, slot) =>
        hasLevelChaos(this.save, (op.id - 1) * 10 + slot + 1),
      ),
      activeBuffs: buffs,
      heatMul,
      heat: this.heat,
      heatCombo: this.heatCombo,
      overdrive: this.overdriveT > 0,
      overdriveT: this.overdriveT,
      heatReady: this.heatReady,
    });
  }

  private loop = (now: number) => {
    if (!this.running) return;
    const raw = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.acc += raw;
    while (this.acc >= FIXED_DT) {
      if (!this.paused && !this.dead && !this.won) {
        if (this.hitstopFrames > 0) {
          this.hitstopFrames -= 1;
          this.tickHitstop(FIXED_DT);
        } else {
          this.fixedUpdate(FIXED_DT);
        }
      }
      this.acc -= FIXED_DT;
    }
    this.draw();
    this.raf = requestAnimationFrame(this.loop);
  };

  private fixedUpdate(dt: number) {
    // SLOW-MO seed: compress simulation time (juice stays readable)
    const scale = this.slowMo > 0 ? 0.38 : 1;
    dt = dt * scale;
    this.time += dt / scale; // real-time clock for UI pulses
    const inp = input.poll();
    this.jumpHeld = !!inp.jump;

    if (inp.pause) {
      this.togglePause();
      return;
    }
    if (inp.weaponPick) {
      this.weapon = inp.weaponPick;
      gameAudio.play("sfx_ui_select", { volume: 0.5 });
      this.emitHud();
    }
    if (inp.weaponNext) this.cycleWeapon(1);
    if (inp.weaponPrev) this.cycleWeapon(-1);

    // Shield: hold to block. The pool is seconds. Fuchsia Hex adds a second per stack.
    this.updateShield(dt, inp.shield);

    this.stamina = Math.min(this.maxStamina, this.stamina + 18 * dt);
    if (this.invuln > 0) this.invuln -= dt;
    if (this.hurtFlash > 0) this.hurtFlash -= dt;
    if (this.chromPulse > 0) this.chromPulse -= dt;
    if (this.powerPulse > 0) this.powerPulse -= dt;
    if (this.vignetteBoost > 0) this.vignetteBoost -= dt;
    if (this.slowMo > 0) this.slowMo = Math.max(0, this.slowMo - dt);
    if (this.chaosEdge > 0) this.chaosEdge = Math.max(0, this.chaosEdge - dt);
    if (this.homingBurst > 0) this.homingBurst = Math.max(0, this.homingBurst - dt);
    if (this.overloadT > 0) this.overloadT = Math.max(0, this.overloadT - dt);
    if (this.rapidT > 0) {
      this.rapidT = Math.max(0, this.rapidT - dt);
      this.ammo = Math.min(this.maxAmmo, this.ammo + 4 * dt);
    }
    if (this.zapperT > 0) this.zapperT = Math.max(0, this.zapperT - dt);
    if (this.landSquash > 0) this.landSquash = Math.max(0, this.landSquash - dt * 7);
    if (this.landRing > 0) this.landRing = Math.max(0, this.landRing - dt * 2.4);
    if (this.muzzleFlash > 0) this.muzzleFlash = Math.max(0, this.muzzleFlash - dt * 12);
    this.tickBossSeeds(dt);
    // Bird hit-flash decay
    for (const b of this.birds) {
      if (b.hitFlash && b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
    }
    if (this.fireCd > 0) this.fireCd -= dt;
    if (this.shieldHitCd > 0) this.shieldHitCd = Math.max(0, this.shieldHitCd - dt);
    if (this.beamActive > 0) this.beamActive -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 8);
    this.tickCombatJuice(dt);

    this.tickMovingAndBlink(dt);
    if (this.dropLock > 0) this.dropLock = Math.max(0, this.dropLock - dt);
    this.downHeld = !!inp.down;

    if (this.grindId != null) {
      this.updateZipGrind(dt, inp);
    } else {
    const honey = this.standHoney;
    const caramel = honey ? honeyCaramelized(honey) : false;
    const sticky = honey && !caramel && !isHoneyWall(honey);
    const accel = this.grounded ? 2200 : 1400 * this.passives.airMul;
    let maxSpeed = (this.character === "grok" ? 280 : 300) * (1 + (this.passives.airMul - 1) * 0.4);
    if (sticky) maxSpeed *= 0.78;
    if (caramel) maxSpeed *= 1.55;
    const friction = this.grounded ? (sticky ? 900 : caramel ? 420 : 1800) : 400;
    let ax = 0;
    if (inp.left) ax -= 1;
    if (inp.right) ax += 1;
    if (ax !== 0) {
      this.pvx += ax * accel * dt;
      this.facing = ax > 0 ? 1 : -1;
    } else {
      const f = friction * dt;
      if (Math.abs(this.pvx) <= f) this.pvx = 0;
      else this.pvx -= Math.sign(this.pvx) * f;
    }
    if (caramel && honey) {
      const dir = honey.dir ?? 1;
      this.pvx += dir * 980 * dt;
      this.facing = dir;
    }
    this.pvx = Math.max(-maxSpeed, Math.min(maxSpeed, this.pvx));
    }

    if (inp.jumpPressed) this.jumpBuf = 0.12;
    else this.jumpBuf = Math.max(0, this.jumpBuf - dt);
    if (this.grounded) {
      this.coyote = 0.1;
      this.jumpsLeft = 2;
      this.airJumpsUsed = 0;
      this.jetpacking = false;
      this.airTime = 0;
    } else {
      this.coyote = Math.max(0, this.coyote - dt);
      this.airTime += dt;
    }

    // Jump / special air abilities
    if (this.springLock > 0) this.springLock = Math.max(0, this.springLock - dt);
    if (this.jumpBuf > 0 && this.springLock <= 0 && this.grindId != null) {
      this.vaultOffZip();
    } else if (this.jumpBuf > 0 && this.springLock <= 0 && this.honeySlide > 0) {
      this.pvx = -this.honeyWallNx * 320;
      this.pvy = (this.character === "goblin" ? -520 : -500) * this.passives.jumpMul;
      this.facing = this.pvx >= 0 ? 1 : -1;
      this.honeySlide = 0;
      this.jumpBuf = 0;
      this.grounded = false;
      this.coyote = 0;
      gameAudio.play("sfx_jump", { volume: 0.55, rate: 1.08 });
      this.fx.jump(this.px + PLAYER_W * 0.5, this.py + PLAYER_H - 4, "#ffd84d");
    } else if (this.jumpBuf > 0 && this.springLock <= 0 && this.gravFlip) {
      this.unflipGravity();
      this.jumpBuf = 0;
    } else if (this.jumpBuf > 0 && this.springLock <= 0) {
      if (this.grounded || this.coyote > 0) {
        // Ground / coyote jump
        this.jumpsLeft = 1;
        this.airJumpsUsed = 0;
        this.pvy = (this.character === "goblin" ? -520 : -500) * this.passives.jumpMul;
        const ride = this.ridingId != null ? this.platforms[this.ridingId] : null;
        if (ride?.kind === "seesawCrane") {
          const left = this.px + PLAYER_W * 0.5 < ride.x + ride.w * 0.5;
          const rising = left ? (ride.tiltVel ?? 0) > 0.04 : (ride.tiltVel ?? 0) < -0.04;
          if (rising) {
            this.pvy -= SEESAW_CATAPULT;
            gameAudio.play("sfx_seesaw_catapult", { volume: 0.7 });
          }
        }
        this.coyote = 0;
        this.jumpBuf = 0;
        this.grounded = false;
        this.jetpacking = false;
        gameAudio.play("sfx_jump", { volume: 0.55, rate: 1 });
        this.fx.jump(this.px + PLAYER_W * 0.5, this.py + PLAYER_H - 4, this.character === "grok" ? "#00f0ff" : "#39ff9a");
      } else if (this.character === "goblin") {
        // Goblin: continuous mid-air jumps
        this.pvy = -480 * this.passives.jumpMul;
        this.airJumpsUsed += 1;
        this.jumpBuf = 0;
        this.grounded = false;
        this.spawnJumpRing();
        this.fx.jump(this.px + PLAYER_W * 0.5, this.py + PLAYER_H - 6, "#00f0ff");
        gameAudio.play("sfx_goblin_flutter", { volume: 0.55, rate: 1.02 + Math.min(0.12, this.airJumpsUsed * 0.03) });
      } else if (this.jumpsLeft > 0) {
        // Grok: single double-jump, then jetpack at peak
        this.jumpsLeft -= 1;
        this.airJumpsUsed += 1;
        this.pvy = -460;
        this.jumpBuf = 0;
        this.grounded = false;
        this.fx.jump(this.px + PLAYER_W * 0.5, this.py + PLAYER_H - 4, "#00f0ff");
        gameAudio.play("sfx_double_jump", { volume: 0.58, rate: 1.05 });
      }
    }

    // Variable jump cut (first jump only, not jetpack or bounce-pad launches)
    if (!inp.jump && this.pvy < -80 && !this.jetpacking && this.springLock <= 0 && this.grindId == null) {
      this.pvy *= 0.55;
    }

    // Grok jetpack: after double-jump, HOLD jump to climb slowly (not hover)
    if (
      this.character === "grok" &&
      !this.grounded &&
      this.airJumpsUsed >= 1 &&
      inp.jump &&
      this.springLock <= 0 &&
      this.grindId == null
    ) {
      this.jetpacking = true;
      // Continuous gentle lift — rises over time while held
      this.pvy = Math.max(this.pvy - 520 * dt, -165);
      const soles = this.grokBootSolesWorld();
      this.fx.jetpack(soles.left.x, soles.left.y, this.facing);
      this.fx.jetpack(soles.right.x, soles.right.y, this.facing);
    } else if (!inp.jump) {
      this.jetpacking = false;
    }
    if (this.jetpacking) gameAudio.startJetpack();
    else gameAudio.stopJetpack();

    const gravUp = GRAV_UP;
    const gravDown = GRAV_DOWN;
    if (this.gravFlip) {
      if (!this.grounded) this.pvy -= (this.pvy > 0 ? gravUp : gravDown) * dt;
      if (this.pvy < -900) this.pvy = -900;
    } else if (!this.jetpacking) {
      this.pvy += (this.pvy < 0 ? gravUp : gravDown) * dt;
    } else {
      // light residual gravity so release falls cleanly; lift already applied above
      this.pvy += 20 * dt;
    }
    if (!this.gravFlip && this.pvy > 900) this.pvy = 900;

    if (this.hazard?.active) {
      if (this.hazard.kind === "sandstorm") {
        this.pvx += 40 * dt * (Math.sin(this.time * 3) > 0 ? 1 : -1);
        this.pvx *= 0.992;
      } else if (this.hazard.kind === "quake") {
        this.shake = Math.max(this.shake, 6);
        if (this.grounded && Math.random() < 0.02) this.pvy = -120;
      } else if (this.hazard.kind === "lightning" && !this.shielding) {
        const cx = this.px + PLAYER_W * 0.5;
        for (const bolt of this.lightningBolts) {
          if (bolt.struck && Math.abs(cx - bolt.x) < 30) {
            this.hurt(16, 0);
            break;
          }
        }
      }
    }

    this.applyUpdrafts(dt);

    if (this.grindId != null) {
      this.followZip(dt);
    } else {
    this.px += (this.pvx + this.platformRideVx) * dt;
    this.py += this.platformRideVy;
    this.platformRideVx = 0;
    this.platformRideVy = 0;
    this.resolveX();
    this.applyHoneyWalls(dt);

    this.py += this.pvy * dt;
    this.wasGrounded = this.grounded;
    this.grounded = false;
    this.standHoney = null;
    if (!this.gravFlip) this.resolveY();
    this.stickWaveASlope();
    this.tryGrabCeiling();
    this.stickFlipRail();
    this.tryGrabZip();
    this.tryDropThrough();
    this.tryInvertPad();
    this.tryWarpPortal();
    }
    this.updateSetpieces(dt);

    // Keep player on-screen / in world (special jumps can't leave map)
    this.clampToWorld();

    // Jump rings fade
    for (const r of this.jumpRings) r.life -= dt;
    this.jumpRings = this.jumpRings.filter((r) => r.life > 0);

    // Run dust puffs
    if (this.grounded && Math.abs(this.pvx) > 80 && Math.random() < 0.18) {
      this.fx.runDust(
        this.px + PLAYER_W * 0.5 - this.facing * 10,
        this.py + PLAYER_H - 4,
        this.facing,
      );
    }

    // Phase 4 — afterimages + canyon air motes
    this.updateCinematicFx(dt);

    this.anim += dt;
    if (this.spawnProtect > 0) this.spawnProtect = Math.max(0, this.spawnProtect - dt);
    if (this.hurtPoseT > 0) this.hurtPoseT = Math.max(0, this.hurtPoseT - dt);
    if (this.attackT > 0) this.attackT = Math.max(0, this.attackT - dt);
    if (this.landPoseT > 0) this.landPoseT = Math.max(0, this.landPoseT - dt);
    if (this.dashPoseT > 0) this.dashPoseT = Math.max(0, this.dashPoseT - dt);
    this.updateJumpPose(dt);
    this.updateHeroAnim(dt);

    // Charge weapon accumulates while fire held
    if (this.weapon === "charge") {
      if (inp.fire) {
        this.weaponCharge = Math.min(1, this.weaponCharge + dt * 0.85);
        if (this.weaponCharge >= 1 && this.fireCd <= 0) {
          this.tryFire(true);
        }
      } else if (this.weaponCharge >= 0.35 && this.fireCd <= 0) {
        this.tryFire(true);
      } else if (!inp.fire) {
        this.weaponCharge = Math.max(0, this.weaponCharge - dt * 0.5);
      }
    } else if ((inp.fire || inp.firePressed) && this.fireCd <= 0) {
      this.tryFire(false);
    }

    this.updateBirds(dt);
    this.updateBoss(dt);
    this.tickSupply(dt);
    this.updateLasers(dt);
    this.updateParticles(dt);
    this.updateHazards(dt);
    this.checkPickups();
    this.checkGoal();

    if (this.py > this.level.height + 80 || (this.gravFlip && this.py < -80)) {
      if (this.spawnProtect > 0) {
        this.applySpawnPose();
      } else {
        this.killPlayer();
      }
    }

    const lookReach = this.portraitCam ? 72 : 36;
    const lookVel = this.portraitCam ? 0.22 : 0.16;
    const lookTx = this.facing * lookReach + this.pvx * lookVel;
    const lookTy = Math.max(-18, Math.min(48, this.pvy * 0.07));
    this.lookX += (lookTx - this.lookX) * Math.min(1, 5 * dt);
    this.lookY += (lookTy - this.lookY) * Math.min(1, 4 * dt);
    const targetX = this.followTargetX();
    const targetY = this.followTargetY();
    this.camX += (targetX - this.camX) * Math.min(1, 8 * dt);
    this.camY += (targetY - this.camY) * Math.min(1, (this.portraitCam ? 7 : 6) * dt);
    // Short levels: allow negative camY so the ground pins to the bottom of the tall view
    const maxCamX = Math.max(0, this.level.width - VIEW_W);
    const maxCamY = this.level.height - VIEW_H; // may be negative
    const minCamY = Math.min(0, maxCamY);
    this.camX = Math.max(0, Math.min(maxCamX, this.camX));
    this.camY = Math.max(minCamY, Math.min(maxCamY, this.camY));

    this.emitHud();
  }

  private playerBox(): Rect {
    return { x: this.px + HIT_OX, y: this.py + HIT_OY, w: HIT_W, h: HIT_H };
  }

  /** Record a standing pose on the ledge under a checkpoint flag, not inside the pole. */
  private rememberCheckpoint(cp: Platform) {
    const hintX = cp.x + cp.w * 0.5;
    const hintY = cp.y + cp.h; // pole base ≈ platform top
    const pose = this.safeStandPose(hintX, hintY);
    this.spawnX = pose.x;
    this.spawnY = pose.y;
  }

  private placeChaosGem() {
    const L = this.level;
    const op = opOfLevel(L.id);
    const bossRoom = slotOfLevel(L.id) === 9 || !!L.boss;
    if (bossRoom) {
      if (!hexesReady(this.save, op.id)) {
        this.chaosGem = null;
        return;
      }
      const baked = L.chaosGem;
      this.chaosGem = {
        x: baked?.x ?? L.width * 0.55,
        y: baked?.y ?? L.height * 0.38,
        w: 52,
        h: 52,
        collected: false,
        bob: 0,
        id: "fuchsia",
        neon: true,
      };
      return;
    }
    const id = seedForLevel(L.id);
    const already = hasLevelChaos(this.save, L.id);
    const baked = L.chaosGem;
    this.chaosGem = {
      x: baked?.x ?? L.width * 0.6,
      y: baked?.y ?? L.height * 0.35,
      w: baked?.w ?? 36,
      h: baked?.h ?? 36,
      collected: already,
      bob: 0,
      id,
    };
  }

  /**
   * Find a landable platform near (worldX, hintY) and return player top-left
   * so feet sit 2px above the top (first frame falls onto it, never through).
   */
  private safeStandPose(worldX: number, hintY: number): { x: number; y: number } {
    let best: Platform | null = null;
    let bestScore = Infinity;
    for (const p of this.platforms) {
      if (
        p.kind !== "solid" &&
        p.kind !== "oneway" &&
        p.kind !== "moving" &&
        p.kind !== "conveyor" &&
        p.kind !== "blink" &&
        p.kind !== "crate"
      )
        continue;
      if (p.gone || (p.job === "span" && !p.active)) continue;
      if (p.w < 36) continue;
      const contains = worldX >= p.x && worldX <= p.x + p.w;
      const dx = contains ? 0 : worldX < p.x ? p.x - worldX : worldX - (p.x + p.w);
      const dy = Math.abs(p.y - hintY);
      const score = dy + dx * 0.55 + (contains ? 0 : 90);
      if (dy < 200 && score < bestScore) {
        best = p;
        bestScore = score;
      }
    }
    if (!best) {
      return { x: worldX - PLAYER_W * 0.5, y: hintY - PLAYER_H - 8 };
    }
    const pad = 8;
    const minX = best.x - HIT_OX + pad;
    const maxX = best.x + best.w - HIT_OX - HIT_W - pad;
    const x =
      maxX >= minX
        ? Math.max(minX, Math.min(maxX, worldX - PLAYER_W * 0.5))
        : best.x + (best.w - PLAYER_W) * 0.5;
    return { x, y: best.y - PLAYER_H - 2 };
  }

  private restoreTransientPlatforms() {
    const src = this.level.platforms;
    this.platforms = src.map((p, i) => {
      const cur = this.platforms[i];
      const next: Platform = {
        ...p,
        gone: p.job === "span" ? !cur?.active : false,
        active: p.kind === "checkpoint" ? !!cur?.active : p.job === "span" ? !!cur?.active : p.active,
        timer: 0,
        charge: p.kind === "prismBounce" ? 0 : p.charge,
        chargeTimer: 0,
        caramel: p.kind === "honeyGlaze" ? 0 : p.caramel,
        solidT: p.kind === "holoBridge" ? 0 : p.solidT,
        tilt: p.kind === "seesawCrane" || p.kind === "droneBarge" ? 0 : p.tilt,
        tiltVel: 0,
        flipT: p.kind === "polarityBelt" ? 0 : p.flipT,
        cycleT: p.kind === "thermalGeyser" ? 0 : p.cycleT,
        tetherL: p.kind === "droneBarge" ? true : p.tetherL,
        tetherR: p.kind === "droneBarge" ? (p.drones ?? 2) === 2 : p.tetherR,
      };
      if (p.job === "span" && cur?.active) {
        next.gone = false;
        next.active = true;
      }
      return next;
    });
  }

  private platformSolidNow(p: Platform) {
    if (p.gone) return false;
    if (p.job === "span" && !p.active) return false;
    if (p.kind === "blink" && !this.blinkSolid(p)) return false;
    if (p.kind === "holoBridge" && !holoSolid(p)) return false;
    if (p.kind === "zipCable") return false;
    if (p.kind === "gravityCatwalk" && p.ceiling && !this.gravFlip) return false;
    return true;
  }

  private blinkCycle(p: Platform) {
    const on = p.onTime ?? 1.7;
    const off = p.offTime ?? 1.15;
    const cycle = on + off;
    return { on, off, cycle, t: (this.time + (p.phase ?? 0)) % cycle };
  }

  private blinkSolid(p: Platform) {
    const { on, t } = this.blinkCycle(p);
    return t < on;
  }

  private blinkTelegraph(p: Platform) {
    const { on, t } = this.blinkCycle(p);
    return t >= on - 0.45 && t < on;
  }

  private shockLive(p: Platform) {
    const cycle = 2.4;
    const t = (this.time + (p.phase ?? 0)) % cycle;
    return t >= 1.75;
  }

  private shockCharging(p: Platform) {
    const cycle = 2.4;
    const t = (this.time + (p.phase ?? 0)) % cycle;
    return t >= 1.05 && t < 1.75;
  }

  private tickMovingAndBlink(dt: number) {
    for (const p of this.platforms) {
      if (p.kind !== "moving") continue;
      const prevX = p.x;
      const prevY = p.y;
      p.phase = (p.phase ?? 0) + dt;
      const horiz = p.originX != null && p.range != null && p.vx != null && p.vx !== 0;
      const vert =
        p.originY != null &&
        (p.moveY != null || p.rangeY != null) &&
        (p.rangeY != null || p.range != null);
      if (horiz) {
        p.x = p.originX! + Math.sin(p.phase * ((p.vx ?? 40) / 40)) * (p.range ?? 0);
      }
      if (vert && (p.moveY || p.rangeY)) {
        const speed = p.moveY ?? p.vy ?? 36;
        const rangeY = p.rangeY ?? p.range ?? 0;
        p.y = (p.originY ?? p.y) + Math.sin(p.phase * (speed / 40)) * rangeY;
      }
      p.vxCarry = dt > 0 ? (p.x - prevX) / dt : 0;
      p.vyCarry = p.y - prevY;
    }
    this.tickWaveA(dt);
    this.tickWaveB(dt);
    this.tickWaveC(dt);
  }

  private tickWaveC(dt: number) {
    if (this.warpCd > 0) this.warpCd = Math.max(0, this.warpCd - dt);
    for (const p of this.platforms) {
      if (p.kind !== "warpPortal") continue;
      if ((p.timer ?? 0) > 0) p.timer = Math.max(0, (p.timer ?? 0) - dt);
    }
  }

  private tryWarpPortal() {
    if (this.warpCd > 0 || this.gravFlip || this.grindId != null) return;
    if (!this.grounded) return;
    const footX = this.px + PLAYER_W * 0.5;
    const feet = this.py + PLAYER_H;
    for (const p of this.platforms) {
      if (p.kind !== "warpPortal" || p.gone) continue;
      if (footX < p.x - 2 || footX > p.x + p.w + 2) continue;
      if (Math.abs(feet - surfaceY(p, footX)) > 16) continue;
      const partner = findPortalPartner(this.platforms, p);
      if (!portalPairValid(p, partner) || !partner) continue;
      const pose = warpExitPose(partner, PLAYER_W, PLAYER_H, this.pvx);
      const fromX = this.px + PLAYER_W * 0.5;
      const fromY = this.py + PLAYER_H * 0.45;
      this.fx.sparks(fromX, fromY, portalColor(p), 18, -Math.PI / 2, 1.4);
      this.px = pose.x;
      this.py = pose.y;
      this.pvx = pose.vx;
      this.pvy = pose.vy;
      this.grounded = true;
      this.coyote = 0.08;
      this.warpCd = WARP_COOLDOWN;
      this.dashPoseT = 0.3;
      p.timer = 0.28;
      partner.timer = 0.28;
      this.facing = this.pvx === 0 ? this.facing : this.pvx > 0 ? 1 : -1;
      gameAudio.play("sfx_warp_portal", { volume: 0.7, vary: false });
      gameAudio.play("sfx_dash_whoosh", { volume: 0.55 });
      this.fx.sparks(this.px + PLAYER_W * 0.5, this.py + PLAYER_H * 0.45, portalColor(partner), 18, -Math.PI / 2, 1.4);
      this.camX = Math.max(0, Math.min(Math.max(0, this.level.width - VIEW_W), this.px - VIEW_W * 0.32));
      return;
    }
  }

  private tickWaveA(dt: number) {
    for (const p of this.platforms) {
      if (p.kind === "prismBounce") {
        if ((p.charge ?? 0) > 0) {
          p.chargeTimer = (p.chargeTimer ?? 0) - dt;
          if ((p.chargeTimer ?? 0) <= 0) {
            p.charge = 0;
            p.chargeTimer = 0;
          }
        }
        if ((p.timer ?? 0) > 0) p.timer = Math.max(0, (p.timer ?? 0) - dt);
      }
      if (p.kind === "honeyGlaze" && (p.caramel ?? 0) > 0) {
        p.caramel = Math.max(0, (p.caramel ?? 0) - dt);
      }
      if (p.kind === "holoBridge" && (p.solidT ?? 0) > 0) {
        p.solidT = Math.max(0, (p.solidT ?? 0) - dt);
        if ((p.timer ?? 0) > 0) p.timer = Math.max(0, (p.timer ?? 0) - dt);
      }
      if (p.kind === "eqBar") {
        const minH = p.minH ?? 36;
        const maxH = p.maxH ?? minH + 120;
        const wave = eqWave(this.time, p.phase ?? 0, p.bpm ?? EQ_BPM);
        const h = minH + (maxH - minH) * wave;
        const prevY = p.y;
        p.y = (p.originY ?? p.y) - (h - minH);
        p.h = h;
        p.vyCarry = p.y - prevY;
        p.vxCarry = 0;
      }
    }
    if (this.shielding) this.activateNearbyHolo();
  }

  private activateHolo(p: Platform) {
    if (p.kind !== "holoBridge") return;
    const was = (p.solidT ?? 0) > 0;
    p.solidT = HOLO_SOLID;
    p.timer = 0.28;
    if (!was) {
      gameAudio.play("sfx_holo_bridge", { volume: 0.62, vary: false });
      this.fx.sparks(p.x + p.w * 0.5, p.y, "#00f0ff", 14, -Math.PI / 2, 1.2);
    }
  }

  private activateNearbyHolo() {
    const cx = this.px + PLAYER_W * 0.5;
    const cy = this.py + PLAYER_H * 0.5;
    for (const p of this.platforms) {
      if (p.kind !== "holoBridge") continue;
      if (nearRect(cx, cy, p, HOLO_SHIELD_RANGE)) this.activateHolo(p);
    }
  }

  private chargePrism(p: Platform) {
    p.charge = Math.min(PRISM_CHARGE_MAX, (p.charge ?? 0) + 1);
    p.chargeTimer = PRISM_DECAY;
    p.timer = 0.18;
    gameAudio.play("sfx_prism_charge", { volume: 0.55, rate: 1 + (p.charge ?? 0) * 0.06 });
    this.fx.sparks(p.x + p.w * 0.5, p.y, (p.charge ?? 0) >= 2 ? "#ff2a85" : "#00f0ff", 12);
  }

  private caramelizeHoney(p: Platform) {
    p.caramel = HONEY_CARAMEL;
    gameAudio.play("sfx_honey_caramelize", { volume: 0.62 });
    this.fx.sparks(p.x + p.w * 0.5, p.y + 6, "#ffd84d", 14);
  }

  private tickWaveB(dt: number) {
    const footX = this.px + PLAYER_W * 0.5;
    for (const p of this.platforms) {
      if (p.kind === "seesawCrane") {
        const prev = p.tilt ?? 0;
        const on =
          this.grounded &&
          !this.gravFlip &&
          footX >= p.x - 2 &&
          footX <= p.x + p.w + 2 &&
          Math.abs(this.py + PLAYER_H - surfaceY(p, footX)) < 18;
        let target = 0;
        if (on) {
          const u = (footX - (p.x + p.w * 0.5)) / Math.max(1, p.w * 0.5);
          target = Math.max(-SEESAW_MAX, Math.min(SEESAW_MAX, u * SEESAW_MAX));
        }
        const rate = on ? SEESAW_TILT_RATE : SEESAW_RETURN;
        const next = prev + Math.max(-rate * dt, Math.min(rate * dt, target - prev));
        p.tiltVel = dt > 0 ? (next - prev) / dt : 0;
        p.tilt = next;
        const leftY = surfaceY(p, p.x);
        const rightY = surfaceY(p, p.x + p.w);
        p.y = Math.min(leftY, rightY, p.originY ?? p.y) - 8;
        p.h = Math.max(22, Math.abs(rightY - leftY) + 28);
        p.vyCarry = 0;
        p.vxCarry = 0;
      }
      if (p.kind === "polarityBelt") {
        if ((p.flipT ?? 0) > 0) p.flipT = Math.max(0, (p.flipT ?? 0) - dt);
        p.vx = beltDir(p) * POLARITY_SPEED;
      }
      if (p.kind === "thermalGeyser") {
        p.cycleT = (p.cycleT ?? 0) + dt;
        const prevY = p.y;
        p.y = geyserY(p);
        p.vyCarry = p.y - prevY;
        p.vxCarry = 0;
        const riding =
          this.grounded &&
          footX >= p.x - 2 &&
          footX <= p.x + p.w + 2 &&
          Math.abs(this.py + PLAYER_H - surfaceY(p, footX)) < 22;
        const phase = geyserPhase(p).name;
        const key = `${p.x}:${p.originY ?? p.y}`;
        if (riding && phase === "rise") {
          if (this.geyserRiseKey !== key) {
            this.geyserRiseKey = key;
            gameAudio.play("sfx_thermal_geyser", { volume: 0.7, vary: false });
          }
        } else if (this.geyserRiseKey === key && (!riding || phase !== "rise")) {
          this.geyserRiseKey = null;
        }
      }
      if (p.kind === "droneBarge") {
        const prevX = p.x;
        const prevY = p.y;
        p.phase = (p.phase ?? 0) + dt;
        const leftOn = p.tetherL !== false;
        const rightOn = p.tetherR !== false;
        const live = (leftOn ? 1 : 0) + (rightOn ? 1 : 0);
        if (live === 0) {
          const drop = p.dropY ?? (p.originY ?? p.y) + 180;
          p.y += Math.max(-220 * dt, Math.min(220 * dt, drop - p.y));
          p.tilt = 0;
          p.x = p.originX ?? p.x;
        } else {
          const bob = Math.sin((p.phase ?? 0) * 1.6) * BARGE_BOB;
          p.x = (p.originX ?? p.x) + Math.sin((p.phase ?? 0) * ((p.vx ?? 36) / 40)) * (p.range ?? 0);
          const rest = p.originY ?? p.y;
          if (live === 1) {
            p.tilt = leftOn ? 0.18 : -0.18;
            p.y = rest + 28 + bob * 0.4;
          } else {
            p.tilt = Math.sin((p.phase ?? 0) * 1.1) * 0.04;
            p.y = rest + bob;
          }
        }
        p.vxCarry = dt > 0 ? (p.x - prevX) / dt : 0;
        p.vyCarry = p.y - prevY;
      }
    }
    const pulsed = this.shielding && !this.shieldWas;
    this.shieldWas = this.shielding;
    if (pulsed) this.flipNearbyBelts();
  }

  private flipBelt(p: Platform) {
    if (p.kind !== "polarityBelt") return;
    p.flipT = POLARITY_FLIP;
    p.timer = 0.22;
    gameAudio.play("sfx_polarity_flip", { volume: 0.62 });
    this.fx.sparks(p.x + p.w * 0.5, p.y, beltDir(p) >= 0 ? "#00f0ff" : "#ff2a85", 14);
  }

  private flipNearbyBelts() {
    const cx = this.px + PLAYER_W * 0.5;
    const cy = this.py + PLAYER_H * 0.5;
    for (const p of this.platforms) {
      if (p.kind !== "polarityBelt") continue;
      if (nearBelt(cx, cy, p, 220)) this.flipBelt(p);
    }
  }

  private snapTether(p: Platform, side: "L" | "R") {
    if (p.kind !== "droneBarge") return;
    if (side === "L") {
      if (p.tetherL === false) return;
      p.tetherL = false;
    } else {
      if (p.tetherR === false) return;
      p.tetherR = false;
    }
    gameAudio.play("sfx_crate_break", { volume: 0.6, rate: 0.92 });
    const d = droneWorld(p, side);
    this.fx.sparks(d.x + d.w * 0.5, d.y + d.h * 0.5, "#ffd84d", 18);
    this.fx.sparks(d.x + d.w * 0.5, d.y + d.h * 0.5, "#ff2a85", 10);
  }

  private attachFlip(rail: Platform) {
    this.gravFlip = true;
    this.flipRail = rail;
    this.pvy = 0;
    this.grounded = true;
    this.jetpacking = false;
    const footX = this.px + PLAYER_W * 0.5;
    this.py = surfaceY(rail, footX);
    gameAudio.play("sfx_dash_whoosh", { volume: 0.5, rate: 0.92 });
    this.fx.sparks(footX, this.py, "#ff2a85", 12, Math.PI / 2, 1.1);
  }

  private unflipGravity() {
    if (!this.gravFlip) return;
    this.gravFlip = false;
    this.flipRail = null;
    this.grounded = false;
    this.pvy = 180;
    gameAudio.play("sfx_jump", { volume: 0.45, rate: 0.9 });
  }

  private tryGrabCeiling() {
    if (this.gravFlip) return;
    const head = this.py;
    const cx = this.px + PLAYER_W * 0.5;
    for (const p of this.platforms) {
      if (p.kind !== "gravityCatwalk" || !p.ceiling || p.gone) continue;
      if (cx < p.x - 8 || cx > p.x + p.w + 8) continue;
      const surf = surfaceY(p, cx);
      if (head <= surf + GRAV_FLIP_GRAB && head >= surf - 36 && this.pvy <= 40) {
        this.attachFlip(p);
        return;
      }
    }
  }

  private tryInvertPad() {
    if (!this.downHeld || !this.grounded || this.gravFlip) return;
    const feet = this.py + PLAYER_H;
    const cx = this.px + PLAYER_W * 0.5;
    for (const p of this.platforms) {
      if (p.kind !== "gravityCatwalk" || !p.invertPad || p.ceiling) continue;
      if (cx < p.x || cx > p.x + p.w) continue;
      if (Math.abs(feet - surfaceY(p, cx)) > 12) continue;
      const rail = this.platforms.find(
        (r) => r.kind === "gravityCatwalk" && r.ceiling && cx >= r.x - 40 && cx <= r.x + r.w + 40,
      );
      if (rail) this.attachFlip(rail);
      else {
        this.gravFlip = true;
        this.flipRail = null;
        this.grounded = false;
        this.pvy = -220;
      }
      return;
    }
  }

  private stickFlipRail() {
    if (!this.gravFlip) return;
    const cx = this.px + PLAYER_W * 0.5;
    let rail = this.flipRail;
    if (!rail || rail.gone || cx < rail.x - 6 || cx > rail.x + rail.w + 6) {
      rail =
        this.platforms.find(
          (p) =>
            p.kind === "gravityCatwalk" &&
            p.ceiling &&
            !p.gone &&
            cx >= p.x - 4 &&
            cx <= p.x + p.w + 4,
        ) ?? null;
    }
    if (!rail) {
      this.unflipGravity();
      return;
    }
    this.flipRail = rail;
    this.py = surfaceY(rail, cx);
    this.pvy = 0;
    this.grounded = true;
  }

  private applyHoneyWalls(dt: number) {
    this.honeySlideWas = this.honeySlide;
    this.honeySlide = Math.max(0, this.honeySlide - dt);
    if (this.grounded) return;
    const box = this.playerBox();
    for (const p of this.platforms) {
      if (!isHoneyWall(p) || p.gone) continue;
      const touching =
        box.x + box.w >= p.x - 4 &&
        box.x <= p.x + p.w + 4 &&
        box.y + box.h > p.y + 6 &&
        box.y < p.y + p.h - 4;
      if (!touching) continue;
      const fromLeft = box.x + box.w * 0.5 < p.x + p.w * 0.5;
      this.honeyWallNx = fromLeft ? -1 : 1;
      if (this.pvy > 70) this.pvy = 70;
      this.honeySlide = 0.12;
      if (this.honeySlideWas <= 0) {
        gameAudio.play("sfx_honey_squish", { volume: 0.42, rate: 0.95 });
      }
      this.coyote = Math.max(this.coyote, 0.08);
      if (Math.random() < 0.35) {
        this.fx.sparks(fromLeft ? p.x : p.x + p.w, box.y + box.h * 0.6, "#ffd84d", 3);
      }
      break;
    }
  }

  private tryGrabZip() {
    if (this.grindId != null || this.springLock > 0) return;
    const cx = this.px + PLAYER_W * 0.5;
    const cy = this.py + PLAYER_H * 0.55;
    for (let i = 0; i < this.platforms.length; i++) {
      const p = this.platforms[i]!;
      if (p.kind !== "zipCable" || p.gone) continue;
      const hit = distToZip(p, cx, cy);
      if (hit.dist > ZIP_GRAB) continue;
      if (this.pvy < -80 && hit.dist > 18) continue;
      this.grindId = i;
      this.grindT = hit.t;
      const tan = zipTangent(p);
      const along = this.pvx * tan.x + this.pvy * tan.y;
      this.grindDir = along === 0 ? (this.facing >= 0 ? 1 : -1) : Math.sign(along) || 1;
      if (this.grindDir === 0) this.grindDir = 1;
      this.grounded = false;
      this.jetpacking = false;
      this.pvy = 0;
      gameAudio.play("sfx_zip_grab", { volume: 0.62, vary: false });
      return;
    }
  }

  private updateZipGrind(dt: number, inp: { jumpPressed: boolean; left: boolean; right: boolean }) {
    if (inp.left) this.grindDir = -1;
    if (inp.right) this.grindDir = 1;
    this.pvx = this.grindDir * ZIP_SPEED;
    this.facing = this.grindDir;
    void dt;
  }

  private followZip(dt: number) {
    if (this.grindId == null) return;
    const p = this.platforms[this.grindId];
    if (!p || p.kind !== "zipCable") {
      this.grindId = null;
      return;
    }
    const len = zipLength(p);
    this.grindT += (this.grindDir * ZIP_SPEED * dt) / len;
    if (this.grindT <= 0 || this.grindT >= 1) {
      const end = zipPoint(p, this.grindT <= 0 ? 0 : 1);
      this.px = end.x - PLAYER_W * 0.5;
      this.py = end.y - PLAYER_H;
      this.pvx = this.grindDir * ZIP_SPEED * 0.72;
      this.pvy = -80;
      this.grindId = null;
      return;
    }
    const pt = zipPoint(p, this.grindT);
    this.px = pt.x - PLAYER_W * 0.5;
    // Boot soles sit on the cable ride line (player.y + PLAYER_H === cable y).
    this.py = pt.y - PLAYER_H;
    this.pvy = 0;
    this.grounded = false;
    if (Math.random() < 0.85) {
      this.fx.sparks(pt.x, pt.y + 4, Math.random() < 0.5 ? "#ffd84d" : "#00f0ff", 4, Math.PI / 2, 0.8);
    }
  }

  private vaultOffZip() {
    const p = this.grindId != null ? this.platforms[this.grindId] : null;
    const tan = p ? zipTangent(p) : { x: this.facing, y: 0 };
    this.pvx = tan.x * this.grindDir * ZIP_SPEED * 0.85;
    this.pvy = -520;
    this.grindId = null;
    this.jumpBuf = 0;
    this.grounded = false;
    this.springLock = 0.12;
    gameAudio.play("sfx_zip_vault", { volume: 0.65 });
    this.fx.jump(this.px + PLAYER_W * 0.5, this.py + PLAYER_H - 4, "#00f0ff");
  }

  private applyUpdrafts(dt: number) {
    const box = this.playerBox();
    for (const p of this.platforms) {
      if (p.kind !== "updraft" && p.job !== "updraft") continue;
      if (!aabb(box, p)) continue;
      const lift = p.vy ?? -420;
      this.pvy += lift * dt * 2.4;
      this.pvy = Math.max(this.pvy, lift);
      this.grounded = false;
      if (Math.random() < 0.55) {
        this.fx.collect(
          p.x + p.w * (0.2 + Math.random() * 0.6),
          p.y + p.h * Math.random(),
          "#7ef9ff",
        );
      }
    }
  }

  private tryDropThrough() {
    if (!this.downHeld || !this.grounded) return;
    const box = this.playerBox();
    const feet = box.y + box.h;
    for (const p of this.platforms) {
      if (p.gone) continue;
      if (p.kind !== "oneway" && p.kind !== "blink") continue;
      if (box.x + box.w <= p.x + 1 || box.x >= p.x + p.w - 1) continue;
      if (Math.abs(feet - p.y) > 10) continue;
      this.dropLock = 0.28;
      this.grounded = false;
      this.pvy = 160;
      this.py += 8;
      return;
    }
  }

  private triggerPerch(p: Platform) {
    p.active = true;
    const link = p.link;
    for (const span of this.platforms) {
      if (span.job !== "span") continue;
      if (link && span.link !== link) continue;
      span.active = true;
      span.gone = false;
    }
    gameAudio.play("sfx_holo_bridge", { volume: 0.5, rate: 1.08 });
    this.radio = "GROK-9 · Relay bridge extended.";
  }

  private breakCrate(p: Platform) {
    if (p.gone) return;
    p.gone = true;
    if (p.loot === "ammo") {
      this.ammoPickups.push({
        x: p.x + 4,
        y: p.y - 8,
        w: 28,
        h: 28,
        amount: 12,
        collected: false,
      });
    } else if (p.loot === "coin") {
      this.coins.push({ x: p.x + 8, y: p.y - 6, w: 22, h: 22, collected: false, bob: 0 });
    }
    gameAudio.play("sfx_crate_break", { volume: 0.7 });
    this.fx.birdDeath(p.x + p.w * 0.5, p.y + p.h * 0.4);
  }

  private applySpawnPose() {
    const pose = this.safeStandPose(this.spawnX + PLAYER_W * 0.5, this.spawnY + PLAYER_H);
    this.px = pose.x;
    this.py = pose.y;
    this.pvx = 0;
    this.pvy = 140;
    this.invuln = Math.max(this.invuln, 1.15);
    this.spawnProtect = 0.7;
    this.grounded = false;
    this.airJumpsUsed = 0;
    this.jetpacking = false;
    this.hurtPoseT = 0;
    this.dashPoseT = 0;
    this.jumpHeld = false;
    this.springLock = 0;
    this.grindId = null;
    this.grindT = 0;
    this.honeySlide = 0;
    this.standHoney = null;
    this.gravFlip = false;
    this.flipRail = null;
  }

  private resolveX() {
    const box = this.playerBox();
    for (const p of this.platforms) {
      if (!this.platformSolidNow(p) && p.kind !== "crate") continue;
      if (p.gone) continue;
      if (p.job === "shoot" || p.job === "perch") continue;
      if (p.kind === "hazard" || p.kind === "checkpoint" || p.kind === "goal" || p.kind === "updraft") continue;
      if (p.kind === "oneway" || p.kind === "spring" || p.kind === "conveyor" || p.kind === "blink") continue;
      if (p.kind === "prismBounce" || p.kind === "holoBridge" || p.kind === "zipCable") continue;
      if (p.kind === "honeyGlaze" && !isHoneyWall(p)) continue;
      if (isWaveBKind(p.kind) || isWaveCKind(p.kind)) continue;
      if (p.kind === "mirrorSlab") {
        const feet = this.py + PLAYER_H;
        const surf = waveASurfaceY(p, this.px + PLAYER_W * 0.5);
        if (feet <= surf + SLOPE_STEP) continue;
      }
      if (p.h >= 180) continue; // sealed floor is a walk plane, not a wall
      if (!aabb(box, p)) continue;
      if (this.pvx > 0) {
        this.px = p.x - (HIT_OX + HIT_W);
        this.pvx = 0;
      } else if (this.pvx < 0) {
        this.px = p.x + p.w - HIT_OX;
        this.pvx = 0;
      }
      box.x = this.px + HIT_OX;
    }
    this.px = Math.max(-20, Math.min(this.level.width - PLAYER_W + 10, this.px));
  }

  /** Keep boots glued to prism/mirror/Wave B contours while walking the slope. */
  private stickWaveASlope() {
    if (this.gravFlip) return;
    if (this.springLock > 0 || this.pvy < -40) return;
    const footX = this.px + PLAYER_W * 0.5;
    const feet = this.py + PLAYER_H;
    for (const p of this.platforms) {
      const slope = isSlopeKind(p.kind) || isWaveBSlopeKind(p.kind) || isWaveCSlopeKind(p.kind);
      if (!slope || p.gone) continue;
      if (p.kind === "gravityCatwalk" && p.ceiling) continue;
      if (footX < p.x - 1 || footX > p.x + p.w + 1) continue;
      const surf = surfaceY(p, footX);
      const step = isWaveCSlopeKind(p.kind) ? SLOPE_STEP_C : isWaveBSlopeKind(p.kind) ? SLOPE_STEP_B : SLOPE_STEP;
      const delta = feet - surf;
      if (delta < -GROUND_SKIN || delta > step) continue;
      if (!this.grounded && !this.wasGrounded && this.pvy < 0) continue;
      this.py = surf - PLAYER_H;
      this.pvy = 0;
      this.grounded = true;
      if (p.kind === "thermalGeyser" || p.kind === "droneBarge") {
        this.platformRideVx = p.vxCarry ?? 0;
        this.platformRideVy = p.vyCarry ?? 0;
      }
      return;
    }
  }

  private resolveY() {
    const box = this.playerBox();
    for (const p of this.platforms) {
      if (p.gone) continue;
      if (p.job === "shoot" || p.job === "perch") continue;
      if (p.kind === "checkpoint" || p.kind === "goal" || p.kind === "updraft") continue;
      if (p.kind === "blink" && !this.blinkSolid(p)) continue;
      if (p.kind === "holoBridge" && !holoSolid(p)) continue;
      if (p.kind === "zipCable") continue;
      if (p.kind === "honeyGlaze" && isHoneyWall(p)) continue;
      if (p.kind === "gravityCatwalk" && p.ceiling) continue;
      if (p.job === "span" && !p.active) continue;

      if (p.kind === "hazard") {
        const live = p.job === "shock" && p.pulse ? this.shockLive(p) : true;
        if (live && aabb(box, p) && !this.shielding) {
          if (this.invuln <= 0) this.fx.hazard(box.x + box.w * 0.5, box.y + box.h * 0.6);
          this.hurt(25, -Math.sign(this.facing || 1) * 180);
        }
        continue;
      }

      if (
        p.kind === "oneway" ||
        p.kind === "spring" ||
        p.kind === "moving" ||
        p.kind === "solid" ||
        p.kind === "conveyor" ||
        p.kind === "blink" ||
        p.kind === "crate" ||
        p.kind === "prismBounce" ||
        p.kind === "honeyGlaze" ||
        p.kind === "eqBar" ||
        p.kind === "mirrorSlab" ||
        p.kind === "holoBridge" ||
        p.kind === "seesawCrane" ||
        p.kind === "polarityBelt" ||
        p.kind === "thermalGeyser" ||
        p.kind === "droneBarge" ||
        (p.kind === "gravityCatwalk" && !p.ceiling) ||
        p.kind === "warpPortal"
      ) {
        const solid =
          p.kind === "solid" ||
          p.kind === "moving" ||
          p.kind === "conveyor" ||
          p.kind === "crate" ||
          p.kind === "eqBar" ||
          p.kind === "mirrorSlab" ||
          p.kind === "holoBridge" ||
          p.kind === "seesawCrane" ||
          p.kind === "polarityBelt" ||
          p.kind === "thermalGeyser" ||
          p.kind === "droneBarge" ||
          (p.kind === "gravityCatwalk" && !p.ceiling) ||
          p.kind === "warpPortal" ||
          (p.kind === "honeyGlaze" && !isHoneyWall(p));
        if ((p.kind === "oneway" || p.kind === "blink") && this.dropLock > 0) continue;

        // Horizontal overlap required (with a tiny margin)
        if (box.x + box.w <= p.x + 1 || box.x >= p.x + p.w - 1) continue;

        const feet = box.y + box.h;
        const prevFeet = feet - this.pvy * FIXED_DT;
        const slope = isSlopeKind(p.kind) || isWaveBSlopeKind(p.kind) || isWaveCSlopeKind(p.kind);
        const surf = slope ? surfaceY(p, this.px + PLAYER_W * 0.5) : p.y;

        if (!solid) {
          // One-way / spring: only from above while falling
          if (this.pvy < 0 || prevFeet > surf + 8) continue;
        }

        // Ground contact: feet at or slightly above platform, or just crossed it
        const onTop =
          this.pvy >= 0 &&
          feet >= surf - GROUND_SKIN &&
          prevFeet <= surf + 12 &&
          box.y < surf; // not fully below platform

        if (onTop || (solid && aabb(box, p) && this.pvy >= 0 && prevFeet <= surf + 12 && box.y < surf)) {
          const fallSpeed = this.pvy;
          // Snap sprite feet flush to platform / slope surface
          this.py = surf - PLAYER_H;
          this.pvy = 0;
          this.grounded = true;
          box.y = this.py + HIT_OY;

          // Landing dust — only when arriving from air
          if (!this.wasGrounded) {
            this.fx.land(this.px + PLAYER_W * 0.5, surf, fallSpeed);
            this.landSquash = Math.min(0.38, 0.08 + fallSpeed / 1400);
            this.landRing = Math.min(1, fallSpeed / 520);
            this.landPoseT = 0.16;
            if (fallSpeed > 420) this.shake = Math.max(this.shake, 3 + fallSpeed / 280);
            if (p.kind !== "spring" && p.kind !== "prismBounce") {
              if (p.kind === "honeyGlaze") {
                gameAudio.play("sfx_honey_squish", { volume: 0.55 });
              } else if (fallSpeed > 420) {
                gameAudio.play("sfx_land_heavy", { volume: 0.62 });
              } else if (fallSpeed > 80) {
                gameAudio.play("sfx_land_light", { volume: 0.42 });
              }
              if (p.kind === "polarityBelt") {
                gameAudio.play("sfx_dash_whoosh", { volume: 0.4, rate: 0.95 });
              }
            }
          }

          if (p.kind === "spring") {
            this.pvy = SPRING_VY;
            this.grounded = false;
            this.jumpsLeft = 1;
            this.airJumpsUsed = 0;
            this.jetpacking = false;
            this.coyote = 0;
            this.jumpBuf = 0;
            this.springLock = 0.65;
            p.timer = 0.28;
            gameAudio.play("sfx_spring", { volume: 0.78 });
            this.fx.spring(this.px + PLAYER_W * 0.5, p.y);
          }
          if (p.kind === "prismBounce") {
            const charge = p.charge ?? 0;
            this.pvy = prismBounceVy(charge, SPRING_VY);
            this.grounded = false;
            this.jumpsLeft = 1;
            this.airJumpsUsed = 0;
            this.jetpacking = false;
            this.coyote = 0;
            this.jumpBuf = 0;
            this.springLock = 0.55 + charge * 0.12;
            p.timer = 0.28;
            gameAudio.play("sfx_prism_bounce", { volume: 0.8, rate: 0.96 + charge * 0.05 });
            this.fx.spring(this.px + PLAYER_W * 0.5, p.y);
            this.fx.sparks(this.px + PLAYER_W * 0.5, p.y, charge >= 2 ? "#ff2a85" : "#00f0ff", 16, -Math.PI / 2, 1.3);
          }
          if (p.kind === "moving") {
            this.platformRideVx = p.vxCarry ?? 0;
            this.platformRideVy = p.vyCarry ?? 0;
            this.ridingId = this.platforms.indexOf(p);
          }
          if (p.kind === "eqBar") {
            this.platformRideVy = p.vyCarry ?? 0;
            this.ridingId = this.platforms.indexOf(p);
            // Snap already placed feet on the live top; do not apply vyCarry twice.
          }
          if (p.kind === "conveyor") {
            this.platformRideVx = p.vx ?? 80;
          }
          if (p.kind === "polarityBelt") {
            this.platformRideVx = p.vx ?? beltDir(p) * POLARITY_SPEED;
          }
          if (p.kind === "thermalGeyser" || p.kind === "droneBarge") {
            this.platformRideVx = p.vxCarry ?? 0;
            this.platformRideVy = p.vyCarry ?? 0;
            this.ridingId = this.platforms.indexOf(p);
          }
          if (p.kind === "seesawCrane") {
            this.ridingId = this.platforms.indexOf(p);
          }
          if (p.kind === "honeyGlaze" && !isHoneyWall(p)) {
            this.standHoney = p;
            if (honeyCaramelized(p)) {
              this.platformRideVx = (p.dir ?? 1) * 220;
            }
          }
          if (p.job === "crumble") {
            p.timer = (p.timer ?? 0) + FIXED_DT;
            if (p.timer > (p.crumble ?? 0.5)) {
              p.gone = true;
              p.timer = 0;
            }
          }
        } else if (solid && aabb(box, p) && this.pvy < 0 && box.y >= p.y + p.h - 16) {
          this.py = p.y + p.h - HIT_OY;
          this.pvy = 0;
        }
      }
    }
  }

  /** Soft aim at the nearest bird, lofted so overhead flocks are hittable. */
  private aimShot(speed: number): { vx: number; vy: number } {
    const ox = this.px + PLAYER_W * 0.5;
    const oy = this.py + PLAYER_H * 0.32;
    let bestDx = this.facing * 200;
    let bestDy = -90;
    let best = 1e12;
    let hingeAim = false;
    for (const p of this.platforms) {
      if (p.gone || (p.job !== "bridge" && p.job !== "cheer")) continue;
      const target = p.job === "bridge" ? this.bridgeHinge(p) : p;
      const dx = target.x + target.w * 0.5 - ox;
      const dy = target.y + target.h * 0.5 - oy;
      if (dx * this.facing < -24) continue;
      const d = dx * dx + dy * dy;
      if (d < 420 * 420 && d < best) {
        best = d;
        bestDx = dx;
        bestDy = dy;
        hingeAim = p.job === "bridge";
      }
    }
    for (const b of this.birds) {
      if (b.dead) continue;
      const dx = b.x + b.w * 0.5 - ox;
      const dy = b.y + b.h * 0.5 - oy;
      const facingPenalty = dx * this.facing < -30 ? 180 : 0;
      const d = dx * dx + dy * dy + facingPenalty * facingPenalty;
      if (d < best) {
        best = d;
        bestDx = dx;
        bestDy = dy;
        hingeAim = false;
      }
    }
    if (this.level.horde && !this.bossGoalOpen && this.birds.length > 0 && this.birds.every((b) => b.dead)) {
      this.bossGoalOpen = true;
      for (const pl of this.platforms) {
        if (pl.kind === "goal") pl.active = true;
      }
      const partBeat = cagePartBeat(this.level.operation ?? 1);
      this.radio = formatRadio(partBeat ?? cageCheer());
      gameAudio.play("sfx_cage_clear", { volume: 0.78, vary: false });
      gameAudio.play("sfx_honey_bun", { volume: 0.55, vary: false });
    }
    if (this.boss && !this.boss.dead) {
      const dx = this.boss.x + this.boss.w * 0.5 - ox;
      const dy = this.boss.y + this.boss.h * 0.35 - oy;
      const d = dx * dx + dy * dy;
      if (d < best) {
        bestDx = dx;
        bestDy = dy;
        hingeAim = false;
      }
    }
    const len = Math.hypot(bestDx, bestDy) || 1;
    let vx = (bestDx / len) * speed;
    let vy = (bestDy / len) * speed;
    if (vx * this.facing < speed * 0.2) vx = this.facing * speed * 0.55;
    // Keep loft against birds. The drawbridge hinge sits on the near lip, below the gun.
    if (!hingeAim && vy > -40) vy = Math.min(vy, -55);
    return { vx, vy };
  }

  private cycleWeapon(dir: number) {
    const i = WEAPON_ORDER.indexOf(this.weapon);
    this.weapon = WEAPON_ORDER[(i + dir + WEAPON_ORDER.length) % WEAPON_ORDER.length]!;
    gameAudio.play("sfx_ui_select", { volume: 0.5 });
    this.emitHud();
  }

  private clampToWorld() {
    const minX = -4;
    const maxX = this.level.width - 48;
    const minY = -PLAYER_H * 6; // bounce pads may arc above the stage
    if (this.px < minX) {
      this.px = minX;
      this.pvx = Math.max(0, this.pvx);
    }
    if (this.px > maxX) {
      this.px = maxX;
      this.pvx = Math.min(0, this.pvx);
    }
    if (this.py < minY) {
      this.py = minY;
      if (this.pvy < 0) this.pvy = 0;
      // end jetpack / multi-jump climb at ceiling
      this.jetpacking = false;
    }
  }

  private spawnJumpRing() {
    this.jumpRings.push({
      x: this.px + 26,
      y: this.py + 56,
      life: 0.4,
      max: 0.4,
    });
  }

  private updateShield(dt: number, hold: boolean) {
    const want = hold && this.shield > 0.02;
    if (want) {
      if (!this.shielding) this.shieldAge = 0;
      else this.shieldAge += dt;
      if (!this.shieldAudioOn) {
        gameAudio.play("sfx_shield_up", { volume: 0.58, vary: false });
        this.shieldAudioOn = true;
      }
      this.shielding = true;
      this.shield = Math.max(0, this.shield - dt);
      this.shieldRegenAcc = 0;
      if (this.shield <= 0) {
        this.shield = 0;
        this.shielding = false;
        this.shieldAudioOn = false;
        gameAudio.play("sfx_shield_break", { volume: 0.72, vary: false });
      }
    } else {
      this.shielding = false;
      this.shieldAudioOn = false;
      this.shieldAge = 99;
      // 20% of max (1s) every 2s → 0.5 shield-seconds per real second
      if (this.shield < this.maxShield) {
        this.shieldRegenAcc += dt;
        while (this.shieldRegenAcc >= 2) {
          this.shieldRegenAcc -= 2;
          this.shield = Math.min(this.maxShield, this.shield + this.maxShield * 0.2);
        }
      } else {
        this.shieldRegenAcc = 0;
      }
    }
  }

  private tryFire(fromCharge = false) {
    const w = WEAPONS[this.weapon];
    if (this.weapon === "charge" && !fromCharge) return;
    const chargeMul = this.weapon === "charge" ? 0.5 + this.weaponCharge * 1.2 : 1;
    const cost = w.cost;
    const stamCost =
      w.stamina *
      (this.weapon === "charge" ? 0.6 + this.weaponCharge * 0.6 : 1) *
      this.passives.stamLean;
    if (this.ammo < cost || this.stamina < stamCost) {
      gameAudio.play("sfx_empty_click", { volume: 0.5, vary: false });
      return;
    }
    this.ammo -= cost;
    this.stamina -= stamCost;
    const od = this.overdriveT > 0;
    const cdScale = this.passives.fireMul * (this.rapidT > 0 ? 0.5 : 1) * (od ? 0.67 : 1);
    this.fireCd = (this.weapon === "charge" ? 0.45 : w.cooldown) * cdScale;
    const dmgMul = this.passives.dmgMul * (this.overloadT > 0 ? 2 : 1) * (od ? 1.5 : 1);
    const forceHoming = this.homingBurst > 0 || this.weapon === "homing";
    const pierce = od || Math.random() < this.passives.pierce;
    if (this.attackT <= 0) this.shootAnim = 0;
    // Hold the fire pose through the weapon cooldown so tap/hold FIRE stays planted.
    this.attackT = Math.max(0.3, this.fireCd);
    gameAudio.play(this.character === "grok" ? "sfx_grok_blaster" : "sfx_goblin_blaster", {
      volume: 0.38,
    });
    gameAudio.play(weaponSfx(this.weapon), {
      volume: 0.58,
    });

    const muzzle = this.heroMuzzlePoint();
    const ox = muzzle.x;
    const oy = muzzle.y;
    const dir = this.facing;
    const aim = this.aimShot(w.speed * this.passives.bulletMul);

    if (this.weapon === "spread") {
      for (let i = -1; i <= 1; i++) {
        this.lasers.push({
          x: ox, y: oy + i * 6, w: 18, h: 6,
          vx: aim.vx, vy: aim.vy + i * 95, life: 0.7, dmg: w.dmg * dmgMul,
          color: od ? "#7ef9ff" : "#39ff9a", fromPlayer: true, homing: forceHoming, pierce, weapon: this.weapon,
        });
      }
    } else if (this.weapon === "beam") {
      this.beamActive = 0.22;
      this.lasers.push({
        x: ox, y: oy - 2, w: 90, h: 10,
        vx: aim.vx * 1.15, vy: aim.vy, life: 0.22, dmg: w.dmg * dmgMul,
        color: od ? "#ff2bd6" : "#00f0ff", fromPlayer: true, homing: forceHoming, pierce, weapon: this.weapon,
      });
    } else if (this.weapon === "homing") {
      this.lasers.push({
        x: ox, y: oy, w: 16, h: 16,
        vx: aim.vx, vy: aim.vy - 30, life: 1.6, dmg: w.dmg * dmgMul,
        color: od ? "#ffcc33" : "#c77dff", fromPlayer: true, homing: true, pierce, weapon: this.weapon,
      });
    } else if (this.weapon === "charge") {
      const p = this.weaponCharge;
      this.lasers.push({
        x: ox, y: oy - 4, w: 28 + p * 40, h: 10 + p * 8,
        vx: aim.vx * (0.85 + p * 0.3), vy: aim.vy,
        life: 0.35 + p * 0.2, dmg: Math.ceil(w.dmg * chargeMul * dmgMul),
        color: p > 0.85 ? "#ffffff" : od ? "#ff2bd6" : "#ffcc33", fromPlayer: true, homing: forceHoming, pierce, weapon: this.weapon,
      });
      this.fx.muzzle(ox, oy, p > 0.85 ? "#ffffff" : "#ffcc33", dir);
      this.fx.sparks(ox, oy, "#ffcc33", 6 + Math.floor(p * 8), dir > 0 ? 0 : Math.PI, 0.7);
      this.muzzleFlash = 1.2;
      this.muzzleColor = p > 0.85 ? "#ffffff" : "#ffcc33";
      this.weaponCharge = 0;
    } else if (this.weapon === "nova") {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        this.lasers.push({
          x: this.px + 20, y: this.py + 28, w: 14, h: 14,
          vx: Math.cos(a) * w.speed * this.passives.bulletMul,
          vy: Math.sin(a) * w.speed * this.passives.bulletMul,
          life: 0.45, dmg: w.dmg * dmgMul, color: od ? "#ffcc33" : "#ff2bd6", fromPlayer: true, nova: true, pierce, weapon: this.weapon,
        });
      }
      this.fx.muzzle(this.px + 26, this.py + 30, "#ff2bd6", dir);
      this.fx.orbs(this.px + 26, this.py + 30, "#ff2bd6", 8, 140);
      this.muzzleFlash = 1.05;
      this.muzzleColor = "#ff2bd6";
    } else if (this.weapon === "ricochet") {
      this.lasers.push({
        x: ox, y: oy, w: 14, h: 14,
        vx: aim.vx, vy: aim.vy - 80, life: 1.8, dmg: w.dmg * dmgMul,
        color: od ? "#ff2bd6" : "#00f0ff", fromPlayer: true, bounces: 3, homing: forceHoming, pierce, weapon: this.weapon,
      });
    } else {
      this.lasers.push({
        x: ox, y: oy, w: 22, h: 8,
        vx: aim.vx, vy: aim.vy, life: 0.85, dmg: w.dmg * dmgMul,
        color: od ? "#00f0ff" : "#ff2bd6", fromPlayer: true, homing: forceHoming, pierce, weapon: this.weapon,
      });
    }
    if (this.weapon !== "charge" && this.weapon !== "nova") {
      const muzzleColor =
        this.weapon === "beam"
          ? "#00f0ff"
          : this.weapon === "spread"
            ? "#39ff9a"
            : this.weapon === "homing"
              ? "#c77dff"
              : this.weapon === "ricochet"
                ? "#00f0ff"
                : "#ff2bd6";
      this.fx.muzzle(ox, oy, muzzleColor, dir);
      this.muzzleFlash = 1;
      this.muzzleColor = muzzleColor;
    }
    this.emitHud();
  }

  private resetCombatJuice() {
    this.hitstopFrames = 0;
    this.heatCombo = 0;
    this.heat = 0;
    this.overdriveT = 0;
    this.heatReady = false;
    this.pops = [];
    this.burstRings = [];
    this.shieldAge = 99;
  }

  private addHitstop(frames: number) {
    this.hitstopFrames = Math.max(this.hitstopFrames, frames);
  }

  private tickHitstop(dt: number) {
    this.tickCombatJuice(dt);
    this.fx.update(dt);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 8);
    for (const b of this.birds) {
      if (b.hitFlash && b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
    }
    if (this.boss && this.boss.flash > 0) this.boss.flash = Math.max(0, this.boss.flash - dt);
  }

  private tickCombatJuice(dt: number) {
    if (this.overdriveT > 0) {
      this.overdriveT = Math.max(0, this.overdriveT - dt);
      if (this.overdriveT <= 0) {
        this.heat = 0;
        this.heatReady = false;
        this.heatCombo = 0;
      }
    }
    for (const p of this.pops) {
      p.life -= dt;
      p.y += p.vy * dt;
      p.vy *= 0.96;
    }
    this.pops = this.pops.filter((p) => p.life > 0);
    for (const r of this.burstRings) r.life -= dt;
    this.burstRings = this.burstRings.filter((r) => r.life > 0);
  }

  private popDamage(x: number, y: number, dmg: number, crit = false) {
    this.pops.push({
      x: x + (Math.random() - 0.5) * 10,
      y,
      vy: crit ? -78 : -62,
      text: formatDamage(dmg),
      color: crit ? "#ffcc33" : "#ffffff",
      life: crit ? 0.72 : 0.55,
      max: crit ? 0.72 : 0.55,
      crit,
    });
    if (crit) this.popCallout(x, y - 16, "CRIT!", "#ffcc33");
  }

  private popCallout(x: number, y: number, text: string, color: string) {
    this.pops.push({
      x,
      y,
      vy: -48,
      text,
      color,
      life: 0.62,
      max: 0.62,
      callout: true,
    });
  }

  private bumpHeat(amount: number) {
    if (this.overdriveT > 0) return;
    this.heatCombo += 1;
    this.heat = Math.min(1, this.heat + amount);
    if (this.heat >= 1) {
      this.heatReady = true;
      this.startOverdrive();
    }
  }

  private resetHeat() {
    this.heatCombo = 0;
    if (this.overdriveT <= 0) {
      this.heat = 0;
      this.heatReady = false;
    }
  }

  private startOverdrive() {
    if (this.overdriveT > 0) return;
    this.overdriveT = OVERDRIVE_TIME;
    this.heat = 1;
    this.heatReady = false;
    this.powerPulse = Math.max(this.powerPulse, 0.45);
    this.chromPulse = Math.max(this.chromPulse, 0.28);
    gameAudio.play("sfx_power_seed", { volume: 0.78, vary: false });
    this.popCallout(this.px + PLAYER_W * 0.5, this.py - 8, "NEON OVERDRIVE", "#ff2bd6");
    this.emitHud();
  }

  tapHeat() {
    if (this.heatReady || this.heat >= 1) this.startOverdrive();
  }

  private knockBird(b: Bird, dirX: number, dirY: number, force: number) {
    const len = Math.hypot(dirX, dirY) || 1;
    b.knockVx = (dirX / len) * force;
    b.knockVy = (dirY / len) * force * 0.55 - 40;
  }

  private breakSeagullGuard(b: Bird) {
    if ((b.guardMax ?? 0) <= 0 || b.guardBroken) return;
    b.guardBroken = true;
    b.guard = 0;
    b.stun = Math.max(b.stun ?? 0, STOMP_STUN);
    this.popCallout(b.x + b.w * 0.5, b.y - 6, "BREAK!", "#7ad7ff");
    this.bumpHeat(HEAT_PER_BREAK);
    this.addHitstop(HITSTOP_HEAVY);
    this.shake = Math.max(this.shake, 4);
    this.fx.sparks(b.x + b.w * 0.5, b.y + b.h * 0.4, "#7ad7ff", 12);
    gameAudio.play("sfx_shield_break", { volume: 0.5 });
  }

  private breakOwlShield(b: Bird) {
    if ((b.owlShield ?? 0) <= 0) return;
    b.owlShield = 0;
    b.tetherFrom = 0;
    this.popCallout(b.x + b.w * 0.5, b.y - 6, "BREAK!", "#5ce1ff");
    this.bumpHeat(HEAT_PER_BREAK);
    this.addHitstop(HITSTOP_HEAVY);
    this.fx.sparks(b.x + b.w * 0.5, b.y + b.h * 0.4, "#5ce1ff", 12);
    gameAudio.play("sfx_shield_break", { volume: 0.5 });
  }

  private shatterOwlTethers(owl: Bird) {
    for (const ally of this.birds) {
      if (ally.dead) continue;
      if (ally.tetherFrom === owl.uid || owl.tetherTo === ally.uid) {
        if ((ally.owlShield ?? 0) > 0) this.breakOwlShield(ally);
        ally.tetherFrom = 0;
        ally.owlShield = 0;
      }
    }
    owl.tetherTo = 0;
  }

  private absorbOwlShield(b: Bird): boolean {
    if ((b.owlShield ?? 0) <= 0) return false;
    b.owlShield = (b.owlShield ?? 0) - 1;
    b.hitFlash = WHITE_FLASH;
    this.fx.hit(b.x + b.w * 0.5, b.y + b.h * 0.4, "#5ce1ff");
    if ((b.owlShield ?? 0) <= 0) this.breakOwlShield(b);
    return true;
  }

  private applyLaserToBird(l: Laser, b: Bird) {
    const arch = archetypeOf(b.kind);
    const facing = b.facing ?? (b.vx >= 0 ? 1 : -1);
    const fromFront = Math.sign(l.vx || 1) === -facing;
    const weapon = l.weapon ?? this.weapon;
    const bounced = (l.ricochets ?? 0) > 0 || (l.bounces != null && l.bounces < 3);
    const counter = weaponCounter(weapon, b.kind, { bounced, nova: !!l.nova });
    const heavy =
      l.dmg >= 16 ||
      !!l.nova ||
      !!l.pierce ||
      this.overloadT > 0 ||
      this.overdriveT > 0 ||
      !!l.reflected ||
      counter.breakGuard;
    let dmg = l.dmg * counter.mul;
    let guarded = false;
    if (this.absorbOwlShield(b)) {
      if (!l.nova && !l.pierce) l.life = 0;
      this.bumpHeat(HEAT_PER_HIT);
      return;
    }
    if (counter.breakGuard && (b.guard ?? 0) > 0) {
      this.breakSeagullGuard(b);
    } else if (arch.behavior === "shield" && fromFront && !heavy && (b.guard ?? 0) > 0) {
      b.guard = (b.guard ?? 0) - 1;
      dmg = Math.max(0, l.dmg * 0.15);
      guarded = true;
      this.fx.hit(b.x + b.w * 0.5, b.y + b.h * 0.4, "#7ad7ff");
      if ((b.guard ?? 0) <= 0) this.breakSeagullGuard(b);
    }
    const crit = !!l.crit || counter.crit || !!l.reflected;
    if (crit) dmg *= 1.35;
    b.hp -= dmg;
    b.hitFlash = WHITE_FLASH;
    this.knockBird(b, l.vx, l.vy, l.reflected ? 260 : 150);
    if (!l.nova && !l.pierce) l.life = 0;
    this.fx.hit(b.x + 20, b.y + 16, crit ? "#ffcc33" : l.color);
    this.popDamage(b.x + b.w * 0.5, b.y, dmg, crit);
    this.bumpHeat(l.reflected ? HEAT_PER_REFLECT : HEAT_PER_HIT);
    gameAudio.play("sfx_enemy_hit", { volume: 0.48 });
    const heavyHit = isHeavyHit(weapon, l.nova, l.pierce) || !!l.reflected || guarded;
    if (heavyHit) {
      this.addHitstop(HITSTOP_HEAVY);
      this.shake = Math.max(this.shake, 3.5);
    }
    if (b.hp <= 0) {
      this.killBird(b);
      gameAudio.play("sfx_enemy_ko", { volume: 0.55 });
    }
  }

  private shootPelicanBombs(l: Laser) {
    if (l.life <= 0) return;
    for (const bomb of this.lasers) {
      if (bomb === l || bomb.fromPlayer || !bomb.grav || bomb.life <= 0) continue;
      if (!aabb(l, bomb)) continue;
      bomb.life = 0;
      this.fx.burst(bomb.x + bomb.w * 0.5, bomb.y + bomb.h * 0.5, "#ff8a4a", 14);
      this.fx.sparks(bomb.x, bomb.y, "#ffcc33", 10);
      this.popCallout(bomb.x, bomb.y - 8, "POP!", "#ff8a4a");
      gameAudio.play("sfx_crate_break", { volume: 0.5, rate: 1.15 });
      if (!l.nova && !l.pierce) l.life = 0;
      break;
    }
  }

  private tryPerfectReflect(l: Laser): boolean {
    if (this.shieldAge > perfectShieldWindow(this.character)) return false;
    const mul = reflectDamageMul(this.character);
    let tx = this.px + (this.facing >= 0 ? 220 : -220);
    let ty = this.py;
    if (l.ownerId === -1 && this.boss && !this.boss.dead) {
      tx = this.boss.x + this.boss.w * 0.5;
      ty = this.boss.y + this.boss.h * 0.5;
    } else if (l.ownerId != null) {
      const owner = this.birds.find((b) => !b.dead && b.uid === l.ownerId);
      if (owner) {
        tx = owner.x + owner.w * 0.5;
        ty = owner.y + owner.h * 0.5;
      }
    }
    const ang = Math.atan2(ty - (l.y + l.h * 0.5), tx - (l.x + l.w * 0.5));
    const spd = Math.max(420, Math.hypot(l.vx, l.vy) * 1.25);
    l.fromPlayer = true;
    l.reflected = true;
    l.crit = true;
    l.pierce = true;
    l.grav = undefined;
    l.homing = true;
    l.vx = Math.cos(ang) * spd;
    l.vy = Math.sin(ang) * spd;
    l.dmg = Math.max(4, l.dmg * mul);
    l.life = Math.max(l.life, 1.1);
    l.color = "#ffcc33";
    l.w = Math.max(l.w, 16);
    l.h = Math.max(l.h, 16);
    l.weapon = this.weapon;
    this.fx.hit(l.x, l.y, "#ffcc33");
    this.fx.orbs(l.x, l.y, "#ffffff", 6, 90);
    this.popCallout(this.px + PLAYER_W * 0.5, this.py - 4, "REFLECT!", "#ffcc33");
    this.addHitstop(HITSTOP_HEAVY);
    this.shake = Math.max(this.shake, 4.5);
    this.bumpHeat(HEAT_PER_REFLECT);
    gameAudio.play("sfx_shield_hit", { volume: 0.62, vary: false });
    gameAudio.play("sfx_wpn_ricochet", { volume: 0.58, rate: 1.18 });
    if (l.ownerId != null && l.ownerId > 0) {
      const owner = this.birds.find((b) => !b.dead && b.uid === l.ownerId);
      if (owner && (owner.guard ?? 0) > 0) this.breakSeagullGuard(owner);
    }
    return true;
  }

  private resolveBirdContact(b: Bird) {
    if (!aabb(this.playerBox(), b)) return;
    if (this.tryHeadStomp(b)) return;
    if (this.shielding) {
      if (this.shieldHitCd <= 0) {
        gameAudio.play("sfx_shield_hit", { volume: 0.4 });
        this.shieldHitCd = 0.18;
      }
      return;
    }
    if (this.invuln <= 0) {
      const arch = archetypeOf(b.kind);
      this.hurt(arch.contactDamage, -Math.sign(b.vx || b.facing || 1) * 200);
    }
  }

  private tryHeadStomp(b: Bird): boolean {
    const box = this.playerBox();
    const feet = box.y + box.h;
    const mid = b.y + b.h * 0.5;
    const descending = this.pvy > 40;
    const fromAbove = feet <= mid + 16 && box.y < b.y + b.h * 0.42;
    if (!descending || !fromAbove) return false;
    const arch = archetypeOf(b.kind);
    const dmg = stompDamage(Math.max(2, arch.hp * 0.55), this.character);
    if (this.absorbOwlShield(b)) {
      this.pvy = STOMP_BOUNCE * this.passives.jumpMul;
      this.grounded = false;
      this.invuln = Math.max(this.invuln, 0.28);
      this.popCallout(b.x + b.w * 0.5, b.y - 14, "STOMP!", "#39ff9a");
      this.bumpHeat(HEAT_PER_STOMP);
      return true;
    }
    b.hp -= dmg;
    b.hitFlash = WHITE_FLASH;
    b.stun = STOMP_STUN;
    this.knockBird(b, b.x + b.w * 0.5 - (this.px + PLAYER_W * 0.5), 1, 120);
    if ((b.guard ?? 0) > 0) this.breakSeagullGuard(b);
    this.pvy = STOMP_BOUNCE * this.passives.jumpMul;
    this.grounded = false;
    this.invuln = Math.max(this.invuln, 0.28);
    this.springLock = Math.max(this.springLock, 0.12);
    if (this.character === "goblin") {
      this.airJumpsUsed = Math.max(0, this.airJumpsUsed - 1);
      this.jumpsLeft = Math.min(2, this.jumpsLeft + 1);
    } else {
      this.stamina = Math.min(this.maxStamina, this.stamina + 18);
    }
    this.popDamage(b.x + b.w * 0.5, b.y, dmg, this.character === "goblin");
    this.popCallout(b.x + b.w * 0.5, b.y - 14, "STOMP!", "#39ff9a");
    this.bumpHeat(HEAT_PER_STOMP);
    if (b.kind === "kestrel" || isFlockKind(b.kind)) {
      this.bumpHeat(HEAT_PER_STOMP * 0.55);
      this.pvy = STOMP_BOUNCE * this.passives.jumpMul * 1.12;
    }
    this.addHitstop(HITSTOP_HEAVY);
    this.shake = Math.max(this.shake, 3.5);
    this.fx.hit(b.x + b.w * 0.5, b.y, "#39ff9a");
    this.fx.jump(this.px + PLAYER_W * 0.5, feet, this.character === "goblin" ? "#39ff9a" : "#00f0ff");
    gameAudio.play("sfx_land_heavy", { volume: 0.55, rate: 1.12 });
    gameAudio.play("sfx_enemy_hit", { volume: 0.5 });
    if (b.hp <= 0) {
      this.killBird(b);
      gameAudio.play("sfx_enemy_ko", { volume: 0.55 });
    }
    return true;
  }

  private killBird(b: Bird) {
    if (b.dead) return;
    b.dead = true;
    b.hitFlash = WHITE_FLASH;
    if (b.kind === "owl_tech") this.shatterOwlTethers(b);
    const arch = archetypeOf(b.kind);
    const mul = heatMultiplier(this.heatCombo);
    this.score += Math.round(arch.score * mul);
    const cx = b.x + b.w * 0.5;
    const cy = b.y + b.h * 0.5;
    this.fx.birdDeath(cx, cy);
    this.fx.feathers(cx, cy, arch.visual.body, arch.visual.accent, arch.visual.belly);
    this.burstRings.push({
      x: cx,
      y: cy,
      life: 0.28,
      max: 0.28,
      color: arch.visual.accent,
      color2: arch.visual.belly,
    });
    this.popCallout(cx, cy - 18, "KO!", arch.visual.accent);
    this.addHitstop(HITSTOP_KO);
    this.shake = Math.max(this.shake, 5);
    const boost = dropBoost(mul);
    if (Math.random() < Math.min(0.85, arch.dropChance * boost)) {
      this.coins.push({
        x: b.x + b.w * 0.3,
        y: b.y,
        w: 28,
        h: 28,
        collected: false,
        bob: Math.random(),
      });
    }
    if (Math.random() < Math.min(0.55, arch.dropChance * 0.55 * boost)) {
      this.ammoPickups.push({
        x: b.x + b.w * 0.15,
        y: b.y + 8,
        w: 26,
        h: 26,
        amount: 6 + mul * 2,
        collected: false,
      });
    }
  }

  private fireEnemyShot(
    b: Bird,
    vx: number,
    vy: number,
    dmg: number,
    color: string,
    grav = 0,
    extra?: { mortar?: boolean; landX?: number; landY?: number; size?: number },
  ) {
    const size = extra?.size ?? (grav ? 16 : 12);
    this.lasers.push({
      x: b.x + b.w * 0.45,
      y: b.y + b.h * 0.4,
      w: size,
      h: size,
      vx,
      vy,
      life: extra?.mortar ? 3.2 : grav ? 2.8 : 2.1,
      dmg,
      color,
      fromPlayer: false,
      grav: grav || undefined,
      ownerId: b.uid,
      mortar: extra?.mortar,
      landX: extra?.landX,
      landY: extra?.landY,
    });
    this.fx.muzzle(b.x + b.w * 0.5, b.y + b.h * 0.5, color, Math.sign(vx) || 1);
    gameAudio.play("sfx_enemy_shot", { volume: 0.38 });
  }

  private updateBirds(dt: number) {
    const op = opOfLevel(this.level.id).id;
    const slot = (this.level.id - 1) % 10;
    const cap = maxConcurrentAggro(op, slot);
    const live = this.birds.filter((b) => !b.dead);
    const ranked = live
      .filter((b) => !isFlockFollower(b))
      .map((b) => ({
        b,
        d: Math.hypot(b.x - this.px, b.y - this.py),
      }))
      .sort((a, c) => a.d - c.d);
    const allowed = new Set(ranked.slice(0, cap).map((r) => r.b));

    for (const b of this.birds) {
      if (b.dead) continue;
      const arch = archetypeOf(b.kind);
      if (b.hitFlash && b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
      if (b.stun && b.stun > 0) b.stun = Math.max(0, b.stun - dt);
      if (b.recover && b.recover > 0) b.recover = Math.max(0, b.recover - dt);
      if (b.ghosts?.length) {
        for (const g of b.ghosts) g.life -= dt;
        b.ghosts = b.ghosts.filter((g) => g.life > 0);
      }
      if (b.knockVx) {
        b.x += b.knockVx * dt;
        b.knockVx *= Math.max(0, 1 - 6 * dt);
        if (Math.abs(b.knockVx) < 8) b.knockVx = 0;
      }
      if (b.knockVy) {
        b.y += b.knockVy * dt;
        b.knockVy *= Math.max(0, 1 - 5 * dt);
        if (Math.abs(b.knockVy) < 8) b.knockVy = 0;
      }
      if (b.stun && b.stun > 0) {
        b.windup = 0;
        b.t += dt;
        b.flap = 1 + Math.sin(b.t * 18) * 0.08;
        this.resolveBirdContact(b);
        continue;
      }
      if (b.windup && b.windup > 0) b.windup = Math.max(0, b.windup - dt);
      b.fireCd = Math.max(0, (b.fireCd ?? 0) - dt);
      b.t += dt;
      const flapRate = (b.windup && b.windup > 0) || Math.abs(b.vy) > 40 ? 14 : 8;
      b.frame = Math.floor(b.t * flapRate) % 4;
      b.flap = 1 + Math.sin(b.t * flapRate * Math.PI * 0.5) * 0.12;

      const dx = this.px + 20 - (b.x + b.w * 0.5);
      const dy = this.py + 30 - (b.y + b.h * 0.5);
      const dist = Math.hypot(dx, dy);
      const near = dist < arch.aggroRange;
      const canAct = near && allowed.has(b);
      b.facing = dx >= 0 ? 1 : -1;

      if (isFlockFollower(b)) {
        this.updateFlockFollower(b, dt);
      } else if (arch.behavior === "snipe") {
        // Hold the perch. Drift back home if knocked loose.
        const hx = b.homeX ?? b.x;
        const hy = b.homeY ?? b.y;
        b.x += (hx - b.x) * Math.min(1, 2.2 * dt);
        b.y += (hy - b.y) * Math.min(1, 2.2 * dt) + Math.sin(b.t * 2.2) * 6 * dt;
        b.vx = b.facing * arch.speed * 0.15;
        if (canAct && (b.fireCd ?? 0) <= 0 && (!b.windup || b.windup <= 0)) {
          b.windup = 0.72;
          b.diveTx = this.px + 16;
          b.diveTy = this.py + 28;
          b.fireCd = arch.fireRate;
        }
        if (b.windup && b.windup > 0 && b.windup < 0.08) {
          const ang = Math.atan2((b.diveTy ?? this.py) - b.y, (b.diveTx ?? this.px) - b.x);
          this.fireEnemyShot(b, Math.cos(ang) * 340, Math.sin(ang) * 340, arch.projectileDamage, "#7ad7ff");
          b.windup = 0;
        }
      } else if (arch.behavior === "dive") {
        if (!b.windup || b.windup <= 0) {
          b.x += b.vx * dt;
          b.y += Math.sin(b.t * 2.6 + b.x * 0.01) * 26 * dt;
          if (b.x < 40 || b.x > this.level.width - 80) b.vx *= -1;
          if (canAct && (b.fireCd ?? 0) <= 0) {
            b.windup = 0.55;
            b.diveTx = this.px + 10;
            b.diveTy = this.py + 20;
            b.fireCd = arch.fireRate;
          }
        } else if (b.windup < 0.12) {
          const tx = b.diveTx ?? this.px;
          const ty = b.diveTy ?? this.py;
          const ang = Math.atan2(ty - b.y, tx - b.x);
          b.vx = Math.cos(ang) * 280;
          b.vy = Math.sin(ang) * 280;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.y > (b.homeY ?? b.y) + 160 || b.y > this.level.height - 80) {
            b.vy = -120;
            b.windup = 0;
          }
        }
        b.vy *= 0.985;
      } else if (arch.behavior === "shield") {
        b.x += b.vx * dt;
        b.y += Math.sin(b.t * 2.4) * 16 * dt;
        if (b.x < 40 || b.x > this.level.width - 80) b.vx *= -1;
        if (canAct && (b.fireCd ?? 0) <= 0 && (!b.windup || b.windup <= 0)) {
          b.windup = 0.48;
          b.fireCd = arch.fireRate;
        }
        if (b.windup && b.windup > 0 && b.windup < 0.1) {
          b.vx = (b.facing ?? 1) * 210;
          b.vy = Math.sign(dy) * 40;
        }
        b.y += b.vy * dt;
        b.vy *= 0.9;
      } else if (arch.behavior === "lob") {
        b.x += b.vx * dt * 0.7;
        b.y += Math.sin(b.t * 2.1) * 18 * dt;
        if (b.x < 40 || b.x > this.level.width - 80) b.vx *= -1;
        if (canAct && (b.fireCd ?? 0) <= 0 && (!b.windup || b.windup <= 0)) {
          b.windup = 0.5;
          b.diveTx = this.px;
          b.fireCd = arch.fireRate;
        }
        if (b.windup && b.windup > 0 && b.windup < 0.08) {
          const dir = Math.sign((b.diveTx ?? this.px) - b.x) || 1;
          this.fireEnemyShot(b, dir * 150, -220, arch.projectileDamage, "#ff8a4a", 520);
          b.windup = 0;
        }
      } else if (arch.behavior === "tether") {
        this.updateOwlTech(b, dt, canAct);
      } else if (arch.behavior === "mortar") {
        this.updateVultureMortar(b, dt, canAct);
      } else if (arch.behavior === "jetdive") {
        this.updateKestrel(b, dt, canAct);
      } else if (arch.behavior === "weave") {
        b.x += (b.vx || arch.speed * (b.facing ?? 1)) * dt;
        b.y += Math.sin(b.t * 3.6 + (b.flapPhase ?? 0)) * 42 * dt;
        if (b.x < 40 || b.x > this.level.width - 80) b.vx *= -1;
        if (canAct && (b.fireCd ?? 0) <= 0 && (!b.windup || b.windup <= 0)) {
          b.windup = 0.32;
          b.fireCd = arch.fireRate;
        }
        if (b.windup && b.windup > 0 && b.windup < 0.07) {
          this.fireEnemyShot(b, Math.sign(dx || 1) * 210, 20, arch.projectileDamage, "#ff2bd6");
          b.windup = 0;
        }
      } else if (arch.behavior === "mirrordash") {
        this.updateMirrorAssassin(b, dt, canAct, dx, dy);
      } else if (
        arch.behavior === "vform" ||
        arch.behavior === "sine" ||
        arch.behavior === "bouncewave" ||
        arch.behavior === "diagpack"
      ) {
        this.updateFlockLeader(b, dt, canAct, arch.behavior);
      } else {
        // Pigeon patrol / crow burst share the hover, crow fires a heavier volley.
        b.x += (b.vx || arch.speed * (b.facing ?? 1)) * dt;
        const hoverAmp = near ? 36 : 22;
        b.y += Math.sin(b.t * 3.2 + b.x * 0.01) * hoverAmp * dt;
        if (b.x < 40 || b.x > this.level.width - 80) b.vx *= -1;
        if (canAct && arch.behavior === "patrol" && (!b.windup || b.windup <= 0) && Math.random() < 0.01) {
          b.windup = 0.4;
        }
        if (b.windup && b.windup > 0 && b.windup < 0.1 && Math.abs(b.vy) < 24 && arch.behavior === "patrol") {
          b.vy = 150;
          b.vx += Math.sign(dx) * 24;
        }
        b.y += b.vy * dt;
        b.vy *= 0.96;
        if (canAct && (b.fireCd ?? 0) <= 0 && (!b.windup || b.windup <= 0)) {
          b.windup = arch.behavior === "burst" ? 0.42 : 0.28;
          b.fireCd = arch.fireRate;
        }
        if (b.windup && b.windup > 0 && b.windup < 0.07) {
          const shots = arch.behavior === "burst" ? 3 : 1;
          for (let i = 0; i < shots; i++) {
            const spread = (i - (shots - 1) / 2) * 46;
            this.fireEnemyShot(
              b,
              Math.sign(dx || 1) * (arch.behavior === "burst" ? 240 : 190),
              40 + spread * 0.15,
              arch.projectileDamage,
              arch.behavior === "burst" ? "#ffcc66" : "#ff4466",
            );
          }
          b.windup = 0;
        }
      }

      if (this.zapperT > 0 && aabb(this.playerBox(), b)) {
        b.hp -= 18 * dt;
        b.hitFlash = WHITE_FLASH;
        if (b.hp <= 0) {
          this.killBird(b);
          gameAudio.play("sfx_enemy_ko", { volume: 0.5 });
        }
      } else {
        this.resolveBirdContact(b);
      }
    }
    this.tickOwlTethers();
  }

  private flockLeaderOf(b: Bird): Bird | undefined {
    if (!b.flockId) return undefined;
    return this.birds.find((o) => !o.dead && o.flockId === b.flockId && (o.flockIndex ?? 0) === 0);
  }

  private updateFlockFollower(b: Bird, dt: number) {
    const leader = this.flockLeaderOf(b);
    if (!leader) {
      b.x += b.vx * dt;
      return;
    }
    const face = leader.facing ?? (leader.vx >= 0 ? 1 : -1);
    const off = formationOffset(b.kind ?? "flock_sparrow", b.flockIndex ?? 1, b.flockSize ?? 3, leader.t, face);
    const tx = leader.x + off.dx;
    const ty = leader.y + off.dy;
    b.x += (tx - b.x) * Math.min(1, 6.5 * dt);
    b.y += (ty - b.y) * Math.min(1, 6.5 * dt);
    b.vx = leader.vx;
    b.facing = face;
  }

  private updateFlockLeader(b: Bird, dt: number, canAct: boolean, behavior: string) {
    const arch = archetypeOf(b.kind);
    const speed = arch.speed;
    if (behavior === "diagpack") {
      b.x += (b.vx || speed * (b.facing ?? 1)) * dt;
      b.y += Math.sign(b.vx || 1) * 28 * dt + Math.sin(b.t * 4.2) * 18 * dt;
      if (Math.random() < 0.08) {
        this.fx.trail(b.x + b.w * 0.5, b.y + b.h * 0.5, b.vx, b.vy, "#ff2bd6", 0.7);
      }
    } else if (behavior === "bouncewave") {
      b.x += (b.vx || speed * (b.facing ?? 1)) * dt;
      b.y += Math.sin(b.t * 3.4) * 36 * dt;
    } else if (behavior === "sine") {
      b.x += (b.vx || speed * (b.facing ?? 1)) * dt;
      b.y += Math.sin(b.t * 2.8) * 48 * dt;
    } else {
      b.x += (b.vx || speed * (b.facing ?? 1)) * dt;
      b.y += Math.sin(b.t * 2.2) * 22 * dt;
    }
    if (b.x < 30 || b.x > this.level.width - 70) b.vx *= -1;
    if (b.y < 40) b.y = 40;
    if (b.y > this.level.height - 90) b.y = this.level.height - 90;
    if (behavior === "bouncewave" && canAct && (b.fireCd ?? 0) <= 0) {
      b.fireCd = arch.fireRate;
      this.fireEnemyShot(b, (b.facing ?? 1) * 20, 40, arch.projectileDamage, "#ffb347", 380, { size: 10 });
    }
  }

  private perchY(b: Bird): number {
    let best = b.homeY ?? b.y;
    let bestD = 1e9;
    for (const p of this.platforms) {
      if (p.gone || p.kind === "hazard" || p.kind === "checkpoint" || p.kind === "goal") continue;
      const cx = b.x + b.w * 0.5;
      if (cx < p.x - 12 || cx > p.x + p.w + 12) continue;
      const stand = p.y - b.h;
      const d = Math.abs(stand - (b.homeY ?? b.y));
      if (d < bestD && d < 180) {
        bestD = d;
        best = stand;
      }
    }
    return best;
  }

  private updateOwlTech(b: Bird, dt: number, canAct: boolean) {
    const hx = b.homeX ?? b.x;
    const hy = (b.homeY ?? b.y) - 18;
    b.x += (hx - b.x) * Math.min(1, 1.4 * dt) + Math.sin(b.t * 1.6) * 18 * dt;
    b.y += (hy - b.y) * Math.min(1, 1.8 * dt) + Math.sin(b.t * 2.4) * 10 * dt;
    b.vx = Math.sin(b.t * 1.6) * 18;
    if (canAct && (b.fireCd ?? 0) <= 0 && (!b.windup || b.windup <= 0)) {
      b.windup = 0.4;
      b.fireCd = archetypeOf(b.kind).fireRate;
    }
    if (b.windup && b.windup > 0 && b.windup < 0.08) {
      const dir = b.facing ?? 1;
      this.fireEnemyShot(b, dir * 180, 30, archetypeOf(b.kind).projectileDamage, "#5ce1ff");
      b.windup = 0;
    }
  }

  private tickOwlTethers() {
    for (const owl of this.birds) {
      if (owl.dead || owl.kind !== "owl_tech") continue;
      const current = this.birds.find((a) => !a.dead && a.uid === owl.tetherTo);
      if (current && (current.owlShield ?? 0) > 0) {
        const dist = Math.hypot(current.x - owl.x, current.y - owl.y);
        if (dist < 340) continue;
      }
      if (current) {
        current.tetherFrom = 0;
        current.owlShield = 0;
      }
      owl.tetherTo = 0;
      let best: Bird | undefined;
      let bestD = 300;
      for (const ally of this.birds) {
        if (ally.dead || ally.uid === owl.uid || ally.kind === "owl_tech") continue;
        if ((ally.tetherFrom ?? 0) > 0 || (ally.owlShield ?? 0) > 0) continue;
        const d = Math.hypot(ally.x - owl.x, ally.y - owl.y);
        if (d < bestD) {
          bestD = d;
          best = ally;
        }
      }
      if (best) {
        owl.tetherTo = best.uid;
        best.tetherFrom = owl.uid;
        best.owlShield = 2;
      }
    }
  }

  private updateVultureMortar(b: Bird, dt: number, canAct: boolean) {
    const hx = b.homeX ?? b.x;
    const perch = this.perchY(b);
    b.x += (hx - b.x) * Math.min(1, 1.6 * dt);
    b.y += (perch - b.y) * Math.min(1, 3.2 * dt);
    b.vx = 0;
    if (canAct && (b.fireCd ?? 0) <= 0 && (!b.windup || b.windup <= 0)) {
      b.windup = 0.78;
      b.diveTx = this.px + 12;
      b.diveTy = this.py + PLAYER_H;
      b.fireCd = archetypeOf(b.kind).fireRate;
    }
    if (b.windup && b.windup > 0 && b.windup < 0.08) {
      const tx = b.diveTx ?? this.px;
      const ty = b.diveTy ?? this.py;
      const dir = Math.sign(tx - b.x) || 1;
      this.fireEnemyShot(b, dir * 130, -280, archetypeOf(b.kind).projectileDamage, "#ff2bd6", 540, {
        mortar: true,
        landX: tx,
        landY: ty,
        size: 18,
      });
      b.windup = 0;
    }
  }

  private updateKestrel(b: Bird, dt: number, canAct: boolean) {
    if (!b.windup || b.windup <= 0) {
      const hx = b.homeX ?? b.x;
      const hy = Math.max(48, (b.homeY ?? b.y) - 70);
      b.x += (hx - b.x) * Math.min(1, 1.2 * dt) + (b.vx || 40) * dt * 0.35;
      b.y += (hy - b.y) * Math.min(1, 2.2 * dt) + Math.sin(b.t * 2.8) * 12 * dt;
      if (b.x < 40 || b.x > this.level.width - 80) b.vx *= -1;
      if (canAct && (b.fireCd ?? 0) <= 0) {
        b.windup = 0.7;
        b.diveTx = this.px + 10;
        b.diveTy = this.py + 18;
        b.fireCd = archetypeOf(b.kind).fireRate;
      }
    } else if (b.windup < 0.14) {
      const tx = b.diveTx ?? this.px;
      const ty = b.diveTy ?? this.py;
      const ang = Math.atan2(ty - b.y, tx - b.x);
      b.vx = Math.cos(ang) * 360;
      b.vy = Math.sin(ang) * 360;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      this.fx.sparks(b.x + b.w * 0.3, b.y + b.h * 0.6, "#ff6a2a", 2);
      if (b.y > (b.homeY ?? b.y) + 180 || b.y > this.level.height - 70 || b.x < 20 || b.x > this.level.width - 40) {
        b.vy = -140;
        b.windup = 0;
      }
    }
  }

  private updateMirrorAssassin(b: Bird, dt: number, canAct: boolean, dx: number, dy: number) {
    if ((b.recover ?? 0) > 0) {
      b.dashing = false;
      b.x += (b.vx || 0) * dt * 0.25;
      b.y += Math.sin(b.t * 3) * 10 * dt;
      return;
    }
    if (b.dashing) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.ghosts = b.ghosts ?? [];
      if (b.ghosts.length < 3) {
        b.ghosts.push({ x: b.x, y: b.y, facing: b.facing ?? 1, life: 0.22 });
      }
      if ((b.windup ?? 0) <= 0) {
        b.dashing = false;
        b.recover = 0.55;
        b.vx *= 0.2;
        b.vy = 0;
      }
      return;
    }
    b.x += (b.vx || 70 * (b.facing ?? 1)) * dt;
    b.y += Math.sin(b.t * 3.1) * 20 * dt;
    if (b.x < 40 || b.x > this.level.width - 80) b.vx *= -1;
    if (canAct && (b.fireCd ?? 0) <= 0 && (!b.windup || b.windup <= 0)) {
      b.windup = 0.42;
      b.diveTx = this.px + 8;
      b.diveTy = Math.random() < 0.45 ? this.py - 10 : b.y;
      b.fireCd = archetypeOf(b.kind).fireRate;
    }
    if (b.windup && b.windup > 0 && b.windup < 0.08) {
      const tx = b.diveTx ?? this.px;
      const ty = b.diveTy ?? b.y;
      const ang = Math.atan2(ty - b.y, tx - b.x);
      b.vx = Math.cos(ang) * 420;
      b.vy = Math.sin(ang) * 280;
      b.dashing = true;
      b.windup = 0.16;
      b.ghosts = [];
      this.fx.sparks(b.x + b.w * 0.5, b.y + b.h * 0.5, "#ff2bd6", 8);
    }
    void dx;
    void dy;
  }

  private tickSupply(dt: number) {
    if (!this.supplyPads.length) return;
    const ammoLow = this.ammo < this.maxAmmo * 0.25;
    const ammoEmpty = this.ammo <= 0;
    for (const pad of this.supplyPads) {
      if (pad.kind === "health") {
        if (this.health >= this.maxHealth) {
          pad.ready = false;
          continue;
        }
        if (pad.ready) continue;
        if (pad.cooldown > 0) pad.cooldown = Math.max(0, pad.cooldown - dt);
        if (pad.cooldown <= 0) {
          pad.ready = true;
          pad.recharge = 17;
        }
        continue;
      }
      if (pad.ready) continue;
      if (ammoEmpty && pad.cooldown > 5) pad.cooldown = 5;
      const step = ammoLow && pad.cooldown > 5 ? dt * 1.8 : dt;
      pad.cooldown = Math.max(0, pad.cooldown - step);
      if (pad.cooldown <= 0) {
        pad.ready = true;
        pad.recharge = ammoLow ? 5 : 11;
      }
    }
  }

  private updateLasers(dt: number) {
    for (const l of this.lasers) {
      // Homing toward nearest living bird or boss
      if (l.homing && l.fromPlayer) {
        let tx = l.x + l.vx;
        let ty = l.y + l.vy;
        let best = 1e12;
        for (const b of this.birds) {
          if (b.dead) continue;
          const d = (b.x - l.x) ** 2 + (b.y - l.y) ** 2;
          if (d < best) {
            best = d;
            tx = b.x + 24;
            ty = b.y + 18;
          }
        }
        if (this.boss && !this.boss.dead) {
          const d = (this.boss.x - l.x) ** 2 + (this.boss.y - l.y) ** 2;
          if (d < best) {
            tx = this.boss.x + this.boss.w / 2;
            ty = this.boss.y + this.boss.h / 2;
          }
        }
        for (const p of this.platforms) {
          if (p.gone || p.job !== "bridge") continue;
          const h = this.bridgeHinge(p);
          const hx = h.x + h.w * 0.5;
          const hy = h.y + h.h * 0.5;
          const d = (hx - l.x) ** 2 + (hy - l.y) ** 2;
          if (d < best) {
            best = d;
            tx = hx;
            ty = hy;
          }
        }
        const ang = Math.atan2(ty - l.y, tx - l.x);
        const spd = Math.hypot(l.vx, l.vy) || 340;
        l.vx = l.vx * 0.88 + Math.cos(ang) * spd * 0.12;
        l.vy = l.vy * 0.88 + Math.sin(ang) * spd * 0.12;
      }

      if (l.grav) l.vy += l.grav * dt;
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      l.life -= dt;
      if (l.mortar && !l.fromPlayer && l.life > 0) {
        const landed =
          (l.landY != null && l.y + l.h >= l.landY && l.vy > 0) ||
          l.y > this.level.height - 36 ||
          this.platforms.some(
            (p) =>
              !p.gone &&
              (p.kind === "solid" || p.kind === "oneway" || p.kind === "moving") &&
              l.x + l.w > p.x &&
              l.x < p.x + p.w &&
              l.y + l.h >= p.y &&
              l.y < p.y + 18 &&
              l.vy > 0,
          );
        if (landed) {
          const cx = l.x + l.w * 0.5;
          const cy = l.y + l.h * 0.5;
          this.fx.burst(cx, cy, "#ff2bd6", 16);
          this.fx.sparks(cx, cy, "#ffcc33", 10);
          const splash = { x: cx - 28, y: cy - 22, w: 56, h: 44 };
          if (aabb(splash, this.playerBox()) && this.invuln <= 0 && !this.shielding) {
            this.hurt(l.dmg, Math.sign(this.px - cx) * 180);
          }
          l.life = 0;
        }
      }

      this.fx.shotTrail(
        l.x + l.w * 0.5,
        l.y + l.h * 0.5,
        l.vx,
        l.vy,
        l.color,
        !!l.homing || this.overdriveT > 0,
      );
      if (this.overdriveT > 0 && l.fromPlayer) {
        this.fx.trail(l.x + l.w * 0.5, l.y + l.h * 0.5, l.vx, l.vy, "#ff2bd6", 1.35);
      }

      // Ricochet off world bounds / floor-ish
      if (l.bounces != null && l.bounces > 0) {
        if (l.x < 0 || l.x > this.level.width) {
          l.vx *= -1;
          l.bounces -= 1;
          l.x = Math.max(0, Math.min(this.level.width - l.w, l.x));
          this.fx.hit(l.x, l.y, l.color);
          if (l.fromPlayer) gameAudio.play("sfx_wpn_ricochet", { volume: 0.32, rate: 1.12 });
        }
        if (l.y < 0 || l.y > this.level.height - 40) {
          l.vy *= -1;
          l.bounces -= 1;
          l.y = Math.max(0, Math.min(this.level.height - 40, l.y));
          this.fx.hit(l.x, l.y, l.color);
        }
      }

      if (l.fromPlayer) {
        for (const b of this.birds) {
          if (b.dead) continue;
          if (aabb(l, b)) {
            this.applyLaserToBird(l, b);
          }
        }
        this.shootPelicanBombs(l);
        if (this.boss && !this.boss.dead && aabb(l, this.boss)) {
          this.damageBoss(l.dmg, !!l.crit);
          if (!l.nova && !l.pierce) l.life = 0;
        }
        for (const p of this.platforms) {
          if (p.gone) continue;
          if (p.kind === "prismBounce" && aabb(l, p)) {
            this.chargePrism(p);
            if (!l.nova && !l.pierce) l.life = 0;
            continue;
          }
          if (p.kind === "honeyGlaze" && aabb(l, p)) {
            this.caramelizeHoney(p);
            if (!l.nova && !l.pierce) l.life = 0;
            continue;
          }
          if (p.kind === "mirrorSlab" && aabb(l, p)) {
            const n = l.ricochets ?? 0;
            if (n < MIRROR_RICOCHET_CAP) {
              const bounced = reflectShot(l.vx, l.vy, p.reflect ?? 1);
              l.vx = bounced.vx;
              l.vy = bounced.vy;
              l.ricochets = n + 1;
              l.dmg *= MIRROR_DMG_BONUS;
              l.x += Math.sign(l.vx || 1) * 10;
              l.y += Math.sign(l.vy || -1) * 10;
              l.life = Math.max(l.life, 0.45);
              this.fx.hit(l.x, l.y, "#e8ffff");
              this.fx.sparks(p.x + p.w * 0.5, p.y + 4, "#7ef9ff", 10);
              gameAudio.play("sfx_wpn_ricochet", { volume: 0.42, rate: 1.08 });
            }
            continue;
          }
          if (p.kind === "holoBridge") {
            if (
              this.weapon === "pulse" &&
              nearRect(l.x + l.w * 0.5, l.y + l.h * 0.5, p, HOLO_SHOT_RANGE)
            ) {
              this.activateHolo(p);
            }
            continue;
          }
          if (p.kind === "polarityBelt" && aabb(l, p)) {
            this.flipBelt(p);
            if (!l.nova && !l.pierce) l.life = 0;
            continue;
          }
          if (p.kind === "droneBarge") {
            const two = (p.drones ?? 2) === 2;
            const left = droneWorld(p, "L");
            const right = droneWorld(p, "R");
            if (p.tetherL !== false && aabb(l, left)) {
              this.snapTether(p, "L");
              if (!l.nova && !l.pierce) l.life = 0;
              continue;
            }
            if (two && p.tetherR !== false && aabb(l, right)) {
              this.snapTether(p, "R");
              if (!l.nova && !l.pierce) l.life = 0;
              continue;
            }
          }
          const shootable =
            p.job === "bridge" ||
            p.job === "cheer" ||
            p.job === "shoot" ||
            p.job === "perch" ||
            p.job === "crate" ||
            p.kind === "crate";
          if (!shootable) continue;
          const hit = p.job === "bridge" ? this.bridgeHinge(p) : p;
          if (!aabb(l, hit)) continue;
          if (!l.nova && !l.pierce) l.life = 0;
          if (p.job === "shoot") {
            const bridge = this.platforms.find((b) => b.job === "bridge");
            if (bridge) this.breakProp(bridge);
          } else if (p.job === "perch") {
            this.triggerPerch(p);
          } else if (p.job === "crate" || p.kind === "crate") {
            this.breakCrate(p);
          } else {
            this.breakProp(p);
          }
          this.fx.hit(hit.x + hit.w * 0.5, hit.y + hit.h * 0.45, l.color);
        }
      } else if (aabb(l, this.playerBox())) {
        if (this.shielding) {
          if (this.tryPerfectReflect(l)) {
            /* reflected into a player bolt */
          } else {
            l.life = 0;
            this.fx.hit(l.x, l.y, "#00f0ff");
            if (this.shieldHitCd <= 0) {
              gameAudio.play("sfx_shield_hit", { volume: 0.55 });
              this.shieldHitCd = 0.12;
            }
          }
        } else if (this.invuln <= 0) {
          this.hurt(l.dmg, l.vx * 0.3);
          l.life = 0;
        }
      }
    }
    this.lasers = this.lasers.filter((l) => l.life > 0);
  }

  private breakProp(p: Platform) {
    if (p.job === "cheer") {
      p.gone = true;
      this.radio = formatRadio(cageCheer());
      gameAudio.play("sfx_cage_clear", { volume: 0.55, vary: false });
      return;
    }
    if (p.job === "bridge") {
      p.job = "bridge-go";
      p.kind = "conveyor";
      p.vx = 980;
      p.timer = 0;
      gameAudio.play("sfx_crate_break", { volume: 0.58, rate: 0.88 });
    }
  }

  private updateSetpieces(dt: number) {
    const want = this.level?.horde && this.bossGoalOpen ? 1 : 0;
    this.cageSlide += (want - this.cageSlide) * Math.min(1, dt * 2.6);
    const don = this.platforms.find((p) => p.job === "don" || p.id === "don");
    if (don) {
      const near = Math.abs(this.px + 24 - (don.x + don.w * 0.5)) < 820;
      if (near || this.donEnter > 0.01) this.donEnter = Math.min(1, this.donEnter + dt * 0.42);
    } else {
      this.donEnter = 0;
    }
    for (const p of this.platforms) {
      if (p.kind === "spring" && (p.timer ?? 0) > 0) p.timer = Math.max(0, (p.timer ?? 0) - dt);
      if (p.job === "crumble" && p.gone) {
        p.timer = (p.timer ?? 0) + dt;
        if ((p.timer ?? 0) >= 2.5) {
          p.gone = false;
          p.timer = 0;
        }
      }
      if (p.job !== "bridge-go" || p.gone) continue;
      p.timer = (p.timer ?? 0) + dt;
      if ((p.timer ?? 0) > 1.35) p.gone = true;
    }
  }

  private damageBoss(dmg: number, crit = false) {
    if (!this.boss || this.boss.dead) return;
    this.boss.hp -= dmg;
    this.boss.flash = WHITE_FLASH;
    this.shake = Math.max(this.shake, 4);
    this.chromPulse = Math.max(this.chromPulse, 0.12);
    const bx = this.boss.x + this.boss.w * 0.5;
    const by = this.boss.y + this.boss.h * 0.4;
    this.popDamage(bx, by - 10, dmg, crit);
    this.bumpHeat(HEAT_PER_HIT);
    this.fx.bossHit(bx, by, this.boss.phase);
    gameAudio.play("sfx_boss_hit", { volume: 0.58 });
    const pct = this.boss.hp / this.boss.maxHp;
    if (pct <= 0.33) this.boss.phase = 3;
    else if (pct <= 0.66) this.boss.phase = 2;
    if (this.boss.phase !== this.lastBossPhase && this.boss.hp > 0) {
      this.fx.bossPhase(bx, by, this.boss.phase as 2 | 3);
      this.shake = Math.max(this.shake, 10);
      this.addHitstop(HITSTOP_PHASE);
      this.lastBossPhase = this.boss.phase;
      gameAudio.play("sfx_boss_phase", { volume: 0.78, vary: false });
    }
    if (this.boss.hp <= 0) {
      this.boss.hp = 0;
      this.boss.dead = true;
      this.score += 2500;
      this.bossGoalOpen = true;
      for (const pl of this.platforms) {
        if (pl.kind === "goal") pl.active = true;
      }
      this.fx.bossDeath(this.boss.x + this.boss.w * 0.5, this.boss.y + this.boss.h * 0.5);
      if (this.neonAmp > 0) {
        this.neonAmp = 0;
        this.applyPassives();
        this.radio = formatRadio(neonBeat(false));
      }
      gameAudio.play("sfx_boss_defeat", { volume: 0.82, vary: false });
      gameAudio.play("sfx_honey_bun", { volume: 0.5, vary: false });
    }
    this.emitHud();
  }

  private updateBoss(dt: number) {
    const b = this.boss;
    if (!b || b.dead) return;
    b.t += dt;
    if (b.flash > 0) b.flash -= dt;
    b.attackCd -= dt;

    // Hover figure-eight / sweep
    const cx = this.level.width * 0.5;
    const baseY = 100 + (b.phase - 1) * 20;
    if (b.phase === 1) {
      b.x += b.vx * dt;
      if (b.x < 80 || b.x > this.level.width - 180) b.vx *= -1;
      b.y = baseY + Math.sin(b.t * 2) * 30;
    } else if (b.phase === 2) {
      b.x = cx - 50 + Math.sin(b.t * 1.4) * 220;
      b.y = baseY + Math.cos(b.t * 2.2) * 50;
      // summon mafia bird occasionally
      if (!this.level.horde && Math.random() < 0.008 && this.birds.filter((x) => !x.dead).length < 5) {
        this.birds.push({
          x: b.x,
          y: b.y + 40,
          w: Math.round(48 * BIRD_SCALE),
          h: Math.round(36 * BIRD_SCALE),
          vx: (Math.random() > 0.5 ? 1 : -1) * (70 + Math.random() * 40),
          vy: 0,
          hp: 3,
          frame: 0,
          t: 0,
          dead: false,
          kind: (() => {
            const pool = kindsForSlot(opOfLevel(this.level.id).id, (this.level.id - 1) % 10).filter(
              (id) => !isFlockKind(id),
            );
            return pool[Math.floor(Math.random() * pool.length)] ?? "pigeon";
          })(),
          homeX: b.x,
          homeY: b.y + 40,
          fireCd: 1.2,
          guard: 0,
          uid: this.birdUid++,
        });
      }
    } else {
      // Phase 3: dive at player
      const tx = this.px - 20;
      const ty = this.py - 20;
      b.vx += Math.sign(tx - b.x) * 200 * dt;
      b.vy += Math.sign(ty - b.y) * 160 * dt;
      b.vx = Math.max(-220, Math.min(220, b.vx));
      b.vy = Math.max(-180, Math.min(180, b.vy));
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.x = Math.max(40, Math.min(this.level.width - b.w - 40, b.x));
      b.y = Math.max(40, Math.min(this.level.height - 200, b.y));
    }

    // Attacks
    if (b.attackCd <= 0) {
      const rate = b.phase === 1 ? 1.4 : b.phase === 2 ? 1.0 : 0.7;
      b.attackCd = rate;
      gameAudio.play("sfx_boss_telegraph", { volume: 0.5, vary: false });
      const shots = b.phase === 1 ? 3 : b.phase === 2 ? 5 : 7;
      for (let i = 0; i < shots; i++) {
        const ang = Math.atan2(this.py - b.y, this.px - b.x) + (i - (shots - 1) / 2) * 0.18;
        const spd = 160 + b.phase * 40;
        this.lasers.push({
          x: b.x + b.w / 2,
          y: b.y + b.h / 2,
          w: 14,
          h: 14,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 2.5,
          dmg: 12 + b.phase * 2,
          color: b.phase === 3 ? "#ffcc33" : "#ff4466",
          fromPlayer: false,
          ownerId: -1,
        });
      }
      if (b.phase >= 2 && Math.random() < 0.4) {
        // meteor marker
        this.lasers.push({
          x: this.px + (Math.random() - 0.5) * 80,
          y: -20,
          w: 20,
          h: 28,
          vx: (Math.random() - 0.5) * 40,
          vy: 320,
          life: 2,
          dmg: 20,
          color: "#ff8844",
          fromPlayer: false,
        });
      }
      gameAudio.play("sfx_enemy_shot", { volume: 0.46, rate: 0.82 });
    }

    // Contact damage
    if (!this.shielding && this.invuln <= 0 && aabb(this.playerBox(), b)) {
      this.hurt(22, -Math.sign(this.facing || 1) * 240);
    }
  }

  private updateParticles(dt: number) {
    this.fx.update(dt);
  }

  private tickLightning(dt: number) {
    for (const bolt of this.lightningBolts) {
      bolt.warn -= dt;
      if (!bolt.struck && bolt.warn <= 0) {
        bolt.struck = true;
        bolt.warn = 0.18;
        this.shake = Math.max(this.shake, 8);
        this.chromPulse = Math.max(this.chromPulse, 0.35);
        this.fx.sparks(bolt.x, this.camY + 80, "#7ef9ff", 12);
        gameAudio.play("sfx_boss_lightning", { volume: 0.7, vary: false });
      }
    }
    this.lightningBolts = this.lightningBolts.filter((b) => !(b.struck && b.warn <= 0));
    const live = this.lightningBolts.filter((b) => !b.struck).length;
    if (live < 2 && Math.random() < 0.045) {
      const near = this.px + PLAYER_W * 0.5 + (Math.random() - 0.35) * 280;
      this.lightningBolts.push({
        x: Math.max(this.camX + 40, Math.min(this.camX + VIEW_W - 40, near)),
        warn: 0.55,
        struck: false,
      });
      gameAudio.play("sfx_boss_telegraph", { volume: 0.42, vary: false });
    }
  }

  private updateHazards(dt: number) {
    this.hazardTimer -= dt;
    if (this.hazard?.active) {
      this.hazard.t += dt;
      if (this.hazard.kind === "meteor" && Math.random() < 0.08) {
        const x = this.camX + Math.random() * VIEW_W;
        this.lasers.push({
          x,
          y: this.camY - 20,
          w: 16,
          h: 28,
          vx: -40,
          vy: 420,
          life: 2.5,
          dmg: 22,
          color: "#ffcc33",
          fromPlayer: false,
        });
      }
      if (this.hazard.kind === "lightning") {
        this.tickLightning(dt);
      }
      if (this.hazard.t >= this.hazard.duration) {
        this.hazard.active = false;
        this.hazard = null;
        this.lightningBolts = [];
        gameAudio.playStageMusic(this.level);
      }
    } else if (this.hazardTimer <= 0) {
      const kinds: HazardEvent["kind"][] = ["sandstorm", "quake", "meteor", "lightning"];
      const kind = kinds[Math.floor(Math.random() * kinds.length)]!;
      this.hazard = { kind, t: 0, duration: kind === "quake" ? 4 : kind === "lightning" ? 6 : 7, active: true };
      this.hazardTimer = this.level.disasterInterval;
      this.shake = 10;
      this.lightningBolts = [];
      const hx = this.px + PLAYER_W * 0.5;
      const hy = this.py + PLAYER_H * 0.5;
      if (kind === "quake") this.fx.debris(hx, this.py + PLAYER_H, "#c4a882", 14);
      else if (kind === "meteor") this.fx.sparks(hx, hy, "#ff8844", 16);
      else if (kind === "sandstorm") this.fx.smoke(hx, hy, "#d4b48a", 10);
      else this.fx.sparks(hx, hy, "#7ef9ff", 18);
      gameAudio.playMusic(this.level.epic || (this.level.operation ?? 1) === 10 ? "final" : "boss");
      gameAudio.play("sfx_boss_telegraph", { volume: 0.55, vary: false });
    }
  }

  private checkPickups() {
    const box = this.playerBox();
    const mag = this.passives.magnet;
    if (mag > 0) {
      const cx = this.px + PLAYER_W / 2;
      const cy = this.py + PLAYER_H / 2;
      const pull = (x: number, y: number) => {
        const dx = cx - x;
        const dy = cy - y;
        const d = Math.hypot(dx, dy);
        if (d > 1 && d < mag) return { x: x + (dx / d) * 180 * FIXED_DT, y: y + (dy / d) * 180 * FIXED_DT };
        return { x, y };
      };
      for (const c of this.coins) {
        if (c.collected) continue;
        const p = pull(c.x, c.y);
        c.x = p.x;
        c.y = p.y;
      }
      for (const a of this.ammoPickups) {
        if (a.collected) continue;
        const p = pull(a.x, a.y);
        a.x = p.x;
        a.y = p.y;
      }
      for (const s of this.powerSeeds) {
        if (s.collected) continue;
        const p = pull(s.x, s.y);
        s.x = p.x;
        s.y = p.y;
      }
      if (this.chaosGem && !this.chaosGem.collected) {
        const p = pull(this.chaosGem.x, this.chaosGem.y);
        this.chaosGem.x = p.x;
        this.chaosGem.y = p.y;
      }
    }
    for (const c of this.coins) {
      if (c.collected) continue;
      c.bob += FIXED_DT;
      const r = { x: c.x, y: c.y + Math.sin(c.bob * 4) * 5, w: c.w, h: c.h };
      if (aabb(box, r)) {
        c.collected = true;
        this.coinCount += 1;
        this.score += 50;
        gameAudio.play("sfx_coin", { volume: 0.52 });
        this.fx.collect(c.x + 10, c.y + 10, "#ffcc33");
        this.powerPulse = Math.max(this.powerPulse, 0.2);
      }
    }
    for (const a of this.ammoPickups) {
      if (a.collected) continue;
      if (aabb(box, a)) {
        a.collected = true;
        this.ammo = Math.min(this.maxAmmo, this.ammo + a.amount);
        gameAudio.play("sfx_ammo", { volume: 0.55 });
        this.fx.collect(a.x + 10, a.y + 10, "#00f0ff", true);
        this.powerPulse = 0.35;
        this.chromPulse = Math.max(this.chromPulse, 0.18);
      }
    }
    for (const pad of this.supplyPads) {
      if (!pad.ready) continue;
      const crate = { x: pad.x - 4, y: pad.y - 30, w: pad.w + 8, h: 36 };
      if (!aabb(box, crate) && !aabb(box, pad)) continue;
      pad.ready = false;
      if (pad.kind === "ammo") {
        this.ammo = Math.min(this.maxAmmo, this.ammo + pad.amount);
        pad.recharge = this.ammo < this.maxAmmo * 0.25 ? 5 : 11;
        pad.cooldown = pad.recharge;
        this.fx.collect(pad.x + pad.w * 0.5, pad.y - 8, "#00f0ff", true);
        gameAudio.play("sfx_ammo", { volume: 0.58 });
      } else {
        this.health = Math.min(this.maxHealth, this.health + pad.amount);
        pad.recharge = 17;
        pad.cooldown = pad.recharge;
        this.fx.collect(pad.x + pad.w * 0.5, pad.y - 8, "#ff6b81", true);
        gameAudio.play("sfx_health", { volume: 0.6 });
      }
      this.powerPulse = 0.35;
    }
    for (const s of this.powerSeeds) {
      if (s.collected) continue;
      s.bob += FIXED_DT;
      const r = { x: s.x, y: s.y + Math.sin(s.bob * 5) * 6, w: s.w, h: s.h };
      if (aabb(box, r)) {
        s.collected = true;
        this.score += 75;
        this.powerPulse = 0.55;
        this.chromPulse = 0.4;
        this.vignetteBoost = 0.3;
        if (s.kind === "slowmo") {
          this.slowMo = 4.5;
          gameAudio.play("sfx_power_seed", { volume: 0.68, vary: false });
          this.fx.collect(s.x + 12, s.y + 12, "#c77dff", true);
        } else if (s.kind === "health") {
          this.health = this.maxHealth;
          this.fx.collect(s.x + 12, s.y + 12, "#ff4466", true);
          gameAudio.play("sfx_health", { volume: 0.64, vary: false });
        } else if (s.kind === "stamina") {
          this.stamina = this.maxStamina;
          this.fx.collect(s.x + 12, s.y + 12, "#39ff9a", true);
          gameAudio.play("sfx_health", { volume: 0.58, rate: 1.08 });
        } else if (s.kind === "ammo") {
          this.ammo = this.maxAmmo;
          this.fx.collect(s.x + 12, s.y + 12, "#00f0ff", true);
          gameAudio.play("sfx_ammo", { volume: 0.62, vary: false });
        } else if (s.kind === "shield") {
          this.shield = this.maxShield;
          this.health = Math.min(this.maxHealth, this.health + 15);
          this.fx.collect(s.x + 12, s.y + 12, "#7ef9ff", true);
          gameAudio.play("sfx_shield_up", { volume: 0.62, vary: false });
        } else if (s.kind === "homing") {
          this.homingBurst = 8;
          this.weapon = "homing";
          this.fx.collect(s.x + 12, s.y + 12, "#c77dff", true);
          gameAudio.play("sfx_power_seed", { volume: 0.66, vary: false });
        } else if (s.kind === "overload") {
          this.overloadT = 8;
          this.chaosEdge = 6;
          this.fx.collect(s.x + 12, s.y + 12, "#ff9f43", true);
          gameAudio.play("sfx_power_seed", { volume: 0.66, vary: false });
        } else if (s.kind === "rapid") {
          this.rapidT = 8;
          this.fx.collect(s.x + 12, s.y + 12, "#ffcc33", true);
          gameAudio.play("sfx_power_seed", { volume: 0.66, vary: false });
        } else if (s.kind === "zapper") {
          this.zapperT = 8;
          this.shield = this.maxShield;
          this.fx.collect(s.x + 12, s.y + 12, "#39ff9a", true);
          gameAudio.play("sfx_power_seed", { volume: 0.66, vary: false });
        }
        const op = opOfLevel(this.level.id);
        unlockPower(this.save, op.id, s.kind);
        this.radio = formatRadio(collectBeat(s.kind));
      }
    }
    if (this.chaosGem && !this.chaosGem.collected) {
      this.chaosGem.bob += FIXED_DT;
      const g = this.chaosGem;
      const r = { x: g.x, y: g.y + Math.sin(g.bob * 5) * 6, w: g.w, h: g.h };
      if (aabb(box, r)) {
        g.collected = true;
        this.score += 250;
        this.powerPulse = 0.7;
        this.chromPulse = 0.5;
        this.vignetteBoost = 0.35;
        this.chaosEdge = 5;
        if (g.neon) {
          this.neonAmp = opOfLevel(this.level.id).id;
          this.applyPassives();
          this.health = this.maxHealth;
          this.stamina = this.maxStamina;
          this.radio = formatRadio(neonBeat(true));
          this.fx.collect(g.x + 26, g.y + 26, "#ff2bd6", true);
          gameAudio.play("sfx_honey_bun", { volume: 0.7, vary: false });
        } else {
          grantLevelChaos(this.save, this.level.id);
          this.lastChaos = g.id;
          this.applyPassives();
          this.radio = formatRadio(chaosBeat(g.id, !!this.level.epic));
          this.fx.collect(g.x + 18, g.y + 18, CHAOS_META[g.id].color, true);
          gameAudio.play("sfx_hex_seed", { volume: 0.7, vary: false });
        }
      }
    }
    for (const p of this.platforms) {
      if (p.kind === "checkpoint" && !p.active && aabb(box, p)) {
        p.active = true;
        this.checkpointId = p.id ?? "cp";
        this.rememberCheckpoint(p);
        this.score += 100;
        this.health = Math.min(this.maxHealth, this.health + 20);
        gameAudio.play("sfx_checkpoint", { volume: 0.68, vary: false });
        this.fx.collect(p.x + 10, p.y + 30, "#39ff9a", true);
        this.powerPulse = 0.4;
        this.chromPulse = Math.max(this.chromPulse, 0.2);
      }
    }
  }

  private checkGoal() {
    const box = this.playerBox();
    for (const p of this.platforms) {
      if (p.kind === "goal" && this.bossGoalOpen && (p.active !== false) && aabb(box, p)) {
        this.won = true;
        this.pvx = 0;
        this.pvy = 0;
        input.clear();
        this.score += 1000 + this.coinCount * 25 + this.health * 2;
        markCleared(this.save, this.level.id);
        gameAudio.stopJetpack(false);
        gameAudio.playVictory({ repriseTheme: !!this.level.epic });
        this.cbs.onScreen("win");
        this.emitHud();
      }
    }
  }

  private hurt(amount: number, knockX: number) {
    if (this.invuln > 0 || this.dead || this.won) return;
    this.health -= amount * this.passives.dmgTaken;
    this.invuln = 0.9;
    this.hurtFlash = 0.2;
    this.resetHeat();
    this.hurtPoseT = 0.38;
    this.chromPulse = 0.35;
    this.vignetteBoost = 0.45;
    this.pvx = knockX;
    this.pvy = -180;
    this.shake = 5;
    gameAudio.play("sfx_hero_hurt", { volume: 0.62 });
    this.fx.hazard(this.px + PLAYER_W * 0.5, this.py + PLAYER_H * 0.45);
    if (this.health <= 0) {
      this.health = 0;
      this.killPlayer();
    }
    this.emitHud();
  }

  private killPlayer() {
    if (this.dead) return;
    this.dead = true;
    this.lives -= 1;
    this.pvx = 0;
    this.pvy = 0;
    input.clear();
    this.fx.playerDeath(this.px + PLAYER_W * 0.5, this.py + PLAYER_H * 0.45);
    gameAudio.stopJetpack();
    gameAudio.play("sfx_hero_death", { volume: 0.78, vary: false });
    this.cbs.onScreen("dead");
    this.emitHud();
  }

  private drawLaser(ctx: CanvasRenderingContext2D, l: Laser) {
    const cx = l.x + l.w * 0.5;
    const cy = l.y + l.h * 0.5;
    const ang = Math.atan2(l.vy, l.vx);
    const isBeam = l.w >= 50;
    const trailLen = l.homing ? 42 : isBeam ? 78 : l.nova ? 22 : 32;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.globalCompositeOperation = "lighter";
    const grd = ctx.createLinearGradient(-trailLen, 0, l.w * 0.35, 0);
    grd.addColorStop(0, "rgba(0,0,0,0)");
    grd.addColorStop(0.45, l.color);
    grd.addColorStop(0.82, "#ffffff");
    grd.addColorStop(1, l.color);
    ctx.fillStyle = grd;
    const th = Math.max(l.h * 0.55, l.homing ? 7 : 4);
    ctx.beginPath();
    ctx.ellipse(-trailLen * 0.15, 0, trailLen * 0.55 + l.w * 0.35, th, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(5, l.w * 0.28), Math.max(2.5, l.h * 0.28), 0, 0, Math.PI * 2);
    ctx.fill();
    if (l.homing) {
      ctx.globalAlpha = 0.45 + Math.sin(this.time * 18) * 0.15;
      ctx.strokeStyle = l.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 10 + Math.sin(this.time * 14) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private draw() {
    const ctx = this.ctx;
    const w = VIEW_W;
    const h = VIEW_H;
    ctx.setTransform(this.viewScale, 0, 0, this.viewScale, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    const cx = this.camX;
    const cy = this.camY;
    this.drawThemedParallax(ctx, cx, cy);

    const shx = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 2 : 0;
    const shy = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 2 : 0;
    ctx.translate(-cx + shx, -cy + shy);

    this.drawCanyonDecor(ctx);
    const biomeTag =
      (this.level?.operation ?? 0) >= 2 && (this.level?.operation ?? 0) <= 10
        ? String(this.level.operation).padStart(2, "0")
        : "";
    if (!biomeTag || !this.imgs[`biome${biomeTag}Far`]) this.drawBiomeProps(ctx);

    for (const p of this.platforms) {
      if (p.x + p.w < cx - 80 || p.x > cx + VIEW_W + 80) continue;
      this.drawPlatform(ctx, p);
    }
    drawWarpTethers(ctx, this.platforms, this.time);

    // Setpiece ambient FX — altars, skybridge cables, spike-pit warnings, spring auras
    this.drawSetpieceFX(ctx);

    for (const c of this.coins) {
      if (c.collected) continue;
      this.drawCoin(ctx, c);
    }

    for (const a of this.ammoPickups) {
      if (a.collected) continue;
      this.drawAmmoPickup(ctx, a);
    }

    for (const pad of this.supplyPads) {
      this.drawSupplyPad(ctx, pad);
    }

    for (const s of this.powerSeeds) {
      if (s.collected) continue;
      this.drawPowerSeed(ctx, s);
    }
    if (this.chaosGem && !this.chaosGem.collected) {
      this.drawChaosGem(ctx, this.chaosGem);
    }

    // Neon Chaos world-edge palette cycle (full strip, not player-only)
    this.drawNeonChaosEdges(ctx);

    for (const l of this.lasers) {
      if (!l.mortar || l.landX == null || l.landY == null) continue;
      ctx.save();
      ctx.strokeStyle = "rgba(255, 43, 214, 0.7)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.ellipse(l.landX, l.landY, 24, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const b of this.birds) {
      if (b.dead) continue;
      this.drawBirdOutlined(ctx, b);
    }

    if (this.boss && !this.boss.dead) {
      this.drawBoss(ctx, this.boss);
    } else if (this.boss?.dead) {
      // residual particles already; show defeated glow
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = "#ff2bd6";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText(`${(this.level.bossName ?? "BOSS").toUpperCase()} DEFEATED`, this.level.width * 0.5 - 120, 80);
      ctx.restore();
    }

    for (const l of this.lasers) {
      this.drawLaser(ctx, l);
    }

    this.drawHeroCinematic(ctx);
    if (this.shielding) {
      this.drawShieldAura(ctx, this.px + PLAYER_W * 0.5, this.py + PLAYER_H * 0.45);
    }
    // Goblin multi-jump rings
    for (const r of this.jumpRings) {
      const t = 1 - r.life / r.max;
      const rad = 8 + t * 36;
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.life / r.max);
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 3;
      ctx.shadowColor = "#00f0ff";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#ff2bd6";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#ff2bd6";
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    this.drawGrokJumpEmbers(ctx);

    this.fx.draw(ctx);
    this.drawCombatJuice(ctx);
    ctx.globalAlpha = 1;

    ctx.restore();

    // ── Screen-space juice (Phase 3) ─────────────────────────────
    this.drawScreenJuice(ctx, w, h);

    if (this.hazard?.active) {
      ctx.save();
      if (this.hazard.kind === "sandstorm") {
        ctx.fillStyle = "rgba(255,180,80,0.12)";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(255,200,100,0.25)";
        for (let i = 0; i < 40; i++) {
          const x = ((i * 70 + this.time * 300) % (w + 40)) - 20;
          const y = (i * 37 + this.time * 40) % h;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 30, y + 4);
          ctx.stroke();
        }
      } else if (this.hazard.kind === "lightning") {
        ctx.fillStyle = "rgba(180,230,255,0.06)";
        ctx.fillRect(0, 0, w, h);
        for (const bolt of this.lightningBolts) {
          const sx = bolt.x - this.camX;
          if (bolt.struck) {
            ctx.strokeStyle = "#e8ffff";
            ctx.shadowColor = "#7ef9ff";
            ctx.shadowBlur = 22;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(sx, 0);
            ctx.lineTo(sx + 8, h * 0.35);
            ctx.lineTo(sx - 10, h * 0.62);
            ctx.lineTo(sx + 4, h);
            ctx.stroke();
            ctx.fillStyle = "rgba(200,255,255,0.12)";
            ctx.fillRect(sx - 18, 0, 36, h);
          } else {
            ctx.fillStyle = `rgba(126,249,255,${0.08 + (0.55 - bolt.warn) * 0.2})`;
            ctx.fillRect(sx - 16, 0, 32, h);
            ctx.strokeStyle = "rgba(126,249,255,0.55)";
            ctx.setLineDash([6, 8]);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(sx, 8);
            ctx.lineTo(sx, h - 8);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }
      } else if (this.hazard.kind === "quake") {
        ctx.fillStyle = "rgba(255,60,80,0.08)";
        ctx.fillRect(0, 0, w, h);
      } else if (this.hazard.kind === "meteor") {
        ctx.fillStyle = "rgba(255,100,40,0.1)";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.fillStyle = "rgba(10,6,20,0.7)";
      ctx.fillRect(w / 2 - 140, 56, 280, 32);
      ctx.strokeStyle = "#ff2bd6";
      ctx.strokeRect(w / 2 - 140, 56, 280, 32);
      ctx.fillStyle = "#ffcc33";
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`⚠ ${this.hazard.kind.toUpperCase()} ⚠`, w / 2, 77);
      ctx.restore();
    }

    if (!this.ready) {
      ctx.fillStyle = "#0a0614";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#00f0ff";
      ctx.font = "20px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Loading canyon…", w / 2, h / 2);
    }

    // Build stamp — DEV ONLY (`?debug=1` or localStorage.bmmDebug === "1")
    if (isBmmDebug()) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = "#7ef9ff";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("ART v10 · tlc", 8, h - 8);
      ctx.restore();
    }
  }

  /**
   * Makes chunk setpieces read at a glance on mobile:
   * - Shrine / power-seed: glowing altar base + rune pillars
   * - Skybridge (high oneways): suspension cables + tower stubs
   * - Spike pits: ground danger stripes + haze
   * - Spring runs: residual bounce rings on floor
   */
  private drawBiomeProps(ctx: CanvasRenderingContext2D) {
    const op = this.level?.operation ?? 1;
    if (op !== 2 && op !== 3) return;
    const pal = this.themePalette();
    const w = this.level.width;
    ctx.save();
    if (op === 2) {
      for (let i = 0; i < 8; i++) {
        const x = 180 + i * (w / 8);
        const mastH = 220 + (i % 3) * 50;
        const base = this.level.height - 80;
        ctx.strokeStyle = pal.neon + "88";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, base);
        ctx.lineTo(x, base - mastH);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - 28, base - mastH + 24);
        ctx.lineTo(x + 28, base - mastH + 24);
        ctx.stroke();
        ctx.fillStyle = "#d8e8f0";
        ctx.beginPath();
        ctx.ellipse(x + 18, base - mastH + 8, 16, 8, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pal.neon + "44";
        ctx.beginPath();
        ctx.moveTo(x, base - mastH + 40);
        ctx.quadraticCurveTo(x + 40, base - mastH + 90, x + 80, base - mastH + 50);
        ctx.stroke();
      }
    } else {
      for (let i = 0; i < 7; i++) {
        const x = 140 + i * (w / 7);
        const y = this.level.height * 0.42 + (i % 2) * 40;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((i % 2 ? 1 : -1) * 0.18);
        ctx.fillStyle = "rgba(180,250,255,0.16)";
        ctx.strokeStyle = pal.neon;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -36);
        ctx.lineTo(28, 0);
        ctx.lineTo(0, 36);
        ctx.lineTo(-28, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = "rgba(255,240,180,0.18)";
        ctx.fillRect(x + 40, y + 20, 10, 90);
      }
    }
    ctx.restore();
  }

  private drawSetpieceFX(ctx: CanvasRenderingContext2D) {
    const pal = this.themePalette();
    const t = this.time;
    const plats = this.platforms;

    // ── Shrine / power-seed altars ──────────────────────────────────
    for (const s of this.powerSeeds) {
      if (s.collected) continue;
      const cx = s.x + s.w / 2;
      const baseY = s.y + s.h + 22;
      // Stone pedestal
      ctx.fillStyle = "#1a1018";
      ctx.fillRect(cx - 40, baseY - 10, 80, 22);
      ctx.fillStyle = pal.decor;
      ctx.fillRect(cx - 34, baseY - 16, 68, 12);
      // Neon ring on pedestal
      ctx.save();
      ctx.shadowColor = pal.neon;
      ctx.shadowBlur = 18 + Math.sin(t * 3) * 8;
      ctx.strokeStyle = pal.neon;
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 12, 30, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // Side rune pillars
      for (const side of [-1, 1]) {
        const px = cx + side * 48;
        const ph = 44 + Math.sin(t * 2 + side) * 5;
        ctx.fillStyle = "#120810";
        ctx.fillRect(px - 6, baseY - ph, 12, ph);
        ctx.fillStyle = pal.neon;
        ctx.globalAlpha = 0.5 + Math.sin(t * 4 + side * 2) * 0.2;
        ctx.fillRect(px - 2.5, baseY - ph + 4, 5, ph - 10);
        ctx.globalAlpha = 1;
        ctx.save();
        ctx.translate(px, baseY - ph - 12 + Math.sin(t * 3.5 + side) * 3);
        ctx.rotate(Math.PI / 4 + t * 0.4 * side);
        ctx.fillStyle = pal.neon + "cc";
        ctx.fillRect(-6, -6, 12, 12);
        ctx.restore();
      }
      // Soft vertical god-ray from seed
      const ray = ctx.createLinearGradient(cx, s.y - 50, cx, s.y + 100);
      ray.addColorStop(0, pal.neon + "00");
      ray.addColorStop(0.4, pal.neon + "33");
      ray.addColorStop(1, pal.neon + "00");
      ctx.fillStyle = ray;
      ctx.fillRect(cx - 22, s.y - 60, 44, 180);
    }

    // ── Skybridge cables (high oneway clusters) ─────────────────────
    const oneways = plats.filter((p) => p.kind === "oneway" && p.y < this.level.height * 0.55);
    if (oneways.length >= 2) {
      // Sort by x and draw cables between neighbors
      const sorted = [...oneways].sort((a, b) => a.x - b.x);
      ctx.save();
      ctx.strokeStyle = pal.neon + "55";
      ctx.lineWidth = 2.5;
      ctx.shadowColor = pal.neon;
      ctx.shadowBlur = 6;
      for (let i = 0; i < sorted.length - 1; i++) {
        const a = sorted[i]!;
        const b = sorted[i + 1]!;
        if (b.x - a.x > 280) continue;
        const ay = a.y + 4;
        const by = b.y + 4;
        ctx.beginPath();
        ctx.moveTo(a.x + a.w * 0.5, ay);
        const midX = (a.x + a.w * 0.5 + b.x + b.w * 0.5) / 2;
        const sag = 18 + Math.sin(t * 1.5 + i) * 4;
        ctx.quadraticCurveTo(midX, Math.max(ay, by) + sag, b.x + b.w * 0.5, by);
        ctx.stroke();
      }
      ctx.restore();
    }

    // ── Spike pit danger stripes + haze ─────────────────────────────
    const hazards = plats.filter((p) => p.kind === "hazard");
    for (const h of hazards) {
      // Ground warning band under / around spikes
      ctx.save();
      ctx.globalAlpha = 0.35 + Math.sin(t * 5 + h.x * 0.02) * 0.1;
      ctx.fillStyle = "#ff2244";
      // Diagonal stripes
      ctx.beginPath();
      ctx.rect(h.x - 8, h.y + h.h - 2, h.w + 16, 14);
      ctx.clip();
      for (let s = -20; s < h.w + 40; s += 14) {
        ctx.beginPath();
        ctx.moveTo(h.x + s, h.y + h.h - 2);
        ctx.lineTo(h.x + s + 8, h.y + h.h - 2);
        ctx.lineTo(h.x + s + 2, h.y + h.h + 12);
        ctx.lineTo(h.x + s - 6, h.y + h.h + 12);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      // Soft red haze above pit
      const haze = ctx.createRadialGradient(
        h.x + h.w / 2, h.y + h.h, 4,
        h.x + h.w / 2, h.y + h.h, h.w * 0.7,
      );
      haze.addColorStop(0, "rgba(255,40,60,0.22)");
      haze.addColorStop(1, "rgba(255,40,60,0)");
      ctx.fillStyle = haze;
      ctx.fillRect(h.x - 20, h.y - 30, h.w + 40, h.h + 50);
    }

    // ── Spring run residual rings ───────────────────────────────────
    const springs = plats.filter((p) => p.kind === "spring");
    for (const sp of springs) {
      const pulse = 0.5 + Math.sin(t * 4 + sp.x * 0.05) * 0.35;
      ctx.save();
      ctx.globalAlpha = 0.25 * pulse;
      ctx.strokeStyle = "#ff2bd6";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#ff2bd6";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.ellipse(
        sp.x + sp.w / 2,
        sp.y + sp.h + 6,
        22 + pulse * 6,
        7,
        0, 0, Math.PI * 2,
      );
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(
        sp.x + sp.w / 2,
        sp.y + sp.h + 6,
        14 + pulse * 4,
        4,
        0, 0, Math.PI * 2,
      );
      ctx.stroke();
      ctx.restore();
    }
  }

  /** Plump sunflower-seed hull: pointed tip, rounded base. Height matches the tuned coin. */
  private traceSunflowerSeed(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.moveTo(0, -11.1);
    ctx.bezierCurveTo(3.1, -8.4, 6.5, -3.6, 6.7, 1.4);
    ctx.bezierCurveTo(6.8, 6.2, 4.1, 10.6, 0, 11.1);
    ctx.bezierCurveTo(-4.1, 10.6, -6.8, 6.2, -6.7, 1.4);
    ctx.bezierCurveTo(-6.5, -3.6, -3.1, -8.4, 0, -11.1);
    ctx.closePath();
  }

  private drawCoin(ctx: CanvasRenderingContext2D, c: Coin) {
    const bob = Math.sin(c.bob * 4 + this.time * 2.4) * 4.5;
    const cx = c.x + c.w / 2;
    const cy = c.y + c.h / 2 + bob;
    const spin = Math.abs(Math.sin(c.bob * 5 + this.time * 4));
    const scaleX = 0.36 + spin * 0.64;
    const tilt = ((12 + Math.sin(c.bob * 2.1 + this.time * 1.6) * 2) * Math.PI) / 180;
    ctx.save();
    const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 17);
    halo.addColorStop(0, "rgba(255, 214, 90, 0.34)");
    halo.addColorStop(0.58, "rgba(255, 176, 48, 0.12)");
    halo.addColorStop(1, "rgba(255, 176, 48, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.scale(scaleX, 1);
    const hull = ctx.createLinearGradient(-5.5, -8, 6, 10);
    hull.addColorStop(0, "#ffe875");
    hull.addColorStop(0.42, "#ffbe2e");
    hull.addColorStop(1, "#d9820b");
    this.traceSunflowerSeed(ctx);
    ctx.fillStyle = hull;
    ctx.fill();
    ctx.save();
    this.traceSunflowerSeed(ctx);
    ctx.clip();
    ctx.strokeStyle = "rgba(138, 72, 8, 0.78)";
    ctx.lineWidth = 1.05;
    ctx.lineCap = "round";
    for (const x of [-2.5, 0.15, 2.7]) {
      ctx.beginPath();
      ctx.moveTo(x * 0.18, -9.4);
      ctx.quadraticCurveTo(x * 1.05, -1.2, x * 0.72, 9.2);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255, 248, 214, 0.88)";
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-2.3, -7.6);
    ctx.quadraticCurveTo(-4.3, -1.4, -3.1, 6.4);
    ctx.stroke();
    ctx.restore();
    this.traceSunflowerSeed(ctx);
    ctx.lineWidth = 1.55;
    ctx.strokeStyle = "#1e0a28";
    ctx.stroke();
    ctx.restore();
    const twinkle = Math.sin(this.time * 2.7 + c.bob * 1.8);
    if (twinkle > 0.93) {
      ctx.save();
      ctx.globalAlpha = (twinkle - 0.93) / 0.07;
      ctx.translate(cx + 3.2 * scaleX, cy - 5.2);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "#fff8dc";
      ctx.fillRect(-0.6, -2.6, 1.2, 5.2);
      ctx.fillRect(-2.6, -0.6, 5.2, 1.2);
      ctx.restore();
    }
  }

  private drawSupplyPad(ctx: CanvasRenderingContext2D, pad: SupplyPad) {
    const cx = pad.x + pad.w * 0.5;
    const ammo = pad.kind === "ammo";
    const col = ammo ? "#00f0ff" : "#ff6b81";
    // Draw a taller readable crate so the pad reads on a portrait phone.
    ctx.save();
    // Glowing supply pad
    ctx.fillStyle = "#140818";
    ctx.beginPath();
    ctx.roundRect(pad.x, pad.y, pad.w, pad.h, 6);
    ctx.fill();
    ctx.strokeStyle = "#1e0a28";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.shadowColor = col;
    ctx.shadowBlur = pad.ready ? 14 : 6;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(pad.x + 6, pad.y + 4, pad.w - 12, 4);
    ctx.globalAlpha = 1;

    if (pad.ready) {
      const bob = Math.sin(this.time * 4 + pad.x) * 3;
      const iy = pad.y - 34 + bob;
      ctx.fillStyle = ammo ? "#083040" : "#3a1020";
      ctx.strokeStyle = "#1e0a28";
      ctx.lineWidth = 3;
      ctx.shadowColor = col;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.roundRect(pad.x + 2, iy, pad.w - 4, 32, 6);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = col;
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(ammo ? "AMMO" : "MED", cx, iy + 21);
    } else if (pad.kind === "health" && this.health >= this.maxHealth) {
      ctx.fillStyle = "#c9b8d4";
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("FULL", cx, pad.y - 8);
    } else {
      // Cooldown ring / recharge bar
      const pct = pad.recharge > 0 ? 1 - pad.cooldown / pad.recharge : 1;
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, pad.y - 16, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.beginPath();
      ctx.arc(cx, pad.y - 16, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, pct));
      ctx.stroke();
      ctx.fillStyle = "#1a1020";
      ctx.fillRect(pad.x, pad.y - 6, pad.w, 4);
      ctx.fillStyle = col;
      ctx.fillRect(pad.x, pad.y - 6, pad.w * Math.max(0, pct), 4);
    }
    ctx.restore();
  }

  private drawAmmoPickup(ctx: CanvasRenderingContext2D, a: AmmoPickup) {
    const bob = Math.sin(this.time * 3 + a.x * 0.05) * 4;
    const cx = a.x + a.w / 2;
    const cy = a.y + a.h / 2 + bob;
    const pulse = 0.7 + Math.sin(this.time * 5) * 0.3;
    ctx.save();
    ctx.shadowColor = "#00f0ff";
    ctx.shadowBlur = 12 * pulse;
    ctx.strokeStyle = `rgba(0,240,255,${0.35 * pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 16 + pulse * 3, 0, Math.PI * 2);
    ctx.stroke();
    this.drawSpriteSheet(ctx, this.imgs.props, 3, a.x, a.y + bob, a.w, a.h, false);
    ctx.restore();
    this.drawHexTag(ctx, cx, cy + 22, "AMMO", "#00f0ff");
  }

  private drawPowerSeed(ctx: CanvasRenderingContext2D, s: PowerSeed) {
    const by = s.y + Math.sin(s.bob * 5 + this.time * 3) * 8;
    const cx = s.x + s.w / 2;
    const cy = by + s.h / 2;
    const meta = POWER_META[s.kind] ?? POWER_META.slowmo;
    const col = meta.color;
    const spin = this.time * 2.2 + s.bob;
    ctx.save();
    // High-contrast disc so the seed never melts into canyon neon
    const disc = ctx.createRadialGradient(cx, cy, 4, cx, cy, 38);
    disc.addColorStop(0, "#0a0614ee");
    disc.addColorStop(0.55, "#0a0614cc");
    disc.addColorStop(1, "#0a061400");
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fill();
    // Outer glow halo
    ctx.shadowColor = col;
    ctx.shadowBlur = 28;
    ctx.fillStyle = col + "55";
    ctx.beginPath();
    ctx.arc(cx, cy, 26 + Math.sin(this.time * 3.2 + s.bob) * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    // Orbiting motes
    for (let i = 0; i < 4; i++) {
      const ang = spin + (i * Math.PI * 2) / 4;
      const ox = Math.cos(ang) * 30;
      const oy = Math.sin(ang) * 16;
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Pulse rings
    const ring = 26 + Math.sin(this.time * 4 + s.bob) * 6;
    ctx.strokeStyle = "#ffffff";
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, ring + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 3.5;
    ctx.shadowColor = col;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(cx, cy, ring, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // Rotating diamond core
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(spin * 0.5) * 0.35);
    ctx.shadowColor = col;
    ctx.shadowBlur = 24;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(20, 0);
    ctx.lineTo(0, 24);
    ctx.lineTo(-20, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.fillStyle = "#ffffffee";
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(8, 0);
    ctx.lineTo(0, 10);
    ctx.lineTo(-8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Label on a dark chip
    ctx.save();
    const label = meta.short;
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tw = Math.max(36, ctx.measureText(label).width + 14);
    const ly = cy + 36;
    ctx.fillStyle = "#0a0614ee";
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, ly - 9, tw, 18, 6);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.shadowColor = col;
    ctx.shadowBlur = 8;
    ctx.fillText(label, cx, ly);
    ctx.restore();
  }

  private drawChaosGem(
    ctx: CanvasRenderingContext2D,
    g: { x: number; y: number; w: number; h: number; bob: number; id: ChaosId; neon?: boolean },
  ) {
    if (g.neon) {
      this.drawNeonCrystal(ctx, g);
      return;
    }
    const meta = CHAOS_META[g.id];
    const col = meta.color;
    const glow = meta.glow;
    const by = g.y + Math.sin(g.bob * 5 + this.time * 3) * 6;
    const cx = g.x + g.w / 2;
    const cy = by + g.h / 2;
    const pulse = 0.7 + Math.sin(this.time * 4) * 0.3;
    const hexR = 14.5;
    ctx.save();
    const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 24);
    halo.addColorStop(0, col + "66");
    halo.addColorStop(0.55, glow + "28");
    halo.addColorStop(1, glow + "00");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.beginPath();
    ctx.ellipse(cx, g.y + g.h + 8, 12, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 10 + pulse * 6;
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(this.time * 1.4) * 0.08);
    this.traceHex(ctx, hexR);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = "#1e0a28";
    ctx.lineWidth = 2;
    ctx.stroke();
    this.traceHex(ctx, hexR);
    ctx.strokeStyle = glow;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    this.traceHex(ctx, 6);
    ctx.fillStyle = "#ffffffd0";
    ctx.fill();
    ctx.restore();
    this.drawHexTag(ctx, cx, cy + 24, HEX_CARD[g.id].tag, col);
  }

  private traceHex(ctx: CanvasRenderingContext2D, r: number) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 3;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  private drawNeonCrystal(
    ctx: CanvasRenderingContext2D,
    g: { x: number; y: number; w: number; h: number; bob: number },
  ) {
    const by = g.y + Math.sin(g.bob * 4 + this.time * 3) * 5;
    const cx = g.x + g.w / 2;
    const cy = by + g.h / 2;
    const facets = ["#00f0ff", "#ffe14a", "#ff2bd6", "#7a5cff", "#39ff9a"];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.time * 0.6);
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = 12;
    facets.forEach((col, i) => {
      ctx.save();
      ctx.rotate((i * Math.PI) / 5);
      ctx.globalAlpha = 0.85;
      this.traceHex(ctx, 15 - i * 1.3);
      ctx.fillStyle = col + "55";
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    });
    this.traceHex(ctx, 5.5);
    ctx.fillStyle = "#ffffffee";
    ctx.fill();
    ctx.restore();
    this.drawHexTag(ctx, cx, cy + 24, "NEON", "#ff2bd6");
  }

  private drawHexTag(ctx: CanvasRenderingContext2D, cx: number, y: number, label: string, color: string) {
    ctx.save();
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tw = Math.max(36, ctx.measureText(label).width + 12);
    ctx.fillStyle = "#0a0614ee";
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, y - 9, tw, 18, 6);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.fillText(label, cx, y);
    ctx.restore();
  }

  private tickBossSeeds(dt: number) {
    if (!this.boss || this.boss.dead || !this.level.boss) return;
    const op = opOfLevel(this.level.id);
    const unlocked = this.save.inventory[op.id] ?? [];
    if (unlocked.length === 0) return;
    this.bossSeedCd -= dt;
    const live = this.powerSeeds.filter((s) => !s.collected).length;
    if (this.bossSeedCd > 0 || live >= 2) return;
    let kind: PowerKind = unlocked[Math.floor(Math.random() * unlocked.length)]!;
    const hpPct = this.health / this.maxHealth;
    if (hpPct < 0.4 && unlocked.includes("health")) kind = "health";
    else if (this.ammo < 8 && unlocked.includes("ammo")) kind = "ammo";
    else if (this.shield < this.maxShield * 0.3 && unlocked.includes("shield")) kind = "shield";
    this.powerSeeds.push({
      x: this.level.width * 0.25 + Math.random() * this.level.width * 0.5,
      y: 180 + Math.random() * 80,
      w: SEED_SIZE,
      h: SEED_SIZE,
      collected: false,
      bob: Math.random(),
      kind,
    });
    this.bossSeedCd = Math.max(4.2, 9 - unlocked.length * 0.45);
  }

  /** Full palette cycle along world bounds — Neon Chaos juice */
  private drawNeonChaosEdges(ctx: CanvasRenderingContext2D) {
    const L = this.level;
    if (!L) return;
    const active = this.chaosEdge > 0;
    const speed = active ? 8 : 2.2;
    const thick = active ? 10 : 5;
    const alpha = active ? 0.85 : 0.4;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineWidth = thick;
    ctx.shadowBlur = active ? 18 : 8;
    const segs = 24;
    // Top edge omitted — it read as a neon zipper across the sky.
    // Bottom edge
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      const x0 = t * L.width;
      const x1 = ((i + 1) / segs) * L.width;
      const col = NEON_CHAOS[Math.floor((this.time * speed + i + 4) % NEON_CHAOS.length)]!;
      ctx.strokeStyle = col;
      ctx.shadowColor = col;
      ctx.beginPath();
      ctx.moveTo(x0, L.height - 4);
      ctx.lineTo(x1, L.height - 4);
      ctx.stroke();
    }
    // Left / right vertical strips
    const vSegs = 16;
    for (let i = 0; i < vSegs; i++) {
      const t = i / vSegs;
      const y0 = t * L.height;
      const y1 = ((i + 1) / vSegs) * L.height;
      const colL = NEON_CHAOS[Math.floor((this.time * speed + i + 2) % NEON_CHAOS.length)]!;
      const colR = NEON_CHAOS[Math.floor((this.time * speed + i + 6) % NEON_CHAOS.length)]!;
      ctx.strokeStyle = colL;
      ctx.shadowColor = colL;
      ctx.beginPath();
      ctx.moveTo(4, y0);
      ctx.lineTo(4, y1);
      ctx.stroke();
      ctx.strokeStyle = colR;
      ctx.shadowColor = colR;
      ctx.beginPath();
      ctx.moveTo(L.width - 4, y0);
      ctx.lineTo(L.width - 4, y1);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Vignette + chromatic pulse + slow-mo desaturate overlay */
  private drawScreenJuice(ctx: CanvasRenderingContext2D, w: number, h: number) {
    // Vignette (always mild; boosts on damage)
    const vig = 0.28 + this.vignetteBoost * 0.55 + (this.slowMo > 0 ? 0.12 : 0);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.48, h * 0.2, w * 0.5, h * 0.5, h * 0.78);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.65, "rgba(0,0,0,0)");
    g.addColorStop(1, `rgba(8,4,18,${Math.min(0.85, vig)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Chromatic pulse — RGB fringe on damage / power-ups
    const pulse = Math.max(this.chromPulse, this.powerPulse * 0.7);
    if (pulse > 0.02) {
      const shift = 3 + pulse * 10;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = Math.min(0.45, pulse * 1.2);
      // Red channel offset left
      ctx.fillStyle = "rgba(255,40,80,0.35)";
      ctx.fillRect(-shift, 0, w, h);
      // Cyan channel offset right
      ctx.fillStyle = "rgba(0,240,255,0.3)";
      ctx.fillRect(shift, 0, w, h);
      // Magenta vertical fringe
      ctx.fillStyle = "rgba(255,43,214,0.18)";
      ctx.fillRect(0, -shift * 0.4, w, h);
      ctx.restore();
    }

    // SLOW-MO: desaturate + cool grade + banner
    if (this.slowMo > 0) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = "#1a1030";
      ctx.globalCompositeOperation = "saturation";
      // fallback if saturation not honored: grey overlay
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = "#6080c0";
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "rgba(10,6,20,0.65)";
      ctx.fillRect(w / 2 - 90, 18, 180, 28);
      ctx.strokeStyle = "#c77dff";
      ctx.lineWidth = 2;
      ctx.strokeRect(w / 2 - 90, 18, 180, 28);
      ctx.fillStyle = "#e8d0ff";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`⏱ SLOW-MO  ${this.slowMo.toFixed(1)}s`, w / 2, 37);
      ctx.restore();
    }

    // Canvas CSS filter for true desaturate when slow-mo is active.
    // Skip the write when unchanged — a style mutation every frame forces layout.
    const filter =
      this.slowMo > 0
        ? "saturate(0.4) brightness(0.92) contrast(1.05)"
        : this.chromPulse > 0.15
          ? "contrast(1.08) saturate(1.15)"
          : "contrast(1.06) saturate(1.08)";
    if (this.appliedFilter !== filter && this.canvas?.style) {
      this.appliedFilter = filter;
      this.canvas.style.filter = filter;
    }

    this.drawCinematicGrade(ctx, w, h);
  }

  /** Phase 4 screen finish: grade, scanlines, grain, speed lines, letterbox. */
  private drawCinematicGrade(ctx: CanvasRenderingContext2D, w: number, h: number) {
    ctx.save();
    // Split-tone grade — teal shadows / magenta highlights
    ctx.globalCompositeOperation = "overlay";
    ctx.globalAlpha = 0.16;
    const grade = ctx.createLinearGradient(0, 0, 0, h);
    grade.addColorStop(0, "#3a1060");
    grade.addColorStop(0.45, "#0a1828");
    grade.addColorStop(1, "#3a1208");
    ctx.fillStyle = grade;
    ctx.fillRect(0, 0, w, h);
    // Hard 35% / 72% screen bands print a seam across painted canyon plates.
    if (!this.biomePlateActive()) {
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = 0.07;
      ctx.fillStyle = "#00f0ff";
      ctx.fillRect(0, 0, w, h * 0.35);
      ctx.fillStyle = "#ff2bd6";
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
    }
    ctx.restore();

    // Fine scanlines. Step with the raster scale so a tall phone view
    // does not issue hundreds of full-width fills per frame.
    ctx.save();
    ctx.globalAlpha = 0.055;
    ctx.fillStyle = "#000";
    const scan = Math.max(3, Math.round(4 / Math.max(0.35, this.viewScale)));
    for (let y = 0; y < h; y += scan) ctx.fillRect(0, y, w, 1);
    ctx.restore();

    // Film grain (stable-ish per frame)
    ctx.save();
    ctx.globalAlpha = 0.035;
    const seed = Math.floor(this.time * 24);
    for (let i = 0; i < 70; i++) {
      const gx = ((i * 97 + seed * 13) % w);
      const gy = ((i * 53 + seed * 29) % h);
      ctx.fillStyle = i % 2 === 0 ? "#fff" : "#000";
      ctx.fillRect(gx, gy, 2, 2);
    }
    ctx.restore();

    // Speed lines when diving / jetpacking
    const speed = Math.hypot(this.pvx, this.pvy);
    const rush = this.jetpacking ? 0.45 : this.pvy > 380 ? Math.min(0.7, (this.pvy - 280) / 600) : speed > 240 ? 0.18 : 0;
    if (rush > 0.04) {
      ctx.save();
      ctx.globalAlpha = rush * 0.55;
      ctx.strokeStyle = this.character === "grok" ? "rgba(0,240,255,0.55)" : "rgba(57,255,154,0.5)";
      ctx.lineWidth = 1.4;
      const cx = w * 0.42;
      const cy = h * 0.52;
      for (let i = 0; i < 14; i++) {
        const a = -0.35 + i * 0.055 + Math.sin(this.time * 9 + i) * 0.02;
        const len = 80 + rush * 160 + (i % 3) * 20;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 40);
        ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * (len * 0.45));
        ctx.stroke();
      }
      ctx.restore();
    }

    // Cinematic letterbox — stronger in slow-mo / boss. Painted plates stay edge-to-edge.
    const box = this.biomePlateActive()
      ? 0
      : this.slowMo > 0
        ? 28
        : this.level?.boss
          ? 16
          : 8;
    if (box > 0) {
      ctx.fillStyle = "rgba(6,2,14,0.82)";
      ctx.fillRect(0, 0, w, box);
      ctx.fillRect(0, h - box, w, box);
    }
  }

  private biomePlateActive() {
    const op = this.level?.operation ?? 1;
    if (op < 2 || op > 10) return false;
    const tag = String(op).padStart(2, "0");
    return !!this.imgs[`biome${tag}Far`];
  }

  /** Cover-scale a painted far plate so it fills the view with no top gap or hard edge. */
  private drawBiomeCover(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement | HTMLCanvasElement,
    camX: number,
    camY: number,
  ) {
    const w = VIEW_W;
    const h = VIEW_H;
    const scale = Math.max(w / Math.max(1, img.width), h / Math.max(1, img.height)) * 1.06;
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const maxShiftX = Math.max(0, (drawW - w) / 2);
    const maxShiftY = Math.max(0, (drawH - h) / 2);
    const shiftX = Math.max(-maxShiftX, Math.min(maxShiftX, camX * 0.06));
    const shiftY = Math.max(-maxShiftY, Math.min(maxShiftY, camY * 0.015));
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, (w - drawW) / 2 - shiftX, (h - drawH) / 2 - shiftY, drawW, drawH);
    ctx.restore();
  }

  private themePalette() {
    const theme = this.level?.theme ?? "dunes";
    // Lighter, readable palettes per biome (still neon-synthwave)
    const map: Record<
      string,
      {
        sky: [string, string, string, string];
        sun: [string, string];
        far: string;
        mid: string;
        near: string;
        haze: string;
        floorA: string;
        floorB: string;
        grid: string;
        decor: string;
        neon: string;
        stars: boolean;
        clouds: boolean;
      }
    > = {
      dunes: {
        sky: ["#2a0a48", "#6a2080", "#e06040", "#ffb070"],
        sun: ["#ffe6a0", "#ff6a30"],
        far: "#4a1868",
        mid: "#7a2858",
        near: "#a03830",
        haze: "rgba(255,140,90,0.22)",
        floorA: "rgba(255,110,50,0.18)",
        floorB: "rgba(40,12,18,0.72)",
        grid: "rgba(255,90,50,0.22)",
        decor: "#5a2040",
        neon: "#ff9f43",
        stars: true,
        clouds: true,
      },
      bridges: {
        sky: ["#1a3a7a", "#3a70b8", "#70b0e0", "#c0e8ff"],
        sun: ["#ffffff", "#80d0ff"],
        far: "#2a5088",
        mid: "#3a70a8",
        near: "#5088b8",
        haze: "rgba(100,200,255,0.16)",
        floorA: "rgba(0,200,255,0.12)",
        floorB: "rgba(20,40,80,0.5)",
        grid: "rgba(0,240,255,0.3)",
        decor: "#204070",
        neon: "#00f0ff",
        stars: false,
        clouds: true,
      },
      spikes: {
        sky: ["#3a1040", "#6a1848", "#b04050", "#e87860"],
        sun: ["#ffcc88", "#ff4466"],
        far: "#4a1848",
        mid: "#6a2040",
        near: "#8a3038",
        haze: "rgba(255,80,100,0.14)",
        floorA: "rgba(255,60,80,0.12)",
        floorB: "rgba(40,10,20,0.55)",
        grid: "rgba(255,70,90,0.28)",
        decor: "#501828",
        neon: "#ff4466",
        stars: true,
        clouds: false,
      },
      storm: {
        sky: ["#3a3050", "#6a6078", "#b0a090", "#e0d0b0"],
        sun: ["#fff0c0", "#ffcc66"],
        far: "#504860",
        mid: "#706858",
        near: "#908070",
        haze: "rgba(255,220,160,0.2)",
        floorA: "rgba(220,180,100,0.14)",
        floorB: "rgba(50,40,30,0.5)",
        grid: "rgba(255,200,100,0.22)",
        decor: "#605848",
        neon: "#ffcc33",
        stars: false,
        clouds: true,
      },
      vertical: {
        sky: ["#302060", "#5060b0", "#90a0e0", "#d0e0ff"],
        sun: ["#e8f0ff", "#a090ff"],
        far: "#403888",
        mid: "#5060a8",
        near: "#6878b8",
        haze: "rgba(160,180,255,0.16)",
        floorA: "rgba(120,140,255,0.12)",
        floorB: "rgba(30,30,70,0.5)",
        grid: "rgba(160,140,255,0.28)",
        decor: "#384078",
        neon: "#c77dff",
        stars: true,
        clouds: true,
      },
      hq: {
        sky: ["#201040", "#502080", "#a040b0", "#f080c0"],
        sun: ["#ff80ff", "#00f0ff"],
        far: "#401860",
        mid: "#602888",
        near: "#8030a0",
        haze: "rgba(255,80,220,0.14)",
        floorA: "rgba(255,43,214,0.12)",
        floorB: "rgba(40,10,50,0.55)",
        grid: "rgba(255,43,214,0.3)",
        decor: "#501870",
        neon: "#ff2bd6",
        stars: true,
        clouds: false,
      },
      boss: {
        sky: ["#180828", "#401050", "#802060", "#c04040"],
        sun: ["#ff4466", "#ff2bd6"],
        far: "#300840",
        mid: "#501050",
        near: "#701838",
        haze: "rgba(255,40,120,0.16)",
        floorA: "rgba(255,43,214,0.14)",
        floorB: "rgba(30,5,25,0.6)",
        grid: "rgba(255,43,214,0.32)",
        decor: "#401030",
        neon: "#ff2bd6",
        stars: true,
        clouds: false,
      },
      radio: {
        sky: ["#2a0838", "#8a2060", "#e05070", "#ffb070"],
        sun: ["#ffe0a0", "#ff4a80"],
        far: "#4a1848",
        mid: "#7a2858",
        near: "#a03848",
        haze: "rgba(255,80,160,0.2)",
        floorA: "rgba(255,60,140,0.16)",
        floorB: "rgba(30,8,24,0.7)",
        grid: "rgba(255,70,180,0.28)",
        decor: "#501838",
        neon: "#ff4ad2",
        stars: true,
        clouds: false,
      },
      glare: {
        sky: ["#083048", "#1a88b0", "#f0d060", "#fff4c8"],
        sun: ["#ffffff", "#ffe066"],
        far: "#186888",
        mid: "#2a90b0",
        near: "#48b0c8",
        haze: "rgba(255,230,120,0.2)",
        floorA: "rgba(0,240,255,0.14)",
        floorB: "rgba(8,24,40,0.62)",
        grid: "rgba(255,224,80,0.28)",
        decor: "#185070",
        neon: "#ffe066",
        stars: false,
        clouds: true,
      },
      clockwork: {
        sky: ["#14081c", "#3a1848", "#8a3860", "#e09070"],
        sun: ["#ffd0a0", "#ff6a90"],
        far: "#2a1438",
        mid: "#4a2048",
        near: "#6a3050",
        haze: "rgba(255,120,160,0.16)",
        floorA: "rgba(255,180,80,0.12)",
        floorB: "rgba(20,8,24,0.7)",
        grid: "rgba(255,200,90,0.24)",
        decor: "#3a1838",
        neon: "#ffb347",
        stars: true,
        clouds: false,
      },
      geyser: {
        sky: ["#081828", "#184868", "#e07040", "#ffd090"],
        sun: ["#ffe8b0", "#ff7a40"],
        far: "#1a3048",
        mid: "#2a4860",
        near: "#3a6070",
        haze: "rgba(255,140,70,0.18)",
        floorA: "rgba(0,240,255,0.12)",
        floorB: "rgba(12,16,28,0.7)",
        grid: "rgba(0,240,255,0.22)",
        decor: "#203848",
        neon: "#00f0ff",
        stars: true,
        clouds: true,
      },
      magtemple: {
        sky: ["#100828", "#281858", "#6040a0", "#c090e0"],
        sun: ["#f0e0ff", "#c77dff"],
        far: "#201848",
        mid: "#382868",
        near: "#503888",
        haze: "rgba(180,120,255,0.16)",
        floorA: "rgba(255,42,133,0.12)",
        floorB: "rgba(16,8,32,0.72)",
        grid: "rgba(199,125,255,0.26)",
        decor: "#281848",
        neon: "#c77dff",
        stars: true,
        clouds: false,
      },
      alkali: {
        sky: ["#1a2810", "#4a6830", "#c4a050", "#f0d090"],
        sun: ["#fff0b0", "#7ad060"],
        far: "#3a4a28",
        mid: "#5a6840",
        near: "#7a7850",
        haze: "rgba(180,220,90,0.16)",
        floorA: "rgba(0,240,255,0.12)",
        floorB: "rgba(18,22,12,0.7)",
        grid: "rgba(122,208,96,0.24)",
        decor: "#2a3820",
        neon: "#7ad060",
        stars: false,
        clouds: true,
      },
      saltflat: {
        sky: ["#3a1848", "#c06080", "#f0a070", "#ffe0c0"],
        sun: ["#ffe8d0", "#ff7aa0"],
        far: "#8a6878",
        mid: "#c0a090",
        near: "#e0d0c0",
        haze: "rgba(255,160,180,0.18)",
        floorA: "rgba(255,42,133,0.12)",
        floorB: "rgba(40,24,28,0.62)",
        grid: "rgba(255,180,200,0.26)",
        decor: "#6a4858",
        neon: "#ff7aa0",
        stars: false,
        clouds: true,
      },
      chasm: {
        sky: ["#2a0810", "#8a2030", "#e06030", "#ffd080"],
        sun: ["#fff0b0", "#ff6030"],
        far: "#5a1820",
        mid: "#8a2830",
        near: "#b03828",
        haze: "rgba(255,120,60,0.2)",
        floorA: "rgba(255,180,60,0.14)",
        floorB: "rgba(28,8,10,0.72)",
        grid: "rgba(255,140,50,0.24)",
        decor: "#4a1418",
        neon: "#ffb347",
        stars: true,
        clouds: true,
      },
      synthlab: {
        sky: ["#081018", "#103048", "#20a090", "#f0d060"],
        sun: ["#e8fff8", "#39ff88"],
        far: "#102830",
        mid: "#184048",
        near: "#205860",
        haze: "rgba(57,255,136,0.14)",
        floorA: "rgba(0,240,255,0.14)",
        floorB: "rgba(8,16,20,0.72)",
        grid: "rgba(57,255,136,0.24)",
        decor: "#143038",
        neon: "#39ff88",
        stars: true,
        clouds: false,
      },
    };
    return map[theme] ?? map.dunes!;
  }

  /** Multi-layer parallax sky / terrain — Op 1 visual kit + theme fallbacks */
  private drawThemedParallax(ctx: CanvasRenderingContext2D, camX: number, camY: number) {
    const w = VIEW_W;
    const h = VIEW_H;
    const pal = this.themePalette();
    const t = this.time;
    const slot = Math.max(0, ((this.level?.id ?? 1) - 1) % 10);
    const op = this.level?.operation ?? 1;
    const op1Boss = op === 1 && (slot === 9 || this.level?.theme === "boss");
    const slotPlate =
      op === 1
        ? slot < 9
          ? this.imgs[`bgL${slot + 1}`]
          : op1Boss
            ? this.imgs.bgL10
            : undefined
        : undefined;
    const biomeTag = op >= 2 && op <= 10 ? String(op).padStart(2, "0") : "";
    const biomeFar = biomeTag ? this.imgs[`biome${biomeTag}Far`] : undefined;
    const biomeMid = biomeTag ? this.imgs[`biome${biomeTag}Mid`] : undefined;
    const sealedCave = this.level?.id === 2;
    const dunes = (this.level?.theme ?? "dunes") === "dunes";

    // Layer 0 — sky gradient
    const skyShift = Math.min(40, camY * 0.04);
    const sky = ctx.createLinearGradient(0, -skyShift, 0, h - skyShift * 0.3);
    sky.addColorStop(0, pal.sky[0]!);
    sky.addColorStop(0.32, pal.sky[1]!);
    sky.addColorStop(0.62, pal.sky[2]!);
    sky.addColorStop(1, pal.sky[3]!);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Layer 1 — stars
    if (pal.stars && !slotPlate && !biomeFar) {
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 90; i++) {
        const sx = ((i * 97 - camX * 0.04 + t * 2) % (w + 40) + w + 40) % (w + 40) - 20;
        const sy = ((i * 53 - camY * 0.025) % (h * 0.5) + h * 0.5) % (h * 0.5);
        ctx.globalAlpha = 0.2 + (i % 5) * 0.12;
        ctx.fillRect(sx, sy, i % 7 === 0 ? 3 : 1.5, i % 7 === 0 ? 3 : 1.5);
      }
      ctx.globalAlpha = 1;
    }

    // Layer 2 — clouds
    if (pal.clouds && !slotPlate && !biomeFar) {
      for (let i = 0; i < 7; i++) {
        const cx = ((i * 210 - camX * 0.07 + t * 10) % (w + 220) + w + 220) % (w + 220) - 110;
        const cy = 50 + (i % 3) * 36 + Math.sin(t * 0.35 + i) * 7 - camY * 0.03;
        const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 90);
        cg.addColorStop(0, "rgba(255,200,180,0.16)");
        cg.addColorStop(1, "rgba(255,180,200,0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 80 + (i % 3) * 18, 20 + (i % 2) * 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Theme plates already carry their sky. A second sun reads as a zipper.
    // Op 3's far plate already paints the golden horizon sun.
    if (!slotPlate && !biomeFar) this.drawSkySun(ctx, camX, camY, pal);

    // Layer 4 — far plate. New theme plates have no baked sun, so keep the room.
    if (slotPlate) {
      const farY = sealedCave ? 0 : h * 0.12;
      this.drawParallaxPlate(
        ctx,
        slotPlate,
        camX * 0.08,
        camY * 0.02,
        farY,
        0.92,
        sealedCave ? 0 : 0.04,
        sealedCave ? 0.96 : 0.8,
        sealedCave ? 0 : 16,
      );
      if (!sealedCave) this.blendSkyJoin(ctx, farY, pal);
    } else if (biomeFar) {
      // Cover the whole view so the painted canyon has no letterbox gap or plate edge.
      this.drawBiomeCover(ctx, biomeFar, camX, camY);
    } else if (dunes && this.imgs.bgFar) {
      const farY = h * 0.28 - 16;
      this.drawParallaxPlate(ctx, this.imgs.bgFar, camX * 0.08, camY * 0.02, farY, 0.8, 0.64);
      this.blendSkyJoin(ctx, farY, pal);
    } else {
      this.drawMesaLayer(ctx, camX * 0.1, h * 0.5, pal.far, 1.4, 0.5, false, pal.neon);
      this.blendSkyJoin(ctx, h * 0.42, pal);
    }

    // Soft depth fog between far and mid — skip on scenic biome plates so the art stays clean
    if (!biomeFar) {
      const fog1 = ctx.createLinearGradient(0, h * 0.4, 0, h * 0.68);
      fog1.addColorStop(0, "rgba(0,0,0,0)");
      fog1.addColorStop(0.45, pal.haze);
      fog1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fog1;
      ctx.fillRect(0, h * 0.36, w, h * 0.4);
    }

    // Layer 5 — mid art plate / mesas
    // Mid plate only when a level has no theme plate, so the new rooms stay visible
    if (biomeMid && !slotPlate) {
      this.drawParallaxPlate(ctx, biomeMid, camX * 0.22, camY * 0.04, h * 0.34, 0.75, 0.22);
    } else if (slot === 0 && this.imgs.bgMid && !slotPlate && !biomeFar) {
      this.drawParallaxPlate(ctx, this.imgs.bgMid, camX * 0.22, camY * 0.04, h * 0.34, 0.75, 0.22);
    } else if (!biomeFar) {
      this.drawMesaLayer(ctx, camX * 0.26, h * 0.56, pal.mid, 1.05, 0.72, true, pal.neon);
    }

    // Layer 6 — near procedural mesas. Painted biome plates already carry the canyon,
    // so skip the translucent trapezoids that otherwise stamp boxes over the art.
    if (!biomeFar) {
      this.drawMesaLayer(ctx, camX * 0.45, h * 0.64, pal.near, 0.78, 0.92, true, pal.neon);
    }

    // Atmospheric ground haze
    if (!biomeFar) {
      const haze = ctx.createLinearGradient(0, h * 0.5, 0, h * 0.85);
      haze.addColorStop(0, "rgba(0,0,0,0)");
      haze.addColorStop(0.4, pal.haze);
      haze.addColorStop(1, "rgba(20,5,15,0.35)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, h * 0.48, w, h * 0.45);
    }

    // Layer 7 — canyon floor. Painted plates already include the gorge floor.
    if (!biomeFar) this.drawGridFloor(ctx, camX * 0.7, camY * 0.2, pal);

    // Heat shimmer bands (dunes)
    if (dunes && !biomeFar) {
      ctx.save();
      ctx.globalAlpha = 0.06;
      for (let i = 0; i < 5; i++) {
        const y = h * 0.58 + i * 22 + Math.sin(t * 2 + i) * 4;
        ctx.fillStyle = i % 2 === 0 ? "#ffcc88" : "#ff80c0";
        ctx.fillRect(0, y, w, 3 + Math.sin(t * 3 + i) * 1.5);
      }
      ctx.restore();
    }

    // Near dust motes
    ctx.fillStyle = pal.neon;
    for (let i = 0; i < 24; i++) {
      const mx = ((i * 130 - camX * 0.9 + t * 35) % (w + 30) + w + 30) % (w + 30) - 15;
      const my = h * 0.52 + ((i * 71 + t * 22) % (h * 0.42));
      ctx.globalAlpha = 0.12 + (i % 4) * 0.05;
      ctx.beginPath();
      ctx.arc(mx, my, 1.2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /** Sun lives in the sky gradient — soft corona, no plate-edge sticker, no stroke. */
  private drawSkySun(
    ctx: CanvasRenderingContext2D,
    camX: number,
    camY: number,
    pal: ReturnType<GameEngine["themePalette"]>,
  ) {
    const w = VIEW_W;
    const h = VIEW_H;
    const t = this.time;
    const sunX = w * 0.74 - camX * 0.02;
    const sunY = h * 0.12 - camY * 0.015;

    const corona = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, 190);
    corona.addColorStop(0, "#fff8e8");
    corona.addColorStop(0.07, pal.sun[0]!);
    corona.addColorStop(0.18, hexA(pal.sun[1]!, 0.55));
    corona.addColorStop(0.42, hexA(pal.sun[1]!, 0.16));
    corona.addColorStop(1, "#00000000");
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 190, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.globalAlpha = 0.04;
    for (let i = -3; i <= 3; i++) {
      const ang = i * 0.12 + Math.sin(t * 0.2) * 0.02;
      ctx.fillStyle = pal.sun[0]!;
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(sunX + Math.sin(ang) * 520, sunY + Math.cos(ang) * 520);
      ctx.lineTo(sunX + Math.sin(ang + 0.035) * 520, sunY + Math.cos(ang + 0.035) * 520);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    const core = ctx.createRadialGradient(sunX - 3, sunY - 3, 1, sunX, sunY, 24);
    core.addColorStop(0, "#fffef4");
    core.addColorStop(0.45, pal.sun[0]!);
    core.addColorStop(1, hexA(pal.sun[1]!, 0));
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  /** Night → far plate. The plate's own top 14px is already transparent. */
  private blendSkyJoin(
    _ctx: CanvasRenderingContext2D,
    _plateTop: number,
    _pal: ReturnType<GameEngine["themePalette"]>,
  ) {
    /* join is the plate alpha fade — a painted band reads as a zipper */
  }

  private drawParallaxPlate(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement | HTMLCanvasElement,
    scrollX: number,
    scrollY: number,
    yOffset: number,
    alpha: number,
    /** Crop top fraction of source image (sky) so procedural sky/sun stay clean */
    srcTopCrop = 0.25,
    /** How much of the view the plate fills */
    drawFrac = 0.58,
    meltPx = 16,
    scenic = false,
  ) {
    const w = VIEW_W;
    const h = VIEW_H;
    const srcY = img.height * srcTopCrop;
    const srcH = img.height * (1 - srcTopCrop);
    const aspect = img.width / Math.max(1, srcH);
    const drawH = h * drawFrac;
    const drawW = drawH * aspect;
    const x = -((scrollX % drawW) + drawW) % drawW;
    if (!this.plateBuf) this.plateBuf = document.createElement("canvas");
    const buf = this.plateBuf;
    if (buf.width !== w || buf.height !== h) {
      buf.width = w;
      buf.height = h;
    }
    const b = buf.getContext("2d");
    if (!b) return;
    b.clearRect(0, 0, w, h);
    b.imageSmoothingEnabled = true;
    const drawY = yOffset - scrollY * 0.3;
    for (let i = -1; i <= 2; i++) {
      b.drawImage(img, 0, srcY, img.width, srcH, x + i * drawW, drawY, drawW, drawH);
    }
    // Fade only the plate, so the sky gradient shows through. No stroke, no color band.
    b.save();
    b.globalCompositeOperation = "destination-out";
    if (meltPx > 0) {
      const melt = b.createLinearGradient(0, drawY, 0, drawY + meltPx);
      melt.addColorStop(0, "rgba(0,0,0,1)");
      melt.addColorStop(0.55, "rgba(0,0,0,0.45)");
      melt.addColorStop(1, "rgba(0,0,0,0)");
      b.fillStyle = melt;
      b.fillRect(0, drawY, w, meltPx);
    }
    b.restore();
    if (!scenic) {
      const fade = b.createLinearGradient(0, drawY + drawH * 0.5, 0, drawY + drawH);
      fade.addColorStop(0, "rgba(10,4,18,0)");
      fade.addColorStop(1, "rgba(10,4,18,0.9)");
      b.fillStyle = fade;
      b.fillRect(0, drawY + drawH * 0.5, w, drawH * 0.55);
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(buf, 0, 0);
    ctx.restore();
  }

  /** Flat-top mesa silhouettes — reads as desert canyon, not sine waves */
  private drawMesaLayer(
    ctx: CanvasRenderingContext2D,
    scroll: number,
    baseY: number,
    color: string,
    scale: number,
    alpha: number,
    strata: boolean,
    neonRim?: string,
  ) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const mesas = [
      { x: 0, w: 180, h: 90 },
      { x: 200, w: 120, h: 60 },
      { x: 360, w: 200, h: 110 },
      { x: 600, w: 90, h: 45 },
      { x: 720, w: 160, h: 80 },
      { x: 920, w: 140, h: 70 },
      { x: 1100, w: 190, h: 100 },
      { x: 1320, w: 100, h: 50 },
    ];
    const period = 1500;
    const off = ((scroll % period) + period) % period;

    for (let rep = -1; rep <= 1; rep++) {
      for (const m of mesas) {
        const x = m.x - off + rep * period;
        const mh = m.h * scale;
        const mw = m.w * scale;
        const top = baseY - mh;
        // Body
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, baseY + 80);
        ctx.lineTo(x + mw * 0.08, top + mh * 0.25);
        ctx.lineTo(x + mw * 0.12, top);
        ctx.lineTo(x + mw * 0.88, top);
        ctx.lineTo(x + mw * 0.95, top + mh * 0.3);
        ctx.lineTo(x + mw, baseY + 80);
        ctx.closePath();
        ctx.fill();
        // Flat top highlight
        ctx.fillStyle = "rgba(255,220,200,0.12)";
        ctx.fillRect(x + mw * 0.12, top, mw * 0.76, 5);
        // Rock strata bands
        if (strata) {
          ctx.strokeStyle = "rgba(0,0,0,0.18)";
          ctx.lineWidth = 2;
          for (let s = 1; s <= 3; s++) {
            const sy = top + (mh * s) / 4;
            ctx.beginPath();
            ctx.moveTo(x + mw * 0.1, sy);
            ctx.lineTo(x + mw * 0.9, sy + 2);
            ctx.stroke();
          }
        }
        // Neon ridge rim
        if (neonRim) {
          ctx.save();
          ctx.shadowColor = neonRim;
          ctx.shadowBlur = 10;
          ctx.strokeStyle = neonRim;
          ctx.globalAlpha = 0.45 * alpha;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(x + mw * 0.12, top + 1);
          ctx.lineTo(x + mw * 0.88, top + 1);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    // Fill under mesas
    ctx.fillStyle = color;
    ctx.fillRect(0, baseY + 40, VIEW_W, VIEW_H - baseY);
    ctx.restore();
  }

  private drawMountains(
    ctx: CanvasRenderingContext2D,
    scroll: number,
    baseY: number,
    color: string,
    scale: number,
    alpha = 1,
  ) {
    this.drawMesaLayer(ctx, scroll, baseY, color, scale, alpha, true);
  }

  private drawGridFloor(
    ctx: CanvasRenderingContext2D,
    cx: number,
    _cy: number,
    pal?: ReturnType<GameEngine["themePalette"]>,
  ) {
    const p = pal ?? this.themePalette();
    const theme = this.level?.theme ?? "dunes";
    const horizon = VIEW_H * 0.72;
    const tech = theme === "bridges" || theme === "hq" || theme === "vertical";

    // Fade the earth band into the canyon — no cream table under the stage
    const earth = ctx.createLinearGradient(0, horizon - 80, 0, VIEW_H);
    earth.addColorStop(0, "rgba(0,0,0,0)");
    earth.addColorStop(0.2, "rgba(0,0,0,0)");
    earth.addColorStop(0.4, tech ? "rgba(20,30,55,0.16)" : "rgba(60,25,30,0.14)");
    earth.addColorStop(0.68, tech ? "rgba(20,30,55,0.46)" : "rgba(60,25,30,0.48)");
    earth.addColorStop(1, p.floorB);
    ctx.fillStyle = earth;
    ctx.fillRect(0, horizon - 80, VIEW_W, VIEW_H - horizon + 80);

    // Surface detail sits below the join so it doesn't print a table edge
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizon + 18, VIEW_W, VIEW_H - horizon - 18);
    ctx.clip();
    if (tech) {
      ctx.strokeStyle = "rgba(0,0,0,0.28)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) {
        const x0 = ((i * 110 - cx * 0.35) % (VIEW_W + 100)) - 50;
        ctx.beginPath();
        ctx.moveTo(x0, horizon + 8);
        ctx.lineTo(x0, VIEW_H);
        ctx.stroke();
        ctx.fillStyle = p.neon + "55";
        for (let r = 0; r < 4; r++) {
          ctx.beginPath();
          ctx.arc(x0, horizon + 30 + r * 40, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      ctx.strokeStyle = "rgba(0,0,0,0.22)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 18; i++) {
        const x0 = ((i * 97 - cx * 0.4) % (VIEW_W + 80)) - 40;
        const y0 = horizon + 28 + (i % 5) * 28;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(x0 + 30, y0 + 12, x0 + 55, y0 - 4);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Perspective grid — alpha ramps from 0 at the join so the floor belongs to the canyon
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizon, VIEW_W, VIEW_H - horizon);
    ctx.clip();
    ctx.strokeStyle = p.grid;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 16; i++) {
      const t = i / 16;
      const y = horizon + Math.pow(t, 1.6) * (VIEW_H - horizon);
      ctx.globalAlpha = 0.03 + t * 0.26;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW_W, y);
      ctx.stroke();
    }
    for (let i = -16; i <= 16; i++) {
      const x0 = VIEW_W / 2 + i * 40 - ((cx * 0.3) % 40);
      ctx.globalAlpha = 0.1;
      ctx.beginPath();
      ctx.moveTo(VIEW_W / 2, horizon + 10);
      ctx.lineTo(x0 + i * 55, VIEW_H);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawCanyonDecor(ctx: CanvasRenderingContext2D) {
    const pal = this.themePalette();
    const theme = this.level?.theme ?? "dunes";
    const ground = this.level.height - 56;
    const t = this.time;

    // Dense midground props — spaced for readability on mobile
    for (let i = 0; i < 22; i++) {
      const x = i * 240 + 40;
      const variant = (i * 3 + (theme.length * 7)) % 7;

      if (variant === 0) {
        // Neon mile / signal pillar
        const hh = 130 + (i % 4) * 32;
        const y = ground - hh;
        ctx.fillStyle = pal.decor;
        ctx.fillRect(x, y, 40, hh);
        ctx.fillStyle = "#0e0610";
        ctx.fillRect(x + 5, y + 14, 30, 44);
        ctx.fillStyle = pal.neon;
        ctx.globalAlpha = 0.9;
        ctx.fillRect(x + 9, y + 20, 22, 9);
        ctx.fillRect(x + 9, y + 34, 16, 6);
        ctx.globalAlpha = 1;
        ctx.fillStyle = pal.neon + "66";
        ctx.fillRect(x, y, 40, 5);
        // Pulsing window
        ctx.fillStyle = pal.neon;
        ctx.globalAlpha = 0.35 + Math.sin(t * 3 + i) * 0.2;
        ctx.fillRect(x + 14, y + 70, 12, Math.max(20, hh - 95));
        ctx.globalAlpha = 1;
        // Top beacon
        ctx.save();
        ctx.shadowColor = pal.neon;
        ctx.shadowBlur = 12;
        ctx.fillStyle = pal.neon;
        ctx.fillRect(x + 12, y - 8, 16, 8);
        ctx.restore();
      } else if (variant === 1) {
        // Rock / crystal spire
        const h2 = 80 + (i % 5) * 22;
        ctx.fillStyle = pal.near;
        ctx.beginPath();
        ctx.moveTo(x, ground);
        ctx.lineTo(x + 18, ground - h2);
        ctx.lineTo(x + 28, ground - h2 * 0.85);
        ctx.lineTo(x + 52, ground);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = pal.neon + "77";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x + 8, ground - h2 * 0.25);
        ctx.lineTo(x + 18, ground - h2);
        ctx.lineTo(x + 38, ground - h2 * 0.3);
        ctx.stroke();
        // Tip glow
        ctx.fillStyle = pal.neon + "55";
        ctx.beginPath();
        ctx.arc(x + 18, ground - h2, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (variant === 2) {
        // Honey Bun crumb trail
        for (let c = 0; c < 5; c++) {
          const cx = x + c * 16;
          const cy = ground - 10 - (c % 3) * 5;
          ctx.fillStyle = "#e8a050";
          ctx.beginPath();
          ctx.arc(cx, cy, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff0c0aa";
          ctx.beginPath();
          ctx.arc(cx - 1.5, cy - 1.5, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (variant === 3) {
        // Antenna / raven perch
        const y = ground - 120 - (i % 3) * 20;
        ctx.strokeStyle = "#1a1018";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x + 22, ground);
        ctx.lineTo(x + 22, y);
        ctx.stroke();
        ctx.strokeStyle = pal.neon;
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x + 2, y + 12);
        ctx.lineTo(x + 42, y + 12);
        ctx.moveTo(x + 22, y);
        ctx.lineTo(x + 22, y - 22);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.save();
        ctx.shadowColor = pal.neon;
        ctx.shadowBlur = 10;
        ctx.fillStyle = pal.neon;
        ctx.beginPath();
        ctx.arc(x + 22, y - 24, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (variant === 4) {
        // Low rock / metal shelf + neon lip
        const ww = 80 + (i % 3) * 20;
        ctx.fillStyle = pal.decor;
        ctx.fillRect(x, ground - 32, ww, 32);
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(x, ground - 32, ww, 6);
        ctx.fillStyle = pal.neon + "55";
        ctx.fillRect(x, ground - 32, ww, 4);
        // Bolts
        for (let b = 0; b < 3; b++) {
          ctx.fillStyle = pal.neon + "88";
          ctx.beginPath();
          ctx.arc(x + 14 + b * 24, ground - 16, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (variant === 5) {
        // Theme-specific: bridge cable / hazard barrel / shrine pedestal
        if (theme === "bridges" || theme === "vertical") {
          // Suspension cable + tower stub
          ctx.strokeStyle = "#1a2838";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(x, ground - 180);
          ctx.quadraticCurveTo(x + 60, ground - 40, x + 120, ground - 160);
          ctx.stroke();
          ctx.fillStyle = pal.decor;
          ctx.fillRect(x + 8, ground - 90, 28, 90);
          ctx.fillStyle = pal.neon + "66";
          ctx.fillRect(x + 8, ground - 90, 28, 5);
        } else if (theme === "spikes" || theme === "boss") {
          // Hazard barrel
          ctx.fillStyle = "#3a1018";
          ctx.fillRect(x + 6, ground - 48, 36, 48);
          ctx.fillStyle = "#ff4466";
          ctx.globalAlpha = 0.7 + Math.sin(t * 4 + i) * 0.2;
          ctx.fillRect(x + 10, ground - 40, 28, 8);
          ctx.fillRect(x + 14, ground - 28, 20, 6);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = "#ff6688";
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 6, ground - 48, 36, 48);
        } else if (theme === "hq") {
          // Neon billboard stub
          ctx.fillStyle = "#2a1038";
          ctx.fillRect(x, ground - 70, 70, 50);
          ctx.fillStyle = pal.neon;
          ctx.globalAlpha = 0.6 + Math.sin(t * 2 + i) * 0.25;
          ctx.fillRect(x + 6, ground - 62, 58, 12);
          ctx.fillRect(x + 10, ground - 42, 40, 8);
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#1a0818";
          ctx.fillRect(x + 28, ground - 20, 14, 20);
        } else {
          // Dunes / storm: cactus-like neon rock
          ctx.fillStyle = pal.near;
          ctx.fillRect(x + 14, ground - 70, 18, 70);
          ctx.fillRect(x, ground - 45, 14, 12);
          ctx.fillRect(x + 32, ground - 55, 14, 12);
          ctx.fillStyle = pal.neon + "44";
          ctx.fillRect(x + 14, ground - 70, 18, 4);
        }
      } else {
        // Shrine-style pedestal / floating rune stone
        const pulse = 0.5 + Math.sin(t * 2.5 + i * 0.7) * 0.3;
        ctx.fillStyle = pal.decor;
        ctx.fillRect(x + 8, ground - 40, 44, 40);
        ctx.fillStyle = "#0a0610";
        ctx.fillRect(x + 14, ground - 32, 32, 24);
        ctx.save();
        ctx.shadowColor = pal.neon;
        ctx.shadowBlur = 14 * pulse;
        ctx.fillStyle = pal.neon;
        ctx.globalAlpha = 0.55 + pulse * 0.35;
        ctx.fillRect(x + 20, ground - 26, 20, 12);
        ctx.restore();
        ctx.globalAlpha = 1;
        // Floating diamond above
        ctx.save();
        ctx.translate(x + 30, ground - 58 + Math.sin(t * 3 + i) * 4);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = pal.neon + "aa";
        ctx.fillRect(-6, -6, 12, 12);
        ctx.restore();
      }
    }

    // Occasional long cable / power line for bridges & hq
    if (theme === "bridges" || theme === "hq" || theme === "vertical") {
      ctx.strokeStyle = pal.neon + "33";
      ctx.lineWidth = 2;
      for (let c = 0; c < 3; c++) {
        const y0 = ground - 200 - c * 40;
        ctx.beginPath();
        ctx.moveTo(0, y0);
        for (let sx = 0; sx < 2000; sx += 80) {
          ctx.lineTo(sx, y0 + Math.sin(sx * 0.02 + c) * 12);
        }
        ctx.stroke();
      }
    }
  }

  private drawPlatform(ctx: CanvasRenderingContext2D, p: Platform) {
    if (p.gone) return;
    if (drawWaveAPlatform(ctx, p, this.time)) return;
    if (drawWaveBPlatform(ctx, p, this.time)) return;
    if (drawWaveCPlatform(ctx, p, this.time, this.platforms)) return;
    if (p.job === "seed") {
      this.drawSeedBlock(ctx, p);
      return;
    }
    if (p.job === "cheer") {
      this.drawCheerCage(ctx, p);
      return;
    }
    if (p.job === "shock") {
      this.drawShock(ctx, p);
      return;
    }
    if (p.kind === "updraft" || p.job === "updraft") {
      drawUpdraftColumn(ctx, p.x, p.y, p.w, p.h, this.time, this.themePalette().neon);
      return;
    }
    if (p.kind === "blink" || p.job === "blink") {
      const pal = rockPalette(this.rockThemeKey());
      drawBlinkLedge(ctx, p.x, p.y, p.w, pal, this.blinkSolid(p), this.blinkTelegraph(p), this.time);
      return;
    }
    if (p.kind === "crate" || p.job === "crate") {
      drawCrateCover(ctx, p.x, p.y, p.w, p.h, rockPalette(this.rockThemeKey()));
      return;
    }
    if (p.job === "perch") {
      drawPerchSwitch(ctx, p.x, p.y, p.w, p.h, !!p.active);
      return;
    }
    if (p.job === "span" && !p.active) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = "#00f0ff";
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(p.x, p.y, p.w, 10);
      ctx.restore();
      return;
    }
    if (p.job === "crumble") {
      this.drawCrumble(ctx, p);
      return;
    }
    if (p.job === "bridge" || p.job === "bridge-go") {
      this.drawShotBridge(ctx, p);
      return;
    }
    if (p.job === "shoot") {
      this.drawShootPlate(ctx, p);
      return;
    }
    if (p.kind === "checkpoint") {
      const on = !!p.active;
      const col = on ? "#39ff9a" : "#c77dff";
      // Pole
      ctx.fillStyle = "#1a1220";
      ctx.fillRect(p.x + 11, p.y, 5, p.h);
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(p.x + 12, p.y, 3, p.h);
      ctx.globalAlpha = 1;
      // Flag
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = on ? 14 : 6;
      ctx.fillStyle = col;
      const flutter = Math.sin(this.time * (on ? 6 : 2) + p.x) * 3;
      ctx.beginPath();
      ctx.moveTo(p.x + 16, p.y + 2);
      ctx.lineTo(p.x + 42 + flutter, p.y + 14);
      ctx.lineTo(p.x + 16, p.y + 26);
      ctx.closePath();
      ctx.fill();
      // Base plate
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#2a1a30";
      ctx.fillRect(p.x + 4, p.y + p.h - 6, 20, 6);
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.6;
      ctx.fillRect(p.x + 6, p.y + p.h - 5, 16, 2);
      ctx.restore();
      return;
    }
    if (p.kind === "goal") {
      if (p.job === "don" || p.id === "don") {
        this.drawDonPortal(ctx, p);
        return;
      }
      if (p.job === "drop") {
        this.drawDropShaft(ctx, p);
        return;
      }
      const on = p.active !== false;
      const gPulse = 0.7 + Math.sin(this.time * 4) * 0.3;
      const cx = p.x + p.w / 2;
      const cy = p.y + p.h * 0.42;
      const rx = 18 + gPulse * 3;
      const ry = 26 + gPulse * 4;
      ctx.save();
      ctx.shadowColor = on ? "#00f0ff" : "#7a4aa0";
      ctx.shadowBlur = on ? 18 + gPulse * 10 : 6;
      ctx.strokeStyle = on ? "#00f0ff" : "#c77dff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = on ? "#ff2bd6" : "#5a3060";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.55, ry * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = on ? 0.22 * gPulse : 0.08;
      ctx.fillStyle = "#00f0ff";
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.45, ry * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = on ? 0.2 * gPulse : 0.08;
      ctx.fillRect(cx - 2, p.y - 36, 4, 36);
      ctx.restore();
      if (p.job === "extract") {
        ctx.save();
        ctx.fillStyle = on ? "#ffcc33" : "#7a4aa0";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("EXTRACT", cx, p.y - 8);
        ctx.restore();
      }
      if (this.level.horde) {
        this.drawCageBars(ctx, p.x - 16, p.y - 20, p.w + 36, p.h + 28, this.cageSlide);
        if (this.cageSlide < 0.15) this.drawShootMark(ctx, cx, p.y - 46, "SHOOT FLOCK");
      }
      return;
    }
    if (p.kind === "spring") {
      this.drawSpringProp(ctx, p);
      return;
    }
    if (p.kind === "hazard") {
      ctx.fillStyle = "#1a0818";
      ctx.fillRect(p.x, p.y + 8, p.w, p.h);
      const spikes = Math.floor(p.w / 12);
      const throb = 0.85 + Math.sin(this.time * 7 + p.x * 0.1) * 0.15;
      for (let i = 0; i < spikes; i++) {
        const sx = p.x + i * 12 + 2;
        const tip = p.y + (1 - throb) * 4;
        ctx.fillStyle = i % 2 === 0 ? "#ff4466" : "#ff6a88";
        ctx.beginPath();
        ctx.moveTo(sx, p.y + p.h);
        ctx.lineTo(sx + 5, tip);
        ctx.lineTo(sx + 10, p.y + p.h);
        ctx.fill();
      }
      // Danger glow
      ctx.save();
      ctx.globalAlpha = 0.25 + Math.sin(this.time * 6) * 0.1;
      ctx.shadowColor = "#ff4466";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#ff4466";
      ctx.fillRect(p.x, p.y + p.h - 4, p.w, 3);
      ctx.restore();
      return;
    }

    // Kind-specific detailed platforms (not flat neon boxes)
    if (p.kind === "oneway") {
      this.drawOnewayPlate(ctx, p);
      return;
    }
    if (p.kind === "moving") {
      this.drawMovingRail(ctx, p);
      return;
    }
    if (p.kind === "conveyor") {
      this.drawConveyorBelt(ctx, p);
      return;
    }
    this.drawRockLedge(ctx, p);
  }

  private drawShootPlate(ctx: CanvasRenderingContext2D, p: Platform) {
    ctx.save();
    ctx.fillStyle = "#071820";
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 2;
    ctx.shadowColor = "#00f0ff";
    ctx.shadowBlur = 12;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.strokeRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = "#00f0ff";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SHOOT", p.x + p.w * 0.5, p.y + p.h * 0.7);
    ctx.restore();
    this.drawShootMark(ctx, p.x + p.w * 0.5, p.y - 28, "SHOOT");
  }

  private drawDropShaft(ctx: CanvasRenderingContext2D, p: Platform) {
    ctx.save();
    const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h + 40);
    g.addColorStop(0, "rgba(0,0,0,0.15)");
    g.addColorStop(1, "rgba(0,240,255,0.35)");
    ctx.fillStyle = g;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.strokeStyle = "#ff2bd6";
    ctx.lineWidth = 2;
    ctx.shadowColor = "#ff2bd6";
    ctx.shadowBlur = 10;
    ctx.strokeRect(p.x, p.y, p.w, p.h);
    ctx.restore();
  }

  private drawCageBars(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    slide: number,
  ) {
    const open = slide > 0.85;
    const gap = slide * w * 0.42;
    ctx.save();
    ctx.strokeStyle = open ? "#ffcc33" : "#ff2bd6";
    ctx.lineWidth = 4;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 10;
    ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = 2;
    const mid = x + w * 0.5;
    for (let i = 1; i <= 2; i++) {
      const lx = mid - (w / 5) * i - gap;
      const rx = mid + (w / 5) * i + gap;
      ctx.beginPath();
      ctx.moveTo(lx, y);
      ctx.lineTo(lx, y + h);
      ctx.moveTo(rx, y);
      ctx.lineTo(rx, y + h);
      ctx.stroke();
    }
    ctx.restore();
  }

  private rockThemeKey() {
    return resolveRockTheme(this.level?.theme, this.level?.operation, this.level?.id);
  }

  private canyonFloorTop(): number {
    let top = this.level.height - 56;
    for (const p of this.platforms) {
      if (p.kind === "solid" && p.h >= 180) top = Math.min(top, p.y);
    }
    return top;
  }

  private drawCrumble(ctx: CanvasRenderingContext2D, p: Platform) {
    const k = Math.min(1, (p.timer ?? 0) / (p.crumble ?? 0.5));
    const pal = rockPalette(this.rockThemeKey());
    drawCrumbleMesa(ctx, p.x, p.y, p.w, p.h, pal, k, p.x - 400, p.w + 800);
  }

  /** Near end of the drawbridge — the lip the runner approaches, not the span's middle. */
  private bridgeHinge(p: Platform): Rect {
    return { x: p.x + 2, y: p.y - 22, w: 76, h: 46 };
  }

  private drawShotBridge(ctx: CanvasRenderingContext2D, p: Platform) {
    const go = p.job === "bridge-go";
    const t = go ? Math.min(1, (p.timer ?? 0) / 1.35) : 0;
    const hinge = this.bridgeHinge(p);
    const hx = hinge.x + hinge.w * 0.42;
    const hy = p.y + 8;
    ctx.save();
    ctx.translate(p.x + p.w, p.y + 16);
    ctx.rotate(t * 0.42);
    ctx.translate(-(p.x + p.w), -(p.y + 16));
    ctx.translate(t * 70, t * t * 28);
    const deckH = 34;
    ctx.fillStyle = go ? "#ff4466" : "#1a3a55";
    ctx.fillRect(p.x, p.y, p.w, deckH);
    ctx.fillStyle = go ? "#ff8898" : "#7eb8e0";
    ctx.fillRect(p.x, p.y, p.w, 5);
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x, p.y, p.w, deckH);
    ctx.clip();
    ctx.strokeStyle = "rgba(180,230,255,0.35)";
    ctx.lineWidth = 1;
    for (let i = 0; i < p.w / 10; i++) {
      ctx.beginPath();
      ctx.moveTo(p.x + i * 10, p.y);
      ctx.lineTo(p.x + i * 10 + 6, p.y + deckH);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "#00f0ff";
    ctx.fillRect(p.x + 2, p.y + deckH - 4, p.w - 4, 3);
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 2;
    ctx.shadowColor = "#00f0ff";
    ctx.shadowBlur = go ? 4 : 12;
    ctx.strokeRect(p.x, p.y, p.w, deckH);
    ctx.beginPath();
    ctx.arc(hx, hy, 11, 0, Math.PI * 2);
    ctx.moveTo(hx - 18, hy);
    ctx.lineTo(hx + 18, hy);
    ctx.moveTo(hx, hy - 16);
    ctx.lineTo(hx, hy + 16);
    ctx.stroke();
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "#7ef9ff";
    ctx.fillText("hinge", hx + 16, hy + 4);
    if (go) {
      ctx.strokeStyle = "#ffcc33";
      ctx.globalAlpha = 1 - t;
      ctx.beginPath();
      ctx.moveTo(p.x + 12, p.y);
      ctx.lineTo(p.x + p.w * 0.4, p.y + 34);
      ctx.moveTo(p.x + p.w * 0.6, p.y);
      ctx.lineTo(p.x + p.w - 10, p.y + 34);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawShootMark(ctx: CanvasRenderingContext2D, x: number, y: number, label: string) {
    const pulse = 0.65 + Math.sin(this.time * 5) * 0.35;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = "#ffcc33";
    ctx.fillStyle = "#ffcc33";
    ctx.lineWidth = 2;
    ctx.shadowColor = "#ffcc33";
    ctx.shadowBlur = 10 * pulse;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(16, 0);
    ctx.moveTo(0, -16);
    ctx.lineTo(0, 16);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, 0, -24);
    ctx.restore();
  }

  private drawCheerCage(ctx: CanvasRenderingContext2D, p: Platform) {
    this.drawCageBars(ctx, p.x, p.y, p.w, p.h, 0);
    ctx.save();
    ctx.fillStyle = "#ffcc33";
    ctx.font = "10px sans-serif";
    ctx.fillText("SHOOT", p.x + 6, p.y + p.h + 12);
    ctx.restore();
  }

  private drawShock(ctx: CanvasRenderingContext2D, p: Platform) {
    ctx.save();
    const pulsed = !!p.pulse;
    const live = pulsed ? this.shockLive(p) : true;
    const charging = pulsed ? this.shockCharging(p) : false;
    ctx.strokeStyle = live ? "#7ef9ff" : charging ? "#ffe066" : "#3a6080";
    ctx.lineWidth = live ? 2.4 : 1.6;
    ctx.shadowColor = live ? "#00f0ff" : charging ? "#ffe066" : "#3a6080";
    ctx.shadowBlur = live ? 14 : charging ? 10 : 4;
    ctx.globalAlpha = live ? 1 : charging ? 0.55 + Math.sin(this.time * 18) * 0.35 : 0.28;
    const bolts = Math.max(1, Math.floor(p.w / 18));
    for (let i = 0; i < bolts; i++) {
      const x = p.x + 8 + i * 18;
      const jag = Math.sin(this.time * 18 + i) * 4;
      ctx.beginPath();
      ctx.moveTo(x, p.y);
      ctx.lineTo(x + jag, p.y + p.h * 0.45);
      ctx.lineTo(x - jag, p.y + p.h);
      ctx.stroke();
    }
    if (pulsed && charging) {
      ctx.fillStyle = "#ffe066";
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CHARGE", p.x + p.w * 0.5, p.y - 6);
    }
    ctx.restore();
  }

  private drawSeedBlock(ctx: CanvasRenderingContext2D, p: Platform) {
    ctx.save();
    const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    g.addColorStop(0, "#ffe66a");
    g.addColorStop(1, "#ff2bd6");
    ctx.fillStyle = g;
    ctx.shadowColor = "#ff2bd6";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 10);
    ctx.fill();
    ctx.strokeStyle = "#1a0614";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x + 8, p.y + 8);
    ctx.lineTo(p.x + p.w - 10, p.y + p.h - 6);
    ctx.moveTo(p.x + p.w - 12, p.y + 10);
    ctx.lineTo(p.x + 10, p.y + p.h - 8);
    ctx.stroke();
    ctx.restore();
  }

  private drawDonPortal(ctx: CanvasRenderingContext2D, p: Platform) {
    const t = this.donEnter * this.donEnter * (3 - 2 * this.donEnter);
    const cx = p.x + p.w * 0.5;
    const from = p.x + p.w + 150;
    const to = cx - 28;
    const x = from + (to - from) * t;
    const y = p.y - 86 + Math.sin(this.time * 2.2) * (1 - t) * 5;
    ctx.save();
    ctx.fillStyle = `rgba(255,43,214,${0.18 * (1 - t * 0.65)})`;
    ctx.beginPath();
    ctx.ellipse(from - 20, p.y + 10, 70, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(8,4,16,0.45)";
    ctx.beginPath();
    ctx.ellipse(x + 36, p.y + p.h - 2, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    this.drawDonFigure(ctx, x, y, t < 0.98);
    if (t > 0.92) {
      ctx.strokeStyle = "#ff2bd6";
      ctx.globalAlpha = 0.55 + Math.sin(this.time * 4) * 0.2;
      ctx.lineWidth = 2;
      ctx.shadowColor = "#ff2bd6";
      ctx.shadowBlur = 12;
      ctx.strokeRect(p.x - 4, p.y - 8, p.w + 8, p.h + 8);
    }
    ctx.restore();
  }

  private drawDonFigure(ctx: CanvasRenderingContext2D, x: number, y: number, walking: boolean) {
    const step = walking ? Math.sin(this.time * 11) * 5 : 0;
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "#120814";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 78);
    ctx.lineTo(x + 24 + step, y + 102);
    ctx.moveTo(x + 48, y + 78);
    ctx.lineTo(x + 54 - step, y + 102);
    ctx.stroke();
    ctx.fillStyle = "#1a1028";
    ctx.beginPath();
    ctx.moveTo(x + 16, y + 34);
    ctx.lineTo(x + 62, y + 34);
    ctx.lineTo(x + 70, y + 84);
    ctx.lineTo(x + 10, y + 84);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#4a2060";
    ctx.fillRect(x + 32, y + 38, 14, 30);
    ctx.fillStyle = "#141018";
    ctx.beginPath();
    ctx.ellipse(x + 40, y + 22, 18, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8b15a";
    ctx.beginPath();
    ctx.moveTo(x + 54, y + 20);
    ctx.lineTo(x + 72, y + 25);
    ctx.lineTo(x + 54, y + 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(x + 26, y + 16, 30, 7);
    ctx.fillStyle = "#00f0ff";
    ctx.fillRect(x + 28, y + 17, 10, 4);
    ctx.fillRect(x + 42, y + 17, 10, 4);
    ctx.fillStyle = "#e8b15a";
    ctx.beginPath();
    ctx.ellipse(x + 6, y + 58, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.fillRect(x - 2, y + 56, 16, 3);
    ctx.restore();
  }

  private drawHoneyBun(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.save();
    ctx.fillStyle = "#e8b15a";
    ctx.beginPath();
    ctx.ellipse(x, y, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.fillRect(x - 12, y - 4, 24, 5);
    ctx.fillStyle = "#00f0ff";
    ctx.fillRect(x - 8, y - 3, 5, 3);
    ctx.fillRect(x + 3, y - 3, 5, 3);
    ctx.restore();
  }

  private drawSpringProp(ctx: CanvasRenderingContext2D, p: Platform) {
    const squash = Math.min(1, (p.timer ?? 0) / 0.28);
    const cx = p.x + p.w * 0.5;
    const base = p.y + Math.min(p.h, 18);
    const rest = 34;
    const h = rest * (1 - squash * 0.62);
    ctx.save();
    ctx.fillStyle = "#1a1020";
    ctx.beginPath();
    ctx.roundRect(cx - 16, base - 4, 32, 8, 3);
    ctx.fill();
    ctx.strokeStyle = "#ff2bd6";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#ff2bd6";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    const turns = 4;
    for (let i = 0; i <= turns * 8; i++) {
      const u = i / (turns * 8);
      const yy = base - 6 - u * h;
      const xx = cx + Math.sin(u * turns * Math.PI * 2) * 11;
      if (i === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffe0f6";
    ctx.fillRect(cx - 14, base - 8 - h, 28, 6);
    if (squash > 0.05) {
      ctx.globalAlpha = squash;
      ctx.strokeStyle = "#ff2bd6";
      ctx.beginPath();
      ctx.ellipse(cx, base + 2, 16 + (1 - squash) * 10, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawConveyorBelt(ctx: CanvasRenderingContext2D, p: Platform) {
    const dir = Math.sign(p.vx ?? 80) || 1;
    const speed = Math.abs(p.vx ?? 80);
    const scroll = (this.time * speed * 0.35 * dir) % 16;
    const pal = rockPalette(this.rockThemeKey());
    drawConveyorDeck(ctx, p.x, p.y, p.w, pal, dir, scroll);
  }

  /** Theme-aware solid ledges — Option 3 vertical cliff walls, visual thickness only. */
  private drawRockLedge(ctx: CanvasRenderingContext2D, p: Platform) {
    const theme = this.rockThemeKey();
    const pal = rockPalette(theme);
    const floorY = this.canyonFloorTop();
    const visH = mesaVisualHeight(p.y, p.h, floorY, theme, p.form);
    drawVerticalMesa(ctx, p.x, p.y, p.w, p.h, {
      pal,
      visH,
      camX: this.camX,
      viewW: VIEW_W,
      form: p.form,
      wrecked: p.form === "wreck",
    });
  }

  /** Chunky industrial one-way gantry. Collision top stays at p.y. */
  private drawOnewayPlate(ctx: CanvasRenderingContext2D, p: Platform) {
    const pal = rockPalette(this.rockThemeKey());
    drawOnewayGantry(ctx, p.x, p.y, p.w, {
      pal,
      floorY: this.canyonFloorTop(),
      camX: this.camX,
      camY: this.camY,
      viewW: VIEW_W,
      viewH: VIEW_H,
      solids: this.platforms,
    });
  }

  /** Chunky moving rail — panel seams, neon lip, direction chevron. */
  private drawMovingRail(ctx: CanvasRenderingContext2D, p: Platform) {
    const phase = p.phase ?? 0;
    const dir =
      p.originX != null && p.range != null && p.vx != null
        ? Math.cos(phase * (p.vx / 40))
        : Math.sign(p.vx ?? 1) || 1;
    const pulse = 0.6 + Math.sin(this.time * 5 + p.x * 0.02) * 0.25;
    const pal = rockPalette(this.rockThemeKey());
    const vertical = !!(p.moveY || p.rangeY);
    if (vertical && p.originY != null) {
      const rangeY = p.rangeY ?? p.range ?? 0;
      const rangeX = p.vx ? (p.range ?? 0) : 0;
      const ox = p.originX ?? p.x;
      const oy = p.originY;
      drawLiftGuideRail(
        ctx,
        {
          x0: ox + p.w * 0.5 - rangeX,
          y0: oy - rangeY,
          x1: ox + p.w * 0.5 + rangeX,
          y1: oy + rangeY + 34,
        },
        pal,
      );
    }
    drawMovingGantry(ctx, p.x, p.y, p.w, pal, dir, pulse);
  }

  private drawBirdOutlined(ctx: CanvasRenderingContext2D, b: Bird) {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const hit = (b.hitFlash ?? 0) > 0;
    const wind = (b.windup ?? 0) > 0;
    const windT = b.windup ?? 0;
    const arch = archetypeOf(b.kind);
    const face = b.facing ?? (b.vx >= 0 ? 1 : -1);
    ctx.save();
    if (wind && (arch.behavior === "dive" || arch.behavior === "jetdive")) {
      const tx = b.diveTx ?? this.px;
      const ty = b.diveTy ?? this.py;
      const flash = windT < 0.18 ? 0.55 + Math.sin(this.time * 28) * 0.4 : 0.28;
      ctx.strokeStyle =
        arch.behavior === "jetdive" ? `rgba(255, 60, 50, ${0.55 + windT})` : `rgba(255, 196, 80, ${0.35 + windT})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = `rgba(255, 80, 60, ${flash})`;
      ctx.lineWidth = windT < 0.18 ? 3.5 : 2;
      ctx.beginPath();
      ctx.arc(tx, ty, windT < 0.18 ? 18 + Math.sin(this.time * 22) * 4 : 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx - 10, ty);
      ctx.lineTo(tx + 10, ty);
      ctx.moveTo(tx, ty - 10);
      ctx.lineTo(tx, ty + 10);
      ctx.stroke();
    } else if (wind && arch.behavior === "snipe") {
      const late = windT < 0.2;
      ctx.strokeStyle = late ? "rgba(180, 240, 255, 0.95)" : `rgba(122, 215, 255, ${0.35 + windT * 0.4})`;
      ctx.lineWidth = late ? 3.4 : 1.6;
      ctx.setLineDash(late ? [] : [3, 6]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(b.diveTx ?? this.px, b.diveTy ?? this.py);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (wind && arch.behavior === "mortar") {
      const tx = b.diveTx ?? this.px;
      const ty = b.diveTy ?? this.py + 40;
      ctx.strokeStyle = `rgba(255, 43, 214, ${0.45 + windT * 0.4})`;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.ellipse(tx, ty, 26 + Math.sin(this.time * 10) * 3, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(255, 43, 214, 0.16)";
      ctx.beginPath();
      ctx.ellipse(tx, ty, 22, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (wind && arch.behavior === "mirrordash") {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = windT < 0.16 ? "#7ef9ff" : "#ff2bd6";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 18 + Math.sin(this.time * 24) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (wind && arch.behavior === "lob") {
      ctx.strokeStyle = "rgba(255, 138, 74, 0.8)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      const dir = Math.sign((b.diveTx ?? this.px) - cx) || 1;
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx + dir * 70, cy - 70, cx + dir * 140, cy + 20);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (wind) {
      const warn = 20 + (0.45 - windT) * 50;
      ctx.strokeStyle = `rgba(255,80,60,${0.25 + windT})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, warn, warn * 0.7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if ((b.stun ?? 0) > 0) {
      ctx.save();
      ctx.fillStyle = "#ffcc33";
      ctx.font = "bold 11px sans-serif";
      for (let i = 0; i < 3; i++) {
        const a = this.time * 7 + i * 2.1;
        ctx.fillText("✦", cx + Math.cos(a) * 16 - 4, cy - b.h * 0.55 + Math.sin(a) * 5);
      }
      ctx.restore();
    }

    ctx.restore();

    if (b.kind === "owl_tech" && (b.tetherTo ?? 0) > 0) {
      const ally = this.birds.find((a) => !a.dead && a.uid === b.tetherTo);
      if (ally) {
        ctx.save();
        ctx.strokeStyle = "rgba(92, 225, 255, 0.85)";
        ctx.lineWidth = 2.4;
        ctx.shadowColor = "#5ce1ff";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ally.x + ally.w * 0.5, ally.y + ally.h * 0.5);
        ctx.stroke();
        ctx.restore();
      }
    }

    if ((b.owlShield ?? 0) > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(92, 225, 255, 0.9)";
      ctx.lineWidth = 2.6;
      ctx.shadowColor = "#5ce1ff";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.ellipse(cx, cy, b.w * 0.62, b.h * 0.58, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (b.ghosts?.length) {
      for (const g of b.ghosts) {
        drawEnemyAfterimage(
          ctx,
          {
            kind: b.kind,
            x: g.x,
            y: g.y,
            w: b.w,
            h: b.h,
            facing: g.facing,
            t: b.t,
            time: this.time,
            vx: b.vx,
            vy: b.vy,
            hit: false,
            windup: 0,
            flapPhase: b.flapPhase ?? 0,
            recover: 0,
            dashing: true,
          },
          Math.max(0.12, g.life * 1.6),
          Math.floor(this.time * 12) % 2 === 0 ? "#ff2bd6" : "#7ef9ff",
        );
      }
    }

    drawEnemySprite(ctx, {
      kind: b.kind,
      x: b.x,
      y: b.y,
      w: b.w,
      h: b.h,
      facing: face,
      t: b.t,
      time: this.time,
      vx: b.vx,
      vy: b.vy,
      hit,
      windup: b.windup ?? 0,
      flapPhase: b.flapPhase ?? 0,
      recover: b.recover ?? 0,
      dashing: !!b.dashing,
    });

    if (arch.behavior === "shield") {
      const guard = b.guard ?? 0;
      const maxG = Math.max(1, b.guardMax ?? 3);
      if (guard > 0) {
        ctx.save();
        ctx.strokeStyle = guard < maxG ? "rgba(255, 220, 120, 0.9)" : "rgba(122, 215, 255, 0.75)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx + face * b.w * 0.28, cy + 2, 10, b.h * 0.34, 0.12, 0, Math.PI * 2);
        ctx.stroke();
        if (guard < maxG) {
          ctx.strokeStyle = "rgba(20, 30, 48, 0.85)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cx + face * b.w * 0.22, cy - b.h * 0.18);
          ctx.lineTo(cx + face * b.w * 0.3, cy + 2);
          ctx.lineTo(cx + face * b.w * 0.2, cy + b.h * 0.2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  private drawCombatJuice(ctx: CanvasRenderingContext2D) {
    for (const r of this.burstRings) {
      const t = 1 - r.life / r.max;
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.life / r.max);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 4;
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 10 + t * 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = r.color2;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 6 + t * 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const p of this.pops) {
      const t = Math.max(0, p.life / p.max);
      ctx.save();
      ctx.globalAlpha = Math.min(1, t * 1.2);
      ctx.font = p.callout ? "900 13px sans-serif" : p.crit ? "900 16px sans-serif" : "800 14px sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(10,6,20,0.85)";
      ctx.fillStyle = p.color;
      if (p.crit) {
        ctx.shadowColor = "#ffcc33";
        ctx.shadowBlur = 12;
      }
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }
  }

  private drawBoss(ctx: CanvasRenderingContext2D, b: BossState) {
    const pulse = 1 + Math.sin(this.time * 6) * 0.04;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    ctx.save();
    if (b.flash > 0 && Math.floor(this.time * 30) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }
    // Light outline so boss pops from background
    ctx.shadowColor = "#e8ffff";
    ctx.shadowBlur = 16;
    ctx.strokeStyle = "#f5fffd";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, b.w * 0.55, b.h * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Ground projector so the boss occupies space
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "rgba(8,0,16,0.8)";
    ctx.beginPath();
    ctx.ellipse(cx, b.y + b.h + 6, b.w * 0.42, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Wing aura
    ctx.shadowColor = b.phase === 3 ? "#ffcc33" : "#ff2bd6";
    ctx.shadowBlur = 22;
    const wing = 38 * pulse + b.phase * 4;
    ctx.fillStyle = "rgba(255,43,214,0.25)";
    ctx.beginPath();
    ctx.ellipse(cx - 36, cy + 8, wing, wing * 0.55, -0.4, 0, Math.PI * 2);
    ctx.ellipse(cx + 36, cy + 8, wing, wing * 0.55, 0.4, 0, Math.PI * 2);
    ctx.fill();
    // Phase corona
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.22 + b.phase * 0.06;
    const corona = ctx.createRadialGradient(cx, cy, 20, cx, cy, 80 + b.phase * 10);
    corona.addColorStop(0, b.phase === 3 ? "rgba(255,204,51,0.45)" : "rgba(255,43,214,0.4)");
    corona.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(cx, cy, 86 + b.phase * 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Don Corvone sheet (fedora + chain). Fallback to grunt raven.
    const frame = Math.floor(b.t * 6) % 4;
    this.drawSpriteSheet(ctx, this.imgs.boss || this.imgs.bird, frame, b.x, b.y, b.w, b.h, b.vx > 0);
    // Phase ring — flashes white/gold when boss takes damage
    const hitBoss = b.flash > 0;
    ctx.strokeStyle = hitBoss
      ? "#ffffff"
      : b.phase === 1
        ? "#00f0ff"
        : b.phase === 2
          ? "#ff2bd6"
          : "#ffcc33";
    ctx.lineWidth = hitBoss ? 5 : 3;
    ctx.shadowColor = hitBoss ? "#ffcc33" : ctx.strokeStyle;
    ctx.shadowBlur = hitBoss ? 22 : 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 58 + b.phase * 6 + (hitBoss ? 6 : 0), 0, Math.PI * 2);
    ctx.stroke();
    if (hitBoss) {
      ctx.strokeStyle = "#ff4466";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 70 + b.phase * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    // HP bar under boss
    const bw = 120;
    const pct = Math.max(0, b.hp / b.maxHp);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#1c1030";
    ctx.fillRect(cx - bw / 2, b.y - 18, bw, 8);
    ctx.fillStyle = pct > 0.33 ? "#ff2bd6" : "#ff4466";
    ctx.fillRect(cx - bw / 2, b.y - 18, bw * pct, 8);
    ctx.strokeStyle = "#f4e8ff";
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - bw / 2, b.y - 18, bw, 8);
    ctx.fillStyle = "#f4e8ff";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${(this.level.bossName ?? "BOSS").toUpperCase()} · P${b.phase}`, cx, b.y - 24);
    if (this.level.operation === 1) this.drawHoneyBun(ctx, b.x + b.w - 6, b.y + 16);
    ctx.restore();
  }

  private jumpFlameState() {
    return {
      time: this.time,
      vy: this.pvy,
      jetpacking: this.jetpacking,
      grounded: this.grounded,
      frame: this.frame,
      character: this.character,
      action: this.currentHeroAction(),
    };
  }

  private grokJumpDrawPose(): {
    pose: ReturnType<typeof heroDrawPose>;
    pivot: { x: number; y: number };
    flip: boolean;
  } | null {
    const action = this.currentHeroAction();
    const sheetAction: HeroAction = action === "hover" ? "hover" : "jump";
    const sheet =
      this.currentHeroSheet() ??
      this.imgs[heroImgKey(this.character, sheetAction)] ??
      this.imgs[heroImgKey(this.character, "jump")];
    if (!sheet) return null;
    return {
      pose: heroDrawPose(this.px, this.py, PLAYER_W, PLAYER_H, this.landSquash, sheet),
      pivot: heroJumpPivot(this.character, this.frame, sheetAction),
      flip: this.facing < 0,
    };
  }

  /** Dual boot soles in world space, after facing flip and hip tilt. */
  private grokBootSolesWorld(): { left: { x: number; y: number }; right: { x: number; y: number } } {
    const drawn = this.grokJumpDrawPose();
    const fallback = {
      left: { x: this.px + PLAYER_W * 0.5 - 6, y: this.py + PLAYER_H - 4 },
      right: { x: this.px + PLAYER_W * 0.5 + 6, y: this.py + PLAYER_H - 4 },
    };
    if (!drawn) return fallback;
    const action = this.currentHeroAction();
    const anchor = heroSoleFrameAnchor(
      this.character,
      action === "hover" || this.jetpacking ? "hover" : "jump",
      this.frame,
    );
    return {
      left: heroCellToWorld(
        drawn.pose,
        anchor.left.px.x,
        anchor.left.px.y,
        drawn.flip,
        this.jumpTilt,
        drawn.pivot,
      ),
      right: heroCellToWorld(
        drawn.pose,
        anchor.right.px.x,
        anchor.right.px.y,
        drawn.flip,
        this.jumpTilt,
        drawn.pivot,
      ),
    };
  }

  private drawGrokJumpEmbers(ctx: CanvasRenderingContext2D) {
    const drawn = this.grokJumpDrawPose();
    if (!drawn) return;
    const state = this.jumpFlameState();
    if (grokFlameMode(state) === "off") return;
    drawGrokFlameEmbers(
      ctx,
      drawn.pose,
      state,
      drawn.flip,
      this.jumpTilt,
      drawn.pivot,
      this.facing,
    );
  }

  private updateJumpPose(dt: number) {
    const vxAbs = Math.abs(this.pvx);
    if (this.grounded) {
      this.jumpVertical = vxAbs < 35;
    } else if (this.jumpVertical) {
      if (vxAbs >= 35) this.jumpVertical = false;
    } else if (vxAbs < 26) {
      this.jumpVertical = true;
    }

    const maxSpeed = (this.character === "grok" ? 280 : 300) * (1 + (this.passives.airMul - 1) * 0.4);
    const maxTilt = ((this.character === "grok" ? 20 : 9) * Math.PI) / 180;
    let target = 0;
    if (!this.grounded && vxAbs >= 35) {
      const span = Math.max(1, maxSpeed - 35);
      const amount = Math.min(1, (vxAbs - 35) / span);
      target = Math.sign(this.pvx || this.facing) * maxTilt * amount;
    }
    const k = this.grounded ? 16 : 11;
    this.jumpTilt += (target - this.jumpTilt) * (1 - Math.exp(-k * dt));
    if (this.grounded && Math.abs(this.jumpTilt) < 0.0015) this.jumpTilt = 0;
  }

  private drawShieldAura(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    const pulse = 1 + Math.sin(this.time * 10) * 0.06;
    const r = 48 * pulse;
    ctx.save();
    // Magenta outer ring
    ctx.strokeStyle = "rgba(255,43,214,0.85)";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#ff2bd6";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.stroke();
    // Cyan inner ring
    ctx.strokeStyle = "rgba(0,240,255,0.9)";
    ctx.shadowColor = "#00f0ff";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
    ctx.stroke();
    // Soft fill
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, r + 6);
    g.addColorStop(0, "rgba(0,240,255,0.12)");
    g.addColorStop(0.55, "rgba(255,43,214,0.1)");
    g.addColorStop(1, "rgba(0,240,255,0)");
    ctx.fillStyle = g;
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
    ctx.fill();
    // Orbit sparks
    for (let i = 0; i < 6; i++) {
      const a = this.time * 4 + (i * Math.PI) / 3;
      const sx = cx + Math.cos(a) * r;
      const sy = cy + Math.sin(a) * r;
      ctx.fillStyle = i % 2 === 0 ? "#00f0ff" : "#ff2bd6";
      ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
    }
    ctx.restore();
  }

  private isHeroHovering(): boolean {
    if (this.jetpacking) return true;
    return (
      this.character === "goblin" &&
      !this.grounded &&
      this.jumpHeld &&
      this.airJumpsUsed >= 1
    );
  }

  private isHeroDashing(): boolean {
    if (this.hurtPoseT > 0 || this.attackT > 0) return false;
    if (this.dashPoseT > 0) return true;
    if (!this.grounded) return false;
    if (Math.abs(this.platformRideVx) >= 150) return true;
    return Math.abs(this.pvx) > 320;
  }

  private currentHeroAction(): HeroAction {
    if (this.hurtPoseT > 0) return "hurt";
    if (this.attackT > 0) {
      if (this.grounded && Math.abs(this.pvx) <= 22) return "standShoot";
      return "shoot";
    }
    if (this.isHeroDashing()) return "dash";
    if (this.isHeroHovering()) return "hover";
    if (!this.grounded) return "jump";
    if (this.landPoseT > 0) return "jump";
    const spd = Math.abs(this.pvx);
    if (spd > 148) return "run";
    if (spd > 22) return "walk";
    return "idle";
  }

  private currentHeroSheet(): HTMLImageElement | HTMLCanvasElement | undefined {
    const ch = this.character;
    const action = this.currentHeroAction();
    if (action === "jump" && ch === "goblin" && this.jumpVertical) {
      const vertical = this.imgs.goblinJumpVertical;
      if (vertical) return vertical;
    }
    const key = heroImgKey(ch, action);
    const sheet = this.imgs[key];
    if (sheet) return sheet;
    if (action === "walk") return this.imgs[heroImgKey(ch, "run")] ?? this.imgs[heroImgKey(ch, "idle")];
    if (action === "standShoot") {
      return this.imgs[heroImgKey(ch, "shoot")] ?? this.imgs[ch === "grok" ? "grokAttack" : "goblinAttack"];
    }
    if (action === "shoot") {
      return this.imgs[ch === "grok" ? "grokAttack" : "goblinAttack"] ?? this.imgs[heroImgKey(ch, "run")];
    }
    if (action === "hover") return this.imgs[heroImgKey(ch, "jump")] ?? this.imgs[heroImgKey(ch, "idle")];
    if (action === "dash") return this.imgs[heroImgKey(ch, "run")] ?? this.imgs[heroImgKey(ch, "idle")];
    if (action === "hurt") return this.imgs[heroImgKey(ch, "idle")] ?? this.imgs[heroImgKey(ch, "run")];
    return this.imgs[heroImgKey(ch, "idle")] ?? this.imgs[heroImgKey(ch, "run")];
  }

  private updateHeroAnim(dt: number) {
    const sheetNow = this.currentHeroSheet();
    const usingCanon = !!sheetNow && this.heroActionSheets.has(sheetNow);
    if (!usingCanon) {
      if (this.hurtPoseT > 0) {
        this.frame = Math.min(3, Math.floor((1 - this.hurtPoseT / 0.38) * 4));
      } else if (this.attackT > 0) {
        this.frame = Math.min(3, Math.floor((1 - this.attackT / 0.22) * 4));
      } else if (!this.grounded) {
        this.frame = this.pvy < 0 ? 1 : 3;
      } else if (Math.abs(this.pvx) > 20) {
        this.frame = Math.floor(this.anim * 12) % 4;
      } else {
        this.frame = Math.floor(this.anim * 4) % 4;
      }
      return;
    }

    if (this.hurtPoseT > 0) {
      this.frame = Math.min(7, Math.floor((1 - this.hurtPoseT / 0.38) * 8));
      return;
    }

    if (this.attackT > 0) {
      this.shootAnim += dt;
      // Recoil cycle: stand-shoot stays planted; run-shoot keeps the stride sheet.
      const fps = this.currentHeroAction() === "standShoot" ? 16 : 18;
      this.frame = Math.floor(this.shootAnim * fps) % 8;
      return;
    }

    const action = this.currentHeroAction();
    if (action === "hover") {
      this.frame = Math.floor(this.anim * 10) % 8;
      return;
    }
    if (action === "dash") {
      this.frame = Math.floor(this.anim * 16) % 8;
      return;
    }

    if (!this.grounded) {
      if (this.airTime < 0.055) {
        this.frame = 0;
        return;
      }
      if (this.airTime < 0.11) {
        this.frame = 1;
        return;
      }
      const vyTh = 90;
      if (this.pvy < -vyTh) this.frame = this.pvy < -280 ? 2 : 3;
      else if (this.pvy > vyTh) this.frame = 5;
      else this.frame = 3;
      return;
    }

    if (this.landPoseT > 0) {
      this.frame = this.landPoseT > 0.08 ? 6 : 7;
      return;
    }

    const spd = Math.abs(this.pvx);
    if (spd > 22) {
      this.stride += spd * dt;
      const stridePx = spd > 148 ? 18 : 13;
      this.frame = Math.floor(this.stride / stridePx) % 8;
      return;
    }

    this.stride = 0;
    this.frame = Math.floor(this.anim * 6) % 8;
  }

  private heroMuzzlePoint(): { x: number; y: number } {
    const action = this.currentHeroAction();
    const muzzleAction: HeroAction = action === "standShoot" ? "standShoot" : "shoot";
    const sheet =
      this.imgs[heroImgKey(this.character, muzzleAction)] ??
      this.imgs[heroImgKey(this.character, "shoot")];
    if (sheet && this.heroActionSheets.has(sheet)) {
      const pose = heroDrawPose(this.px, this.py, PLAYER_W, PLAYER_H, this.landSquash, sheet);
      const muzzle = heroMuzzleWorld(this.character, this.facing, pose, muzzleAction);
      if (Math.abs(this.jumpTilt) < 1e-4) return muzzle;
      const jumpPose = heroDrawPose(
        this.px,
        this.py,
        PLAYER_W,
        PLAYER_H,
        this.landSquash,
        this.currentHeroSheet() ?? sheet,
      );
      const pivot = heroJumpPivot(this.character, this.frame, this.currentHeroAction());
      const originX = jumpPose.cellLeft + pivot.x * jumpPose.frameW * jumpPose.scale;
      const originY = jumpPose.cellTop + pivot.y * jumpPose.frameH * jumpPose.scale;
      const dx = muzzle.x - originX;
      const dy = muzzle.y - originY;
      const c = Math.cos(this.jumpTilt);
      const s = Math.sin(this.jumpTilt);
      return { x: originX + dx * c - dy * s, y: originY + dx * s + dy * c };
    }
    return {
      x: this.px + (this.facing > 0 ? PLAYER_W - 10 : 4),
      y: this.py + PLAYER_H * 0.42,
    };
  }

  private drawHeroSprite(
    ctx: CanvasRenderingContext2D,
    sheet: HTMLImageElement | HTMLCanvasElement | undefined,
    frame: number,
    x: number,
    y: number,
    dw: number,
    dh: number,
    flip: boolean,
    squash = 0,
    tilt = 0,
    flames = false,
  ) {
    if (sheet && this.heroActionSheets.has(sheet)) {
      const ready = sheet instanceof HTMLImageElement ? sheet.complete && sheet.naturalWidth > 0 : true;
      if (!ready) return;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      const pose = heroDrawPose(x, y, dw, dh, squash, sheet);
      const useTilt = Math.abs(tilt) > 1e-4 || flames;
      if (!useTilt) {
        drawHeroActionFrame(ctx, sheet, frame, pose, flip);
        return;
      }
      const pivot = heroJumpPivot(this.character, frame, this.currentHeroAction());
      ctx.save();
      applyHeroJumpTransform(ctx, pose, flip, tilt, pivot);
      if (flames) {
        drawGrokJumpFlamesLocal(ctx, pose, this.jumpFlameState());
      }
      drawHeroActionFrameLocal(ctx, sheet, frame, pose);
      ctx.restore();
      return;
    }
    this.drawSpriteSheet(ctx, sheet, frame, x, y, dw, dh, flip);
  }

  private updateCinematicFx(dt: number) {
    const pal = this.themePalette();
    const speed = Math.hypot(this.pvx, this.pvy);
    this.ghostAcc += dt;
    const wantGhost =
      this.jetpacking ||
      this.isHeroHovering() ||
      this.isHeroDashing() ||
      speed > 210 ||
      (!this.grounded && this.pvy > 260) ||
      this.overloadT > 0;
    if (wantGhost && this.ghostAcc > 0.03) {
      this.ghostAcc = 0;
      this.ghosts.push({
        x: this.px,
        y: this.py,
        frame: this.frame,
        facing: this.facing,
        life: this.jetpacking ? 0.26 : 0.2,
        max: this.jetpacking ? 0.26 : 0.2,
        air: !this.grounded,
        running: Math.abs(this.pvx) > 20,
        action: this.currentHeroAction(),
        jumpVertical: this.jumpVertical,
        tilt: this.jumpTilt,
      });
      if (this.ghosts.length > 12) this.ghosts.shift();
    }
    for (const g of this.ghosts) g.life -= dt;
    this.ghosts = this.ghosts.filter((g) => g.life > 0);

    // Ambient canyon air — cheap, camera-relative
    if (Math.random() < 0.42) {
      this.fx.ambient(
        this.camX + Math.random() * VIEW_W,
        this.camY + 20 + Math.random() * (VIEW_H * 0.82),
        Math.random() > 0.55 ? pal.neon : this.character === "grok" ? "#00f0ff" : "#39ff9a",
      );
    }
    const theme = this.level?.theme ?? "dunes";
    if ((theme === "dunes" || theme === "storm" || theme === "spikes") && Math.random() < 0.18) {
      this.fx.ember(
        this.camX + Math.random() * VIEW_W,
        this.camY + VIEW_H * 0.55 + Math.random() * VIEW_H * 0.35,
        theme === "spikes" ? "#ff4466" : "#ff9f43",
      );
    }
  }

  private drawHeroCinematic(ctx: CanvasRenderingContext2D) {
    const pal = this.themePalette();
    const accent = this.character === "grok" ? "#00f0ff" : "#39ff9a";
    const cx = this.px + PLAYER_W * 0.5;
    const feetY = this.py + PLAYER_H;
    const squash = this.landSquash;
    const dw = PLAYER_W * (1 + squash * 0.28);
    const dh = PLAYER_H * (1 - squash * 0.34);
    const dx = (this.grounded ? Math.round(this.px) : this.px) - (dw - PLAYER_W) * 0.5;
    const dy = (this.grounded ? Math.round(this.py) : this.py) + (PLAYER_H - dh);

    // Contact shadow — grounds the sprite on platforms
    ctx.save();
    ctx.globalAlpha = this.grounded ? 0.38 : Math.max(0.08, 0.28 - Math.min(0.2, Math.abs(this.pvy) / 1400));
    ctx.fillStyle = "rgba(4,0,12,0.75)";
    ctx.beginPath();
    ctx.ellipse(cx, feetY - 2, 26 + squash * 16, 7 + squash * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Landing shock ring
    if (this.landRing > 0.02) {
      const t = 1 - this.landRing;
      ctx.save();
      ctx.globalAlpha = this.landRing * 0.7;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.ellipse(cx, feetY - 1, 18 + t * 54, 6 + t * 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = pal.neon;
      ctx.globalAlpha = this.landRing * 0.35;
      ctx.beginPath();
      ctx.ellipse(cx, feetY - 1, 10 + t * 78, 4 + t * 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Motion ghosts
    for (const g of this.ghosts) {
      const a = Math.max(0, g.life / g.max);
      const sheet =
        g.action === "jump" && this.character === "goblin" && g.jumpVertical
          ? (this.imgs.goblinJumpVertical ?? this.imgs[heroImgKey(this.character, "jump")])
          : (this.imgs[heroImgKey(this.character, g.action)] ??
            (g.action === "hover"
              ? this.imgs[heroImgKey(this.character, "jump")]
              : g.action === "dash"
                ? this.imgs[heroImgKey(this.character, "run")]
                : undefined) ??
            (g.air
              ? this.imgs[heroImgKey(this.character, "jump")]
              : g.running
                ? this.imgs[heroImgKey(this.character, "run")]
                : this.imgs[heroImgKey(this.character, "idle")]));
      ctx.save();
      ctx.globalAlpha = a * 0.38;
      ctx.globalCompositeOperation = "lighter";
      this.drawHeroSprite(
        ctx,
        sheet,
        g.frame,
        g.x,
        g.y,
        PLAYER_W,
        PLAYER_H,
        g.facing < 0,
        0,
        g.tilt,
      );
      ctx.restore();
    }

    // Theme rim halo behind hero
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const halo = ctx.createRadialGradient(cx, this.py + PLAYER_H * 0.48, 6, cx, this.py + PLAYER_H * 0.5, 52);
    halo.addColorStop(0, accent + "55");
    halo.addColorStop(0.45, pal.neon + "22");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(cx, this.py + PLAYER_H * 0.5, 46, 50, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (this.hurtFlash <= 0 || Math.floor(this.time * 20) % 2 === 0) {
      const actionNow = this.currentHeroAction();
      const jumping =
        actionNow === "jump" || actionNow === "hover" || Math.abs(this.jumpTilt) > 0.001;
      ctx.save();
      if (this.gravFlip) {
        const icx = dx + dw * 0.5;
        const icy = dy + dh * 0.5;
        ctx.translate(icx, icy);
        ctx.scale(1, -1);
        ctx.translate(-icx, -icy);
      }
      this.drawHeroSprite(
        ctx,
        this.currentHeroSheet(),
        this.frame,
        dx,
        dy,
        dw,
        dh,
        this.facing < 0,
        0,
        jumping ? this.jumpTilt : 0,
        jumping && !this.gravFlip,
      );
      ctx.restore();
      if (this.gravFlip) {
        ctx.save();
        ctx.strokeStyle = "#ff2a85";
        ctx.shadowColor = "#ff2a85";
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx - 14, this.py + 6, 10, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 14, this.py + 6, 10, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Muzzle flash cone
    if (this.muzzleFlash > 0.04) {
      const muzzle = this.heroMuzzlePoint();
      const mx = muzzle.x;
      const my = muzzle.y;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = Math.min(1, this.muzzleFlash);
      ctx.translate(mx, my);
      ctx.scale(this.facing, 1);
      const fg = ctx.createLinearGradient(0, 0, 42, 0);
      fg.addColorStop(0, "#ffffff");
      fg.addColorStop(0.25, this.muzzleColor);
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(38, -14 * this.muzzleFlash);
      ctx.lineTo(46, 0);
      ctx.lineTo(38, 14 * this.muzzleFlash);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(2, 0, 5 + this.muzzleFlash * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawSpriteSheet(
    ctx: CanvasRenderingContext2D,
    img: CanvasImageSource | undefined,
    frame: number,
    x: number, y: number, dw: number, dh: number,
    flip: boolean,
  ) {
    const readyImg =
      img instanceof HTMLImageElement ? img.complete && img.naturalWidth > 0 : !!img;
    if (!img || !readyImg) {
      ctx.save();
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 8, y + 4, dw - 16, dh - 8);
      ctx.restore();
      return;
    }
    const boxes = this.frameBoxes.get(img);
    const cols = 2, rows = 2;
    const iw = img instanceof HTMLImageElement ? img.naturalWidth || img.width : (img as HTMLCanvasElement).width;
    const ih = img instanceof HTMLImageElement ? img.naturalHeight || img.height : (img as HTMLCanvasElement).height;
    const fw = iw / cols, fh = ih / rows;
    const col = frame % cols;
    const row = Math.floor(frame / cols) % rows;
    const box = boxes?.[frame % (cols * rows)];
    const sx = box ? box.sx : col * fw;
    const sy = box ? box.sy : row * fh;
    const sw = box ? box.sw : fw;
    const sh = box ? box.sh : fh;
    const scale = Math.min(dw / sw, dh / sh);
    const outW = sw * scale, outH = sh * scale;
    const ox = x + (dw - outW) * 0.5;
    const oy = y + (dh - outH);
    ctx.save();
    if (flip) {
      ctx.translate(ox + outW, oy);
      ctx.scale(-1, 1);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
    } else {
      ctx.drawImage(img, sx, sy, sw, sh, ox, oy, outW, outH);
    }
    ctx.restore();
  }

  private exposeControlsTest() {
    if (typeof window === "undefined") return;
    window.__controlsTest = {
      getYaw: () => 0,
      getSpeed: () => Math.abs(this.pvx),
      getX: () => this.px,
      getY: () => this.py,
      getJet: () => this.jetpacking,
      getFacing: () => this.facing,
      getGrounded: () => this.grounded,
      getAction: () => this.currentHeroAction(),
      getFrame: () => this.frame,
      getCharacter: () => this.character,
      getVx: () => this.pvx,
      getVy: () => this.pvy,
      getJumpTilt: () => this.jumpTilt,
      getJumpVertical: () => this.jumpVertical,
      getWeapon: () => this.weapon,
      getCheckpoint: () => this.checkpointId,
      die: () => this.killPlayer(),
      win: () => {
        this.bossGoalOpen = true;
        this.won = true;
        this.pvx = 0;
        this.pvy = 0;
        this.cbs.onScreen("win");
        this.emitHud();
      },
      respawn: () => this.restartFromCheckpoint(),
      armCheckpoint: () => {
        const cp = this.platforms.find((p) => p.kind === "checkpoint");
        if (!cp) throw new Error("no checkpoint");
        cp.active = true;
        this.checkpointId = cp.id ?? "cp";
        this.rememberCheckpoint(cp);
        return {
          id: this.checkpointId,
          spawnX: this.spawnX,
          spawnY: this.spawnY,
          platY: cp.y,
        };
      },
      poseWaveC: (kind = "warpPortal") => {
        const plat = this.platforms.find((p) => p.kind === kind);
        if (!plat) throw new Error("no " + kind);
        this.px = plat.x + plat.w * 0.5 - PLAYER_W * 0.5;
        this.py = surfaceY(plat, this.px + PLAYER_W * 0.5) - PLAYER_H;
        this.pvx = 0;
        this.pvy = 0;
        this.grounded = true;
        this.gravFlip = false;
        this.warpCd = WARP_COOLDOWN;
        const partner = findPortalPartner(this.platforms, plat);
        const toward = partner && partner.x >= plat.x ? 1 : -1;
        this.camX = Math.max(
          0,
          Math.min(Math.max(0, this.level.width - VIEW_W), this.px - VIEW_W * (toward > 0 ? 0.22 : 0.62)),
        );
        this.camY = plat.y - 300;
        this.paused = true;
        return {
          x: plat.x,
          y: plat.y,
          kind,
          feet: this.py + PLAYER_H,
          surf: surfaceY(plat, this.px + PLAYER_W * 0.5),
        };
      },
      armWarp: () => {
        this.warpCd = 0;
        this.paused = false;
        return { warpCd: this.warpCd, x: this.px, y: this.py };
      },
      frameCam: (x: number, y: number) => {
        this.camX = Math.max(0, Math.min(Math.max(0, this.level.width - VIEW_W), x - VIEW_W * 0.42));
        this.camY = y - VIEW_H * 0.42;
        const maxCamY = this.level.height - VIEW_H;
        const minCamY = Math.min(0, maxCamY);
        this.camY = Math.max(minCamY, Math.min(maxCamY, this.camY));
        this.paused = true;
        return { camX: this.camX, camY: this.camY };
      },
      poseWaveB: (kind: string) => {
        const plat = this.platforms.find((p) => p.kind === kind);
        if (!plat) throw new Error("no " + kind);
        if (kind === "polarityBelt") plat.flipT = 0;
        if (kind === "thermalGeyser") {
          plat.cycleT = 0;
          plat.y = plat.restY ?? plat.originY ?? plat.y;
        }
        if (kind === "seesawCrane") plat.tilt = 0.12;
        if (kind === "droneBarge") plat.tilt = 0.04;
        if (kind === "gravityCatwalk" && plat.ceiling) {
          this.px = plat.x + plat.w * 0.5 - PLAYER_W * 0.5;
          this.attachFlip(plat);
        } else {
          this.px = plat.x + plat.w * 0.5 - PLAYER_W * 0.5;
          this.py = surfaceY(plat, this.px + PLAYER_W * 0.5) - PLAYER_H;
          this.pvx = 0;
          this.pvy = 0;
          this.grounded = true;
          this.gravFlip = false;
        }
        this.camX = Math.max(0, this.px - 70);
        this.camY = this.py - 300;
        this.paused = true;
        return {
          x: plat.x,
          y: plat.y,
          kind,
          feet: this.py + PLAYER_H,
          surf: surfaceY(plat, this.px + PLAYER_W * 0.5),
        };
      },
      poseWaveA: (kind: string) => {
        const plat = this.platforms.find((p) => p.kind === kind);
        if (!plat) throw new Error("no " + kind);
        if (kind === "prismBounce") {
          plat.charge = 2;
          plat.chargeTimer = 6.5;
        }
        if (kind === "honeyGlaze") plat.caramel = 8;
        if (kind === "holoBridge") plat.solidT = 5.5;
        if (kind === "zipCable") {
          this.grindId = this.platforms.indexOf(plat);
          this.grindT = 0.42;
          this.grindDir = 1;
          this.followZip(0);
        } else {
          this.px = plat.x + plat.w * 0.5 - PLAYER_W * 0.5;
          this.py = waveASurfaceY(plat, this.px + PLAYER_W * 0.5) - PLAYER_H;
          this.pvx = 0;
          this.pvy = 0;
          this.grounded = true;
        }
        this.camX = Math.max(0, this.px - 70);
        this.camY = this.py - 300;
        this.paused = true;
        return { x: plat.x, y: plat.y, kind };
      },
      standOnSpring: () => {
        const sp = this.platforms.find((p) => p.kind === "spring");
        if (!sp) throw new Error("no spring");
        this.px = sp.x + sp.w * 0.5 - PLAYER_W * 0.5;
        this.py = sp.y - PLAYER_H - 4;
        this.pvx = 0;
        this.pvy = 220;
        this.grounded = false;
        this.springLock = 0;
        this.jetpacking = false;
        this.airJumpsUsed = 0;
        return { x: this.px, y: this.py, springY: sp.y };
      },
      goToSeed: () => {
        const s = this.powerSeeds.find((p) => !p.collected);
        if (!s) throw new Error("no seed");
        this.px = s.x + s.w * 0.5 - PLAYER_W * 0.5;
        this.py = s.y + s.h + 8;
        this.pvx = 0;
        this.pvy = 0;
        this.camX = Math.max(0, this.px - VIEW_W * 0.4);
        this.camY = this.py - VIEW_H * 0.5;
        return { x: s.x, y: s.y, w: s.w, h: s.h, kind: s.kind };
      },
      lookAt: (x: number, y: number) => {
        this.px = x - PLAYER_W * 0.5;
        this.py = y - PLAYER_H;
        this.pvx = 0;
        this.pvy = 0;
        this.camX = Math.max(0, Math.min(Math.max(0, this.level.width - VIEW_W), x - VIEW_W * 0.42));
        this.camY = y - VIEW_H * 0.62;
        const maxCamY = this.level.height - VIEW_H;
        const minCamY = Math.min(0, maxCamY);
        this.camY = Math.max(minCamY, Math.min(maxCamY, this.camY));
        return { x: this.px, y: this.py, camX: this.camX, camY: this.camY };
      },
      nudgeCam: (dx: number, dy: number) => {
        this.camX = Math.max(0, this.camX + dx);
        this.camY = this.camY + dy;
        return { camX: this.camX, camY: this.camY };
      },
      wound: () => {
        this.health = Math.max(1, this.health - 45);
      },
      tapHeat: () => this.tapHeat(),
      poseStomp: () => {
        const bird = this.birds.find((b) => !b.dead);
        if (!bird) throw new Error("no bird");
        this.px = bird.x + bird.w * 0.5 - PLAYER_W * 0.5;
        this.py = bird.y - PLAYER_H + 18;
        this.pvx = 0;
        this.pvy = 260;
        this.grounded = false;
        this.invuln = 0;
        this.camX = Math.max(0, this.px - VIEW_W * 0.4);
        this.camY = this.py - VIEW_H * 0.45;
        return { birdHp: bird.hp, py: this.py, pvy: this.pvy };
      },
      incomingShot: () => {
        this.lasers.push({
          x: this.px + 90,
          y: this.py + 28,
          w: 14,
          h: 14,
          vx: -280,
          vy: 0,
          life: 1.4,
          dmg: 8,
          color: "#ff4466",
          fromPlayer: false,
          ownerId: this.birds.find((b) => !b.dead)?.uid,
        });
        return { px: this.px, py: this.py };
      },
      combat: () => ({
        heat: this.heat,
        heatCombo: this.heatCombo,
        heatMul: heatMultiplier(this.heatCombo),
        overdriveT: this.overdriveT,
        hitstopFrames: this.hitstopFrames,
        pops: this.pops.length,
        shieldAge: this.shieldAge,
      }),
      snapshot: () => ({
        checkpoints: this.platforms
          .filter((p) => p.kind === "checkpoint")
          .map((p) => ({ id: p.id, x: p.x, y: p.y, w: p.w, h: p.h, base: p.y + p.h })),
        seed: this.chaosGem
          ? { x: this.chaosGem.x, y: this.chaosGem.y, id: this.chaosGem.id }
          : null,
        birds: this.birds.filter((b) => !b.dead).map((b) => ({ kind: b.kind, x: b.x, y: b.y, hp: b.hp, stun: b.stun ?? 0 })),
        pads: this.supplyPads.map((p) => ({ kind: p.kind, x: p.x, y: p.y, ready: p.ready })),
        coins: this.coins.filter((c) => !c.collected).slice(0, 4).map((c) => ({ x: c.x, y: c.y })),
      }),
      setKeys: (codes: string[]) => input.setKeys(codes),
      assertLeft: () => this.facing < 0 || this.pvx < 0,
      assertRight: () => this.facing > 0 || this.pvx > 0,
    };
  }
}

declare global {
  interface Window {
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      getX: () => number;
      getY: () => number;
      getJet: () => boolean;
      getFacing: () => number;
      getGrounded: () => boolean;
      getAction: () => HeroAction;
      getFrame: () => number;
      getCharacter: () => CharacterId;
      getVx: () => number;
      getVy: () => number;
      getJumpTilt: () => number;
      getJumpVertical: () => boolean;
      getWeapon: () => string;
      getCheckpoint: () => string | null;
      die: () => void;
      win: () => void;
      respawn: () => void;
      armCheckpoint: () => { id: string | null; spawnX: number; spawnY: number; platY: number };
      poseWaveA: (kind: string) => { x: number; y: number; kind: string };
      poseWaveB: (kind: string) => { x: number; y: number; kind: string; feet: number; surf: number };
      poseWaveC: (kind?: string) => { x: number; y: number; kind: string; feet: number; surf: number };
      armWarp: () => { warpCd: number; x: number; y: number };
      frameCam: (x: number, y: number) => { camX: number; camY: number };
      standOnSpring: () => { x: number; y: number; springY: number };
      goToSeed: () => { x: number; y: number; w: number; h: number; kind: string };
      lookAt: (x: number, y: number) => { x: number; y: number; camX: number; camY: number };
      snapshot: () => {
        checkpoints: { id?: string; x: number; y: number; w: number; h: number; base: number }[];
        seed: { x: number; y: number; id: string } | null;
        birds: { kind?: string; x: number; y: number; hp?: number; stun?: number }[];
        pads: { kind: string; x: number; y: number; ready: boolean }[];
        coins: { x: number; y: number }[];
      };
      nudgeCam: (dx: number, dy: number) => { camX: number; camY: number };
      wound: () => void;
      tapHeat: () => void;
      poseStomp: () => { birdHp: number; py: number; pvy: number };
      incomingShot: () => { px: number; py: number };
      combat: () => {
        heat: number;
        heatCombo: number;
        heatMul: number;
        overdriveT: number;
        hitstopFrames: number;
        pops: number;
        shieldAge: number;
      };
      setKeys: (codes: string[]) => void;
      assertLeft: () => boolean;
      assertRight: () => boolean;
    };
  }
}
