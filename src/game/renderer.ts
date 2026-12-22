/**
 * Cel-shaded neon synthwave drawing for Wave A Platform Lab pieces.
 * Collision stays the AABB; extra glow / rings / pylons are visual only.
 */
import type { Platform } from "./types";
import {
  EQ_BPM,
  HOLO_FLICKER,
  WAVE_A_CYAN,
  WAVE_A_GOLD,
  WAVE_A_INK,
  WAVE_A_LIME,
  WAVE_A_MAGENTA,
  eqWave,
  holoFlicker,
  holoSolid,
  honeyCaramelized,
  isHoneyWall,
  zipPoint,
} from "./waveA";

function inkStroke(ctx: CanvasRenderingContext2D, width = 3) {
  ctx.strokeStyle = WAVE_A_INK;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
}

/** Stroke fully inside the collision box so the outer ink edge sits on x/y/w/h. */
function inkRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  width = 3,
) {
  inkStroke(ctx, width);
  ctx.strokeRect(x + width * 0.5, y + width * 0.5, Math.max(0, w - width), Math.max(0, h - width));
}

export function drawWaveAPlatform(
  ctx: CanvasRenderingContext2D,
  p: Platform,
  time: number,
): boolean {
  switch (p.kind) {
    case "prismBounce":
      drawPrismBounce(ctx, p, time);
      return true;
    case "honeyGlaze":
      drawHoneyGlaze(ctx, p, time);
      return true;
    case "zipCable":
      drawZipCable(ctx, p, time);
      return true;
    case "eqBar":
      drawEqBar(ctx, p, time);
      return true;
    case "mirrorSlab":
      drawMirrorSlab(ctx, p, time);
      return true;
    case "holoBridge":
      drawHoloBridge(ctx, p, time);
      return true;
    default:
      return false;
  }
}

