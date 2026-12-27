/** Cel-shaded van parts, drawn large enough to read in a beak or talons. */

export type PartId =
  | "camshaft"
  | "distributor"
  | "belt"
  | "iac"
  | "relay"
  | "oxygen"
  | "solenoid"
  | "converter";

const INK = "#1a1014";

function inkStroke(ctx: CanvasRenderingContext2D, width = 2.4) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
}

function fillInk(ctx: CanvasRenderingContext2D, fill: string, width = 2.4) {
  ctx.fillStyle = fill;
  ctx.fill();
  inkStroke(ctx, width);
}

/**
 * Point the beak or talons hold, in unscaled part space.
 * Drawings face left. The held end is on the right.
 */
export function partGrip(partId: string | null): [number, number] {
  switch (partId) {
    case "distributor":
      return [16, 2];
    case "belt":
      return [0, -16];
    case "converter":
      return [18, -2];
    case "oxygen":
      return [18, -2];
    case "solenoid":
      return [14, -12];
    case "relay":
      return [12, -4];
    case "iac":
      return [14, -2];
    default:
      return [16, -9];
  }
}

export function drawPartIcon(
  ctx: CanvasRenderingContext2D,
  partId: string | null,
  x: number,
  y: number,
  scale = 1,
) {
  if (!partId) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  switch (partId as PartId) {
    case "camshaft":
      drawCamshaft(ctx);
      break;
    case "distributor":
      drawDistributor(ctx);
      break;
    case "belt":
      drawBelt(ctx);
      break;
    case "iac":
      drawIac(ctx);
      break;
    case "relay":
      drawRelay(ctx);
      break;
    case "oxygen":
      drawOxygen(ctx);
      break;
    case "solenoid":
      drawSolenoid(ctx);
      break;
    case "converter":
      drawConverter(ctx);
      break;
    default:
      drawCamshaft(ctx);
  }
  ctx.restore();
}

