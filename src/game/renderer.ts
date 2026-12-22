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
  const baseY = p.y + p.h;
  ctx.save();

  // Dark steel base
  ctx.fillStyle = "#141820";
  ctx.fillRect(p.x, p.y + p.h * 0.42, p.w, p.h * 0.58);
  ctx.fillStyle = "#2a3340";
  ctx.fillRect(p.x + 3, p.y + p.h * 0.5, p.w - 6, p.h * 0.28);
  inkStroke(ctx, 3);
  ctx.strokeRect(p.x, p.y + p.h * 0.42, p.w, p.h * 0.58);

  // Crystal pad
  const crystal = charge >= 2 ? WAVE_A_MAGENTA : charge >= 1 ? WAVE_A_CYAN : "#3a6a88";
  ctx.shadowColor = crystal;
  ctx.shadowBlur = flash ? 22 : 10 + charge * 6;
  ctx.fillStyle = crystal;
  ctx.beginPath();
  ctx.moveTo(p.x + 6, p.y + p.h * 0.5);
  ctx.lineTo(cx, p.y - 4);
  ctx.lineTo(p.x + p.w - 6, p.y + p.h * 0.5);
  ctx.closePath();
  ctx.fill();
  inkStroke(ctx, 3);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Facet highlight
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.moveTo(cx - 6, p.y + 8);
  ctx.lineTo(cx, p.y);
  ctx.lineTo(cx + 4, p.y + 10);
  ctx.closePath();
  ctx.fill();

  // Charge rings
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

  ctx.fillStyle = WAVE_A_INK;
  ctx.fillRect(p.x + 4, baseY - 4, p.w - 8, 3);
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
    inkStroke(ctx, 3);
    ctx.strokeRect(p.x, p.y, p.w, p.h);
    // Drips
    ctx.fillStyle = hot ? "#ffb347" : "#ffe08a";
    for (let i = 0; i < Math.max(2, Math.floor(p.h / 28)); i++) {
      const dy = p.y + 10 + i * 28 + Math.sin(time * 2 + i) * 3;
      ctx.beginPath();
      ctx.ellipse(p.x + p.w * 0.5, dy, p.w * 0.28, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Sandstone body under glaze
    ctx.fillStyle = "#8a4a22";
    ctx.fillRect(p.x, p.y + 8, p.w, Math.max(10, p.h));
    const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + 16);
    g.addColorStop(0, hot ? "#ffb347" : "#ffe08a");
    g.addColorStop(0.45, hot ? "#ff7a22" : WAVE_A_GOLD);
    g.addColorStop(1, hot ? "#d24a12" : "#f5a623");
    ctx.fillStyle = g;
    ctx.fillRect(p.x, p.y, p.w, 14);
    inkStroke(ctx, 3);
    ctx.strokeRect(p.x, p.y, p.w, Math.max(14, p.h));

    // Gloss drips
    ctx.fillStyle = hot ? "rgba(255,180,70,0.9)" : "rgba(255,224,138,0.92)";
    const drips = Math.max(2, Math.floor(p.w / 22));
    for (let i = 0; i < drips; i++) {
      const dx = p.x + 10 + i * (p.w / drips);
      const len = 10 + ((i * 7) % 12) + Math.sin(time * 1.6 + i) * 2;
      ctx.beginPath();
      ctx.moveTo(dx, p.y + 10);
      ctx.quadraticCurveTo(dx + 5, p.y + 10 + len, dx, p.y + 14 + len);
      ctx.quadraticCurveTo(dx - 5, p.y + 10 + len, dx, p.y + 10);
      ctx.fill();
    }

    if (hot) {
      ctx.shadowColor = "#ff7a22";
      ctx.shadowBlur = 14;
      ctx.fillStyle = WAVE_A_GOLD;
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      const dir = p.dir ?? 1;
      const chev = dir > 0 ? ">>>" : "<<<";
      const slide = ((time * 80) % 28) * dir;
      ctx.fillText(chev, p.x + p.w * 0.5 + slide * 0.15, p.y + 12);
    } else {
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(p.x + 6, p.y + 2, p.w * 0.35, 3);
    }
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
    ctx.fillStyle = "#1a2230";
    ctx.fillRect(x - 7, y, 14, 78);
    ctx.fillStyle = "#2a3340";
    ctx.fillRect(x - 4, y + 6, 8, 66);
    inkStroke(ctx, 3);
    ctx.strokeRect(x - 7, y, 14, 78);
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

  ctx.shadowColor = WAVE_A_CYAN;
  ctx.shadowBlur = 14;
  ctx.strokeStyle = WAVE_A_GOLD;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.strokeStyle = WAVE_A_CYAN;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x1, y1 - 2);
  ctx.lineTo(x2, y2 - 2);
  ctx.stroke();

  // Traveling voltage bead
  const t = (time * 0.55) % 1;
  const bead = zipPoint(p, t);
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = WAVE_A_CYAN;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(bead.x, bead.y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEqBar(ctx: CanvasRenderingContext2D, p: Platform, time: number) {
  const pal = [WAVE_A_CYAN, WAVE_A_MAGENTA, WAVE_A_LIME, WAVE_A_GOLD];
  const col = pal[Math.abs(Math.floor((p.phase ?? 0) * 3)) % pal.length]!;
  const minH = p.minH ?? 36;
  const maxH = p.maxH ?? Math.max(minH + 40, p.h);
  const wave = eqWave(time, p.phase ?? 0, p.bpm ?? EQ_BPM);
  const h = minH + (maxH - minH) * wave;
  const top = (p.originY ?? p.y) - (h - minH);
  const base = (p.originY ?? p.y) + minH;
  ctx.save();

  // Dashed max-height preview
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = col + "88";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(p.x, (p.originY ?? p.y) - (maxH - minH), p.w, maxH);
  ctx.setLineDash([]);

  const segs = Math.max(3, Math.floor(h / 14));
  for (let i = 0; i < segs; i++) {
    const sy = base - ((i + 1) * h) / segs;
    const lit = i / segs < wave + 0.08;
    ctx.fillStyle = lit ? col : "#1a1224";
    ctx.globalAlpha = lit ? 0.92 : 0.55;
    ctx.fillRect(p.x + 3, sy + 1, p.w - 6, h / segs - 2);
  }
  ctx.globalAlpha = 1;
  inkStroke(ctx, 3);
  ctx.strokeRect(p.x, top, p.w, h);

  // Beat ring at base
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
  const rise = Math.max(18, p.h * 0.85);
  ctx.save();
  ctx.beginPath();
  if (up) {
    ctx.moveTo(p.x, p.y + p.h);
    ctx.lineTo(p.x, p.y + rise * 0.35);
    ctx.lineTo(p.x + p.w, p.y - rise * 0.15);
    ctx.lineTo(p.x + p.w, p.y + p.h);
  } else {
    ctx.moveTo(p.x, p.y - rise * 0.15);
    ctx.lineTo(p.x + p.w, p.y + rise * 0.35);
    ctx.lineTo(p.x + p.w, p.y + p.h);
    ctx.lineTo(p.x, p.y + p.h);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(p.x, p.y, p.x + p.w, p.y + p.h);
  g.addColorStop(0, "#d8fbff");
  g.addColorStop(0.4, "#7ef9ff");
  g.addColorStop(1, "#1a6a88");
  ctx.fillStyle = g;
  ctx.fill();
  inkStroke(ctx, 3);
  ctx.stroke();

  // Sheen
  ctx.globalAlpha = 0.45 + Math.sin(time * 3) * 0.15;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.x + 8, p.y + (up ? 12 : 6));
  ctx.lineTo(p.x + p.w - 10, p.y + (up ? 4 : 14));
  ctx.stroke();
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
    ctx.strokeRect(p.x, p.y, p.w, Math.max(10, p.h));
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(0,240,255,0.08)";
    ctx.fillRect(p.x, p.y, p.w, Math.max(10, p.h));
  } else {
    const fade = flicker ? 0.45 + Math.sin(time * 28) * 0.35 : 0.92;
    ctx.globalAlpha = fade;
    const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + Math.max(16, p.h));
    g.addColorStop(0, "rgba(220,255,255,0.95)");
    g.addColorStop(1, "rgba(0,200,240,0.62)");
    ctx.fillStyle = g;
    ctx.fillRect(p.x, p.y, p.w, Math.max(16, p.h));
    ctx.shadowColor = WAVE_A_CYAN;
    ctx.shadowBlur = 16;
    inkStroke(ctx, 3);
    ctx.strokeStyle = WAVE_A_INK;
    ctx.strokeRect(p.x, p.y, p.w, Math.max(12, p.h));
    ctx.strokeStyle = WAVE_A_CYAN;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(p.x + 3, p.y + 3, p.w - 6, Math.max(6, p.h - 6));
    // Shatter-in shards
    if ((p.solidT ?? 0) > HOLO_FLICKER && (p.timer ?? 0) > 0) {
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(p.x + 8 + i * (p.w / 6), p.y - 4 - (p.timer ?? 0) * 20, 3, 6);
      }
    }
  }
  ctx.restore();
}