function drawPrismBounce(ctx: CanvasRenderingContext2D, p: Platform, time: number) {
  const charge = Math.max(0, Math.min(2, p.charge ?? 0));
  const flash = (p.timer ?? 0) > 0;
  const cx = p.x + p.w * 0.5;
  const deckH = Math.max(10, Math.min(14, p.h));
  ctx.save();

  // Dark steel base sits under the standable deck.
  ctx.fillStyle = "#141820";
  ctx.fillRect(p.x, p.y + deckH - 2, p.w, Math.max(8, p.h - deckH + 6));
  ctx.fillStyle = "#2a3340";
  ctx.fillRect(p.x + 4, p.y + deckH + 2, p.w - 8, Math.max(4, p.h - deckH));
  inkRect(ctx, p.x, p.y + deckH - 2, p.w, Math.max(8, p.h - deckH + 6), 3);

  // Flat-topped bounce rail: glowing deck top is exactly collision y, full width.
  const crystal = charge >= 2 ? WAVE_A_MAGENTA : charge >= 1 ? WAVE_A_CYAN : "#3a6a88";
  ctx.shadowColor = crystal;
  ctx.shadowBlur = flash ? 22 : 10 + charge * 6;
  ctx.fillStyle = crystal;
  ctx.fillRect(p.x, p.y, p.w, deckH);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(255,255,255,0.38)";
  ctx.fillRect(p.x + 4, p.y + 2, p.w - 8, 3);
  // Side bevels stay below the standable top so edge standing stays flush.
  ctx.fillStyle = "rgba(30,10,40,0.35)";
  ctx.fillRect(p.x, p.y + deckH - 3, p.w, 3);
  inkRect(ctx, p.x, p.y, p.w, deckH, 3);

  // Charge rings float above the deck, never through the stand surface.
  for (let i = 0; i < 2; i++) {
    const on = charge > i;
    const ry = p.y - 18 - i * 16;
    const pulse = 0.7 + Math.sin(time * (on ? 8 : 2) + i) * 0.3;
    ctx.beginPath();
    ctx.ellipse(cx, ry, p.w * (0.28 + i * 0.1) * pulse, 6 + i * 2, 0, 0, Math.PI * 2);
    ctx.strokeStyle = on ? (i === 1 ? WAVE_A_MAGENTA : WAVE_A_CYAN) : "rgba(80,90,110,0.45)";
    ctx.lineWidth = on ? 3 : 1.5;
    ctx.shadowColor = on ? ctx.strokeStyle : "transparent";
    ctx.shadowBlur = on ? 12 : 0;
    ctx.stroke();
  }

  if (charge >= 2) {
    ctx.shadowBlur = 0;
    for (let s = 0; s < 5; s++) {
      const a = time * 9 + s * 1.3;
      const sx = cx + Math.cos(a) * (10 + s * 3);
      const sy = p.y - 28 + Math.sin(a * 1.7) * 8;
      ctx.fillStyle = s % 2 ? WAVE_A_GOLD : WAVE_A_MAGENTA;
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
  ctx.restore();
}

function drawHoneyGlaze(ctx: CanvasRenderingContext2D, p: Platform, time: number) {
  const hot = honeyCaramelized(p);
  const wall = isHoneyWall(p);
  ctx.save();

  if (wall) {
    const g = ctx.createLinearGradient(p.x, p.y, p.x + p.w, p.y);
    g.addColorStop(0, hot ? "#ff9a2a" : WAVE_A_GOLD);
    g.addColorStop(0.55, hot ? "#ff6a18" : "#f5a623");
    g.addColorStop(1, hot ? "#c43a10" : "#c47818");
    ctx.fillStyle = g;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    inkRect(ctx, p.x, p.y, p.w, p.h, 3);
    ctx.fillStyle = hot ? "#ffb347" : "#ffe08a";
    for (let i = 0; i < Math.max(2, Math.floor(p.h / 28)); i++) {
      const dy = p.y + 12 + i * 28 + Math.sin(time * 2 + i) * 3;
      ctx.beginPath();
      ctx.ellipse(p.x + p.w * 0.5, dy, Math.min(p.w * 0.28, p.w * 0.5 - 3), 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const bodyH = Math.max(p.h, 16);
    ctx.fillStyle = "#8a4a22";
    ctx.fillRect(p.x, p.y, p.w, bodyH);
    const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + 14);
    g.addColorStop(0, hot ? "#ffb347" : "#ffe08a");
    g.addColorStop(0.45, hot ? "#ff7a22" : WAVE_A_GOLD);
    g.addColorStop(1, hot ? "#d24a12" : "#f5a623");
    ctx.fillStyle = g;
    ctx.fillRect(p.x, p.y, p.w, Math.min(14, bodyH));
    inkRect(ctx, p.x, p.y, p.w, bodyH, 3);

    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x, p.y, p.w, bodyH);
    ctx.clip();
    ctx.fillStyle = hot ? "rgba(255,180,70,0.9)" : "rgba(255,224,138,0.92)";
    const drips = Math.max(2, Math.floor(p.w / 22));
    for (let i = 0; i < drips; i++) {
      const dx = p.x + 10 + i * (p.w / drips);
      const len = 8 + ((i * 7) % 10) + Math.sin(time * 1.6 + i) * 2;
      ctx.beginPath();
      ctx.moveTo(dx, p.y + 10);
      ctx.quadraticCurveTo(dx + 5, p.y + 10 + len, dx, p.y + 12 + len);
      ctx.quadraticCurveTo(dx - 5, p.y + 10 + len, dx, p.y + 10);
      ctx.fill();
    }
    if (hot) {
      ctx.fillStyle = WAVE_A_GOLD;
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      const dir = p.dir ?? 1;
      ctx.fillText(dir > 0 ? ">>>" : "<<<", p.x + p.w * 0.5, p.y + 12);
    } else {
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(p.x + 6, p.y + 3, p.w * 0.35, 3);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawZipCable(ctx: CanvasRenderingContext2D, p: Platform, time: number) {
  const x1 = p.x1 ?? p.x;
  const y1 = p.y1 ?? p.y;
  const x2 = p.x2 ?? p.x + p.w;
  const y2 = p.y2 ?? p.y;
  ctx.save();

  const pylon = (x: number, y: number) => {
    // Cap center sits on the cable endpoint so the post lines up with x1/y1 and x2/y2.
    ctx.fillStyle = "#1a2230";
    ctx.fillRect(x - 7, y, 14, 78);
    ctx.fillStyle = "#2a3340";
    ctx.fillRect(x - 4, y + 6, 8, 66);
    inkRect(ctx, x - 7, y, 14, 78, 3);
    ctx.fillStyle = WAVE_A_GOLD;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = WAVE_A_INK;
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  pylon(x1, y1);
  pylon(x2, y2);

  // Ride line is the top of the gold cable; cyan core sits just under it.
  ctx.shadowColor = WAVE_A_CYAN;
  ctx.shadowBlur = 14;
  ctx.strokeStyle = WAVE_A_GOLD;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x1, y1 + 2);
  ctx.lineTo(x2, y2 + 2);
  ctx.stroke();
  ctx.strokeStyle = WAVE_A_CYAN;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x1, y1 + 2);
  ctx.lineTo(x2, y2 + 2);
  ctx.stroke();

  // Traveling voltage bead
  const t = (time * 0.55) % 1;
  const bead = zipPoint(p, t);
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = WAVE_A_CYAN;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(bead.x, bead.y + 2, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEqBar(ctx: CanvasRenderingContext2D, p: Platform, time: number) {
  const pal = [WAVE_A_CYAN, WAVE_A_MAGENTA, WAVE_A_LIME, WAVE_A_GOLD];
  const col = pal[Math.abs(Math.floor((p.phase ?? 0) * 3)) % pal.length]!;
  const minH = p.minH ?? 36;
  const maxH = p.maxH ?? Math.max(minH + 40, p.h);
  // Collision top/height are authoritative — draw from the live AABB, not a second wave sample.
  const top = p.y;
  const h = p.h;
  const base = top + h;
  const wave = eqWave(time, p.phase ?? 0, p.bpm ?? EQ_BPM);
  ctx.save();

  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = col + "88";
  ctx.lineWidth = 1.5;
  const previewTop = (p.originY ?? p.y) - (maxH - minH);
  ctx.strokeRect(p.x, previewTop, p.w, maxH);
  ctx.setLineDash([]);

  ctx.fillStyle = "#1a1224";
  ctx.fillRect(p.x, top, p.w, h);
  const segs = Math.max(3, Math.floor(h / 14));
  for (let i = 0; i < segs; i++) {
    const sy = base - ((i + 1) * h) / segs;
    const lit = i / segs < wave + 0.08;
    ctx.fillStyle = lit ? col : "#1a1224";
    ctx.globalAlpha = lit ? 0.92 : 0.55;
    ctx.fillRect(p.x + 3, sy + 1, p.w - 6, Math.max(2, h / segs - 2));
  }
  ctx.globalAlpha = 1;
  // Solid neon cap whose top edge is exactly the standable collision y.
  ctx.fillStyle = col;
  ctx.fillRect(p.x, top, p.w, 6);
  inkRect(ctx, p.x, top, p.w, h, 3);

  const beat = 0.55 + Math.sin(time * ((p.bpm ?? EQ_BPM) / 60) * Math.PI * 2) * 0.45;
  ctx.beginPath();
  ctx.ellipse(p.x + p.w * 0.5, base + 4, p.w * 0.42 * beat, 6, 0, 0, Math.PI * 2);
  ctx.strokeStyle = col;
  ctx.shadowColor = col;
  ctx.shadowBlur = 12;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawMirrorSlab(ctx: CanvasRenderingContext2D, p: Platform, time: number) {
  const up = (p.reflect ?? 1) >= 0;
  const railH = 8;
  ctx.save();

  // Flat standable pedestal: top rail is level with collision y across the full width.
  ctx.fillStyle = "#163848";
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = "#d8fbff";
  ctx.fillRect(p.x, p.y, p.w, railH);

  // Angled reflective crystal sits recessed under the rail so feet stay flush.
  ctx.save();
  ctx.beginPath();
  ctx.rect(p.x + 3, p.y + railH, p.w - 6, Math.max(4, p.h - railH - 3));
  ctx.clip();
  ctx.beginPath();
  if (up) {
    ctx.moveTo(p.x + 4, p.y + p.h - 4);
    ctx.lineTo(p.x + 4, p.y + railH + 10);
    ctx.lineTo(p.x + p.w - 4, p.y + railH + 2);
    ctx.lineTo(p.x + p.w - 4, p.y + p.h - 4);
  } else {
    ctx.moveTo(p.x + 4, p.y + railH + 2);
    ctx.lineTo(p.x + p.w - 4, p.y + railH + 10);
    ctx.lineTo(p.x + p.w - 4, p.y + p.h - 4);
    ctx.lineTo(p.x + 4, p.y + p.h - 4);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(p.x, p.y, p.x + p.w, p.y + p.h);
  g.addColorStop(0, "#e8ffff");
  g.addColorStop(0.45, "#7ef9ff");
  g.addColorStop(1, "#1a6a88");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();

  ctx.globalAlpha = 0.5 + Math.sin(time * 3) * 0.15;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.x + 8, p.y + 3);
  ctx.lineTo(p.x + p.w - 8, p.y + 3);
  ctx.stroke();
  ctx.globalAlpha = 1;
  inkRect(ctx, p.x, p.y, p.w, p.h, 3);
  ctx.restore();
}

function drawHoloBridge(ctx: CanvasRenderingContext2D, p: Platform, time: number) {
  const solid = holoSolid(p);
  const flicker = holoFlicker(p);
  ctx.save();
  if (!solid) {
    ctx.globalAlpha = 0.38 + Math.sin(time * 4) * 0.08;
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = WAVE_A_CYAN;
    ctx.lineWidth = 2;
    ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(0,240,255,0.08)";
    ctx.fillRect(p.x, p.y, p.w, p.h);
  } else {
    const fade = flicker ? 0.45 + Math.sin(time * 28) * 0.35 : 0.92;
    ctx.globalAlpha = fade;
    const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    g.addColorStop(0, "rgba(220,255,255,0.95)");
    g.addColorStop(1, "rgba(0,200,240,0.62)");
    ctx.fillStyle = g;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.shadowColor = WAVE_A_CYAN;
    ctx.shadowBlur = 16;
    inkRect(ctx, p.x, p.y, p.w, p.h, 3);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = WAVE_A_CYAN;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(p.x + 4, p.y + 4, Math.max(0, p.w - 8), Math.max(0, p.h - 8));
    if ((p.solidT ?? 0) > HOLO_FLICKER && (p.timer ?? 0) > 0) {
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(p.x + 8 + i * (p.w / 6), p.y + 2, 3, 5);
      }
    }
  }
  // Emitter posts sit on the collision left/right edges, tops flush with y.
  ctx.globalAlpha = 1;
  ctx.fillStyle = WAVE_A_INK;
  ctx.fillRect(p.x, p.y, 5, p.h);
  ctx.fillRect(p.x + p.w - 5, p.y, 5, p.h);
  ctx.fillStyle = WAVE_A_CYAN;
  ctx.fillRect(p.x + 1, p.y, 3, 4);
  ctx.fillRect(p.x + p.w - 4, p.y, 3, 4);
  ctx.restore();
}