/** Camshaft position sensor: threaded snout, barrel, mounting ear, and 3-pin plug. */
function drawCamshaft(ctx: CanvasRenderingContext2D) {
  ctx.strokeStyle = "#e07040";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(4, 8);
  ctx.quadraticCurveTo(10, 18, 18, 16);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(16, 12, 14, 9, 1.6);
  fillInk(ctx, "#243044", 2);
  ctx.fillStyle = "#f0c85a";
  ctx.fillRect(18.2, 14.6, 2.2, 3.6);
  ctx.fillRect(21.8, 14.6, 2.2, 3.6);
  ctx.fillRect(25.4, 14.6, 2.2, 3.6);

  ctx.beginPath();
  ctx.rect(-28, -5, 16, 10);
  fillInk(ctx, "#f4f7fb", 2.2);
  ctx.strokeStyle = "#5c6776";
  ctx.lineWidth = 1.4;
  for (let x = -25.5; x <= -14; x += 2.4) {
    ctx.beginPath();
    ctx.moveTo(x, -4.2);
    ctx.lineTo(x, 4.2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.rect(-32, -3.2, 4.4, 6.4);
  fillInk(ctx, "#8d97a6", 1.8);

  ctx.beginPath();
  ctx.roundRect(-13, -8.5, 22, 17, 3);
  fillInk(ctx, "#2c4a6e", 2.4);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillRect(-9, -5.2, 12, 2.4);
  ctx.fillStyle = "#9eb4c8";
  ctx.fillRect(-9, 3.2, 13, 2.6);

  ctx.beginPath();
  ctx.moveTo(8, -3);
  ctx.lineTo(22, -3);
  ctx.lineTo(22, -16);
  ctx.lineTo(13, -16);
  ctx.quadraticCurveTo(8, -16, 8, -10);
  ctx.closePath();
  fillInk(ctx, "#f4f7fb", 2.2);
  ctx.beginPath();
  ctx.arc(15.4, -9.6, 2.8, 0, Math.PI * 2);
  fillInk(ctx, "#2a3140", 1.6);
}

/** Distributor cap: brown rotor cap, center tower, and four plug towers. */
function drawDistributor(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.ellipse(0, 6, 20, 12, 0, 0, Math.PI * 2);
  fillInk(ctx, "#7a342c", 2.6);
  ctx.beginPath();
  ctx.ellipse(0, 1.2, 20, 7, 0, Math.PI, 0);
  fillInk(ctx, "#d45a42", 2.2);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.ellipse(-4, -1, 7, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(-4, -20, 8, 18, 1.6);
  fillInk(ctx, "#e06048", 2.2);
  ctx.fillStyle = "#f0c85a";
  ctx.fillRect(-2.6, -24, 5.2, 4.2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-2.6, -24, 5.2, 4.2);

  for (const x of [-13, -6.5, 6.5, 13]) {
    ctx.beginPath();
    ctx.roundRect(x - 2.6, -13, 5.2, 11, 1.2);
    fillInk(ctx, "#c4503a", 1.8);
    ctx.fillStyle = "#f0c85a";
    ctx.fillRect(x - 1.7, -16, 3.4, 3);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x - 1.7, -16, 3.4, 3);
  }
}

/** Serpentine belt: a ribbed rubber loop with an open center. */
function drawBelt(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.ellipse(0, 2, 24, 16, -0.12, 0, Math.PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 11;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 2, 24, 16, -0.12, 0, Math.PI * 2);
  ctx.strokeStyle = "#2c333a";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = "#d5dee8";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - 0.12;
    const x1 = Math.cos(a) * 20;
    const y1 = 2 + Math.sin(a) * 12.4;
    const x2 = Math.cos(a) * 27.2;
    const y2 = 2 + Math.sin(a) * 19.2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
}

/** Idle air control valve: housing, pintle, and plug. */
function drawIac(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.roundRect(-16, -8, 22, 18, 2.4);
  fillInk(ctx, "#b7c2ce", 2.4);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillRect(-12, -4.4, 11, 2.2);
  ctx.beginPath();
  ctx.moveTo(6, -5);
  ctx.lineTo(22, 1);
  ctx.lineTo(6, 7);
  ctx.closePath();
  fillInk(ctx, "#f4f7fb", 2);
  ctx.beginPath();
  ctx.roundRect(-8, -18, 15, 10, 1.5);
  fillInk(ctx, "#2c3344", 1.8);
  ctx.fillStyle = "#f0c85a";
  ctx.fillRect(-4.4, -15.4, 2.4, 4.2);
  ctx.fillRect(0.8, -15.4, 2.4, 4.2);
}

/** Fuel pump relay: cube and four blade terminals. */
function drawRelay(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.roundRect(-14, -12, 28, 18, 2);
  fillInk(ctx, "#1e334c", 2.4);
  ctx.fillStyle = "#f4f7fb";
  ctx.fillRect(-9, -8, 16, 2.4);
  ctx.fillStyle = "#e05a42";
  ctx.fillRect(-9, -3.4, 9, 2.2);
  for (const x of [-9, -3, 3, 9]) {
    ctx.beginPath();
    ctx.rect(x - 1.7, 6, 3.4, 10);
    fillInk(ctx, "#f4f7fb", 1.6);
  }
}

/** Oxygen sensor: wire, hex nut, threads, and tip. */
function drawOxygen(ctx: CanvasRenderingContext2D) {
  ctx.strokeStyle = "#e07040";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(14, -2);
  ctx.quadraticCurveTo(20, -14, 26, -10);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(24, -15, 9, 6.4, 1.1);
  fillInk(ctx, "#2c3340", 1.6);

  ctx.beginPath();
  ctx.rect(6, -5.2, 11, 10.4);
  fillInk(ctx, "#8d97a6", 1.8);

  ctx.beginPath();
  ctx.moveTo(6, -7.4);
  ctx.lineTo(0, -9.6);
  ctx.lineTo(-7, -9.6);
  ctx.lineTo(-10.4, -7.4);
  ctx.lineTo(-10.4, 7.4);
  ctx.lineTo(-7, 9.6);
  ctx.lineTo(0, 9.6);
  ctx.lineTo(6, 7.4);
  ctx.closePath();
  fillInk(ctx, "#f4f7fb", 2.2);

  ctx.beginPath();
  ctx.rect(-24, -3.6, 14, 7.2);
  fillInk(ctx, "#8d97a6", 1.8);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  for (let x = -22; x <= -12; x += 2.2) {
    ctx.beginPath();
    ctx.moveTo(x, -3);
    ctx.lineTo(x, 3);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.roundRect(-30, -2.8, 6.2, 5.6, 1);
  fillInk(ctx, "#5c6776", 1.6);
}

/** Starter solenoid: coil can and two top studs. */
function drawSolenoid(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.roundRect(-20, -4, 36, 18, 8);
  fillInk(ctx, "#c5d0da", 2.4);
  ctx.strokeStyle = "#f4f7fb";
  ctx.lineWidth = 1.5;
  for (let x = -11, i = 0; i < 6; i++, x += 4.2) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 11);
    ctx.stroke();
  }
  for (const x of [-8, 8]) {
    ctx.beginPath();
    ctx.rect(x - 2.4, -13, 4.8, 9.4);
    fillInk(ctx, "#3a4250", 1.7);
    ctx.fillStyle = "#f0c85a";
    ctx.beginPath();
    ctx.arc(x, -13.4, 2.8, 0, Math.PI * 2);
    ctx.fill();
    inkStroke(ctx, 1.4);
  }
}

/** Catalytic converter: canister with an inlet and an outlet. */
function drawConverter(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.rect(-40, -5, 14, 10);
  fillInk(ctx, "#e8eef4", 2);
  ctx.beginPath();
  ctx.rect(26, -5, 14, 10);
  fillInk(ctx, "#e8eef4", 2);
  ctx.beginPath();
  ctx.moveTo(-28, -12);
  ctx.quadraticCurveTo(0, -18, 28, -12);
  ctx.lineTo(28, 12);
  ctx.quadraticCurveTo(0, 18, -28, 12);
  ctx.closePath();
  fillInk(ctx, "#cfd8e2", 2.6);
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fillRect(-12, -8, 20, 3);
  ctx.strokeStyle = "#4c5664";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-16, -2);
  ctx.lineTo(16, -2);
  ctx.moveTo(-16, 4);
  ctx.lineTo(16, 4);
  ctx.stroke();
  ctx.fillStyle = "#8d97a6";
  ctx.fillRect(-30, -7, 4, 14);
  ctx.fillRect(26, -7, 4, 14);
}
