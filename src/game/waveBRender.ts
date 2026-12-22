/**
 * Cel-shaded neon synthwave drawing for Wave B Platform Lab pieces.
 * Walk surfaces follow the sculpted contour; collision uses the same surfaceY(x).
 */
import type { Platform } from "./types";
import {
  WAVE_B_CYAN,
  WAVE_B_GOLD,
  WAVE_B_INK,
  WAVE_B_LIME,
  WAVE_B_MAGENTA,
  WAVE_B_STEAM,
  bargeContour,
  beltColor,
  beltDir,
  catwalkContour,
  droneWorld,
  geyserContour,
  geyserPhase,
  seesawPivot,
  waveBSurfaceY,
} from "./waveB";

function inkStroke(ctx: CanvasRenderingContext2D, width = 3) {
  ctx.strokeStyle = WAVE_B_INK;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
}

export function drawWaveBPlatform(
  ctx: CanvasRenderingContext2D,
  p: Platform,
  time: number,
): boolean {
  switch (p.kind) {
    case "seesawCrane":
      drawSeesaw(ctx, p, time);
      return true;
    case "polarityBelt":
      drawPolarityBelt(ctx, p, time);
      return true;
    case "thermalGeyser":
      drawGeyser(ctx, p, time);
      return true;
    case "droneBarge":
      drawBarge(ctx, p, time);
      return true;
    case "gravityCatwalk":
      drawCatwalk(ctx, p, time);
      return true;
    default:
      return false;
  }
}

