/**
 * Cel-shaded neon drawing for Warp-Portal Neon Rims.
 * Walk surfaces follow the sculpted contour; collision uses the same surfaceY(x).
 */
import type { Platform } from "./types";
import {
  WAVE_C_INK,
  findPortalPartner,
  portalColor,
  portalLetter,
  waveCSurfaceY,
} from "./waveC";

function inkStroke(ctx: CanvasRenderingContext2D, width = 3) {
  ctx.strokeStyle = WAVE_C_INK;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
}

export function drawWaveCPlatform(
  ctx: CanvasRenderingContext2D,
  p: Platform,
  time: number,
  plats?: Platform[],
): boolean {
  if (p.kind !== "warpPortal") return false;
  drawWarpPortal(ctx, p, time, plats);
  return true;
}

function drawWarpPortal(
  ctx: CanvasRenderingContext2D,
  p: Platform,
  time: number,
  plats?: Platform[],
) {
  const col = portalColor(p);
  const partner = plats ? findPortalPartner(plats, p) : null;
  const flash = Math.max(0, p.timer ?? 0);
  const pulse = 0.55 + 0.45 * Math.sin(time * 5.2 + (p.pair ?? 1));

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p.x, waveCSurfaceY(p, p.x));
  ctx.lineTo(p.x + p.w * 0.18, p.y);
  ctx.lineTo(p.x + p.w * 0.82, p.y);
  ctx.lineTo(p.x + p.w, waveCSurfaceY(p, p.x + p.w));
  ctx.lineTo(p.x + p.w - 5, p.y + p.h);
  ctx.lineTo(p.x + 5, p.y + p.h);
  ctx.closePath();
  ctx.fillStyle = "#161022";
  ctx.fill();
  inkStroke(ctx, 3);
  ctx.stroke();

  ctx.shadowColor = col;
  ctx.shadowBlur = 14 + flash * 18;
  ctx.strokeStyle = col;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(p.x + 4, waveCSurfaceY(p, p.x + 4) + 1);
  ctx.lineTo(p.x + p.w - 4, waveCSurfaceY(p, p.x + p.w - 4) + 1);
  ctx.stroke();
  ctx.shadowBlur = 0;

  const cx = p.x + p.w * 0.5;
  const cy = p.y - 26;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(time * 1.8);
  ctx.strokeStyle = col;
  ctx.globalAlpha = 0.55 + pulse * 0.4;
  ctx.lineWidth = 3;
  ctx.shadowColor = col;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.min(28, p.w * 0.34), 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.rotate(-time * 3.1);
  ctx.globalAlpha = 0.4 + pulse * 0.35;
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.min(18, p.w * 0.22), 9, 0.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.restore();

  ctx.globalAlpha = 0.85;
  ctx.fillStyle = col;
  for (let i = 0; i < 5; i++) {
    const a = time * 2.4 + i * 1.25;
    const sx = cx + Math.cos(a) * (10 + (i % 2) * 6);
    const sy = cy + Math.sin(a * 1.3) * 7;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.6 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = "#f4fbff";
  ctx.font = "bold 12px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(portalLetter(p), cx, p.y + p.h - 6);

  if (partner) {
    const dir = partner.x + partner.w * 0.5 >= cx ? 1 : -1;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(cx + dir * 16, cy - 2);
    ctx.lineTo(cx + dir * 8, cy - 8);
    ctx.lineTo(cx + dir * 8, cy + 4);
    ctx.closePath();
    ctx.fill();
    inkStroke(ctx, 1.6);
    ctx.stroke();
  }

  if (flash > 0) {
    ctx.globalAlpha = Math.min(0.7, flash * 2.2);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(cx, p.y + 4, p.w * 0.42, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Faint pair tether so entry → exit reads at a glance on a phone. */
export function drawWarpTethers(
  ctx: CanvasRenderingContext2D,
  plats: Platform[],
  time: number,
) {
  const seen = new Set<string>();
  ctx.save();
  for (const p of plats) {
    if (p.kind !== "warpPortal" || p.gone || !p.id || seen.has(p.id)) continue;
    const partner = findPortalPartner(plats, p);
    if (!partner?.id) continue;
    seen.add(p.id);
    seen.add(partner.id);
    const col = portalColor(p);
    const x1 = p.x + p.w * 0.5;
    const y1 = p.y - 18;
    const x2 = partner.x + partner.w * 0.5;
    const y2 = partner.y - 18;
    const mx = (x1 + x2) * 0.5;
    const my = Math.min(y1, y2) - 28 - Math.sin(time * 2.2) * 4;
    ctx.globalAlpha = 0.28 + 0.12 * Math.sin(time * 3.4);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 8]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}