function drawSeesaw(ctx: CanvasRenderingContext2D, p: Platform, time: number) {
  const piv = seesawPivot(p);
  const ang = p.tilt ?? 0;
  ctx.save();
  // Fulcrum post
  ctx.fillStyle = "#2a1838";
  ctx.beginPath();
  ctx.moveTo(piv.x - 10, piv.y + 8);
  ctx.lineTo(piv.x + 10, piv.y + 8);
  ctx.lineTo(piv.x + 16, piv.y + 78);
  ctx.lineTo(piv.x - 16, piv.y + 78);
  ctx.closePath();
  ctx.fill();
  inkStroke(ctx, 3);
  ctx.stroke();
  ctx.fillStyle = WAVE_B_GOLD;
  ctx.beginPath();
  ctx.arc(piv.x, piv.y + 6, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = WAVE_B_INK;
  ctx.stroke();

  ctx.translate(piv.x, piv.y);
  ctx.rotate(ang);
  const hw = p.w * 0.5;
  const thick = Math.max(16, p.h);
  ctx.shadowColor = WAVE_B_CYAN;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(-hw, 0);
  ctx.lineTo(-hw + 10, -6);
  ctx.lineTo(hw - 10, -6);
  ctx.lineTo(hw, 0);
  ctx.lineTo(hw - 6, thick);
  ctx.lineTo(-hw + 6, thick);
  ctx.closePath();
  ctx.fillStyle = "#3a2450";
  ctx.fill();
  ctx.shadowBlur = 0;
  inkStroke(ctx, 3);
  ctx.stroke();
  ctx.fillStyle = WAVE_B_CYAN;
  ctx.fillRect(-hw + 8, -2, p.w - 16, 3);
  // Counterweight cages
  ctx.fillStyle = "#1a1028";
  ctx.fillRect(-hw + 4, thick - 2, 18, 16);
  ctx.fillRect(hw - 22, thick - 2, 18, 16);
  ctx.strokeStyle = WAVE_B_MAGENTA;
  ctx.strokeRect(-hw + 4, thick - 2, 18, 16);
  ctx.strokeRect(hw - 22, thick - 2, 18, 16);
  ctx.restore();

  // Neon rivets along the live top
  ctx.save();
  ctx.fillStyle = WAVE_B_GOLD;
  for (let i = 0; i < 5; i++) {
    const x = p.x + 16 + ((p.w - 32) * i) / 4;
    const y = waveBSurfaceY(p, x);
    ctx.beginPath();
    ctx.arc(x, y + 5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.35 + 0.2 * Math.sin(time * 4);
  ctx.strokeStyle = WAVE_B_CYAN;
  ctx.beginPath();
  ctx.moveTo(p.x, waveBSurfaceY(p, p.x));
  ctx.lineTo(p.x + p.w, waveBSurfaceY(p, p.x + p.w));
  ctx.stroke();
  ctx.restore();
}

function drawPolarityBelt(ctx: CanvasRenderingContext2D, p: Platform, time: number) {
  const col = beltColor(p);
  const dir = beltDir(p);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p.x, waveBSurfaceY(p, p.x));
  ctx.lineTo(p.x + 18, p.y);
  ctx.lineTo(p.x + p.w - 18, p.y);
  ctx.lineTo(p.x + p.w, waveBSurfaceY(p, p.x + p.w));
  ctx.lineTo(p.x + p.w - 4, p.y + p.h);
  ctx.lineTo(p.x + 4, p.y + p.h);
  ctx.closePath();
  ctx.fillStyle = "#1a1430";
  ctx.fill();
  inkStroke(ctx, 3);
  ctx.stroke();
  ctx.shadowColor = col;
  ctx.shadowBlur = 12;
  ctx.strokeStyle = col;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p.x + 6, p.y + 3);
  ctx.lineTo(p.x + p.w - 6, p.y + 3);
  ctx.stroke();
  ctx.shadowBlur = 0;

  const scroll = ((time * 70 * dir) % 28 + 28) % 28;
  ctx.fillStyle = col;
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "center";
  for (let x = p.x + 16 - scroll; x < p.x + p.w - 8; x += 28) {
    ctx.globalAlpha = 0.9;
    ctx.fillText(dir >= 0 ? ">>>" : "<<<", x + 10, p.y + p.h * 0.62);
  }
  ctx.globalAlpha = 1;
  if ((p.flipT ?? 0) > 0) {
    ctx.strokeStyle = WAVE_B_GOLD;
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(p.x - 2, p.y - 4, p.w + 4, p.h + 8);
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawGeyser(ctx: CanvasRenderingContext2D, p: Platform, time: number) {
  const c = geyserContour(p);
  const ph = geyserPhase(p);
  const rest = p.restY ?? p.originY ?? p.y;
  ctx.save();
  // Steam vent under the slab
  const ventY = rest + 36;
  ctx.fillStyle = "#2a1420";
  ctx.beginPath();
  ctx.moveTo(p.x + p.w * 0.28, ventY);
  ctx.lineTo(p.x + p.w * 0.72, ventY);
  ctx.lineTo(p.x + p.w * 0.62, ventY + 28);
  ctx.lineTo(p.x + p.w * 0.38, ventY + 28);
  ctx.closePath();
  ctx.fill();
  inkStroke(ctx, 2);
  ctx.stroke();

  const glow = ph.name === "rumble" || ph.name === "rise" ? 0.55 + 0.45 * Math.sin(time * 18) : 0.25;
  ctx.globalAlpha = glow;
  ctx.fillStyle = WAVE_B_STEAM;
  ctx.beginPath();
  ctx.ellipse(p.x + p.w * 0.5, ventY + 6, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  if (ph.name === "rise" || ph.name === "hold") {
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 5; i++) {
      const sx = p.x + p.w * (0.3 + i * 0.1);
      const sy = p.y + p.h + ((time * 80 + i * 18) % 50);
      ctx.fillStyle = i % 2 ? WAVE_B_CYAN : WAVE_B_STEAM;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 7, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  ctx.beginPath();
  ctx.moveTo(p.x + 4, c.edgeY + 2);
  ctx.lineTo(p.x + p.w * 0.12, c.edgeY - 2);
  ctx.lineTo(c.leftCrestX, c.crestY);
  ctx.lineTo(p.x + p.w * 0.38, c.crestY + 3);
  ctx.lineTo(p.x + p.w * 0.52, c.crestY);
  ctx.lineTo(c.rightCrestX, c.crestY + 2);
  ctx.lineTo(p.x + p.w - 6, c.edgeY);
  ctx.lineTo(p.x + p.w - 2, p.y + p.h * 0.55);
  ctx.lineTo(p.x + p.w - 10, p.y + p.h + 4);
  ctx.lineTo(p.x + p.w * 0.55, p.y + p.h + 10);
  ctx.lineTo(p.x + 8, p.y + p.h + 2);
  ctx.lineTo(p.x + 2, p.y + p.h * 0.5);
  ctx.closePath();
  ctx.fillStyle = "#3a2430";
  ctx.fill();
  inkStroke(ctx, 3);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,154,74,0.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(p.x + p.w * 0.3, c.crestY + 8);
  ctx.lineTo(p.x + p.w * 0.42, p.y + p.h - 4);
  ctx.moveTo(p.x + p.w * 0.62, c.crestY + 6);
  ctx.lineTo(p.x + p.w * 0.7, p.y + p.h);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,154,74,0.35)";
  ctx.beginPath();
  ctx.moveTo(c.leftCrestX, c.crestY);
  ctx.lineTo(p.x + p.w * 0.5, c.crestY + 8);
  ctx.lineTo(c.rightCrestX, c.crestY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = WAVE_B_STEAM;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.x + 8, c.edgeY - 2);
  ctx.lineTo(c.leftCrestX, c.crestY + 1);
  ctx.lineTo(c.rightCrestX, c.crestY + 1);
  ctx.lineTo(p.x + p.w - 8, c.edgeY - 2);
  ctx.stroke();
  ctx.restore();
}

function drawBarge(ctx: CanvasRenderingContext2D, p: Platform, time: number) {
  const two = (p.drones ?? 2) === 2;
  const leftOn = p.tetherL !== false;
  const rightOn = two ? p.tetherR !== false : false;
  ctx.save();
  const drawDrone = (side: "L" | "R", on: boolean) => {
    if (!on && side === "R" && !two) return;
    const d = droneWorld(p, side);
    const bob = Math.sin(time * 3 + (side === "L" ? 0 : 1.2)) * 3;
    if (on) {
      ctx.strokeStyle = WAVE_B_CYAN;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(d.x + d.w * 0.5, d.y + d.h + bob);
      ctx.lineTo(side === "L" ? p.x + 18 : p.x + p.w - 18, waveBSurfaceY(p, side === "L" ? p.x + 18 : p.x + p.w - 18));
      ctx.stroke();
    }
    ctx.fillStyle = on ? "#243048" : "#3a2030";
    ctx.beginPath();
    ctx.ellipse(d.x + d.w * 0.5, d.y + d.h * 0.5 + bob, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    inkStroke(ctx, 2);
    ctx.stroke();
    ctx.fillStyle = on ? WAVE_B_LIME : WAVE_B_MAGENTA;
    ctx.beginPath();
    ctx.arc(d.x + d.w * 0.5, d.y + d.h * 0.45 + bob, 3.5, 0, Math.PI * 2);
    ctx.fill();
  };
  drawDrone("L", leftOn);
  if (two) drawDrone("R", rightOn);

  const ang = p.tilt ?? 0;
  const cx = p.x + p.w * 0.5;
  const cy = p.y + p.h * 0.35;
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  ctx.translate(-cx, -cy);
  const c = bargeContour(p);
  ctx.shadowColor = WAVE_B_CYAN;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(p.x, c.edgeY);
  ctx.lineTo(c.leftCrestX, c.crestY);
  ctx.lineTo(c.rightCrestX, c.crestY);
  ctx.lineTo(p.x + p.w, c.edgeY);
  ctx.lineTo(p.x + p.w - 8, p.y + p.h + 6);
  ctx.quadraticCurveTo(p.x + p.w * 0.5, p.y + p.h + 16, p.x + 8, p.y + p.h + 6);
  ctx.closePath();
  ctx.fillStyle = "#2a2048";
  ctx.fill();
  ctx.shadowBlur = 0;
  inkStroke(ctx, 3);
  ctx.stroke();
  ctx.fillStyle = WAVE_B_MAGENTA;
  ctx.fillRect(p.x + 14, p.y + 8, p.w - 28, 3);
  ctx.restore();
}

function drawCatwalk(ctx: CanvasRenderingContext2D, p: Platform, time: number) {
  const c = catwalkContour(p);
  const ceil = !!p.ceiling;
  ctx.save();
  ctx.shadowColor = p.invertPad ? WAVE_B_MAGENTA : WAVE_B_CYAN;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  if (!ceil) {
    ctx.moveTo(p.x, c.edgeY);
    ctx.lineTo(c.leftCrestX, c.crestY);
    ctx.lineTo(c.rightCrestX, c.crestY);
    ctx.lineTo(p.x + p.w, c.edgeY);
    ctx.lineTo(p.x + p.w - 4, p.y + p.h);
    ctx.lineTo(p.x + 4, p.y + p.h);
  } else {
    ctx.moveTo(p.x, c.edgeY);
    ctx.lineTo(c.leftCrestX, c.crestY);
    ctx.lineTo(c.rightCrestX, c.crestY);
    ctx.lineTo(p.x + p.w, c.edgeY);
    ctx.lineTo(p.x + p.w - 4, p.y);
    ctx.lineTo(p.x + 4, p.y);
  }
  ctx.closePath();
  ctx.fillStyle = "#221438";
  ctx.fill();
  ctx.shadowBlur = 0;
  inkStroke(ctx, 3);
  ctx.stroke();
  ctx.strokeStyle = p.invertPad ? WAVE_B_MAGENTA : WAVE_B_CYAN;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(p.x + 6, c.crestY);
  ctx.lineTo(p.x + p.w - 6, c.crestY);
  ctx.stroke();
  const pulse = 0.4 + 0.3 * Math.sin(time * 5);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = WAVE_B_GOLD;
  for (let i = 0; i < 4; i++) {
    const x = p.x + 18 + ((p.w - 36) * i) / 3;
    ctx.fillRect(x, ceil ? p.y + 4 : p.y + p.h - 8, 8, 3);
  }
  ctx.restore();
}
