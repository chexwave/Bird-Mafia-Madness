/** Distinct canvas icons for the eight Season 1 van parts. */

export type PartId =
  | "camshaft"
  | "distributor"
  | "belt"
  | "iac"
  | "relay"
  | "oxygen"
  | "solenoid"
  | "converter";

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, "rgba(255, 220, 110, 0.55)");
  g.addColorStop(1, "rgba(255, 180, 40, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function strokeFill(
  ctx: CanvasRenderingContext2D,
  fill: string,
  stroke = "#ffe08a",
  width = 2,
) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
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
  glow(ctx, 0, 0, 28);
  ctx.strokeStyle = "rgba(20, 8, 16, 0.85)";
  ctx.lineWidth = 5;
  ctx.scale(1.55, 1.55);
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

function drawCamshaft(ctx: CanvasRenderingContext2D) {
  // Side view: mounting flange, sensor barrel, threaded nose, three-wire plug.
  ctx.beginPath();
  ctx.roundRect(-16, -8, 8, 16, 2);
  strokeFill(ctx, "#9aa6b6");
  ctx.fillStyle = "#1b2028";
  ctx.beginPath();
  ctx.arc(-12, -3, 1.6, 0, Math.PI * 2);
  ctx.arc(-12, 3, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-9, -6, 18, 12, 3);
  strokeFill(ctx, "#4d5868");
  ctx.fillStyle = "#00f0ff";
  ctx.fillRect(-4, -2, 8, 4);
  ctx.fillStyle = "#c9d0dc";
  ctx.fillRect(9, -3, 8, 6);
  ctx.strokeStyle = "#ffe08a";
  ctx.lineWidth = 1.2;
  for (let x = 10; x <= 15; x += 2) {
    ctx.beginPath();
    ctx.moveTo(x, -3);
    ctx.lineTo(x, 3);
    ctx.stroke();
  }
  ctx.strokeStyle = "#ffe08a";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-2, 6);
  ctx.lineTo(-2, 14);
  ctx.moveTo(1, 6);
  ctx.lineTo(1, 16);
  ctx.moveTo(4, 6);
  ctx.lineTo(4, 14);
  ctx.stroke();
  ctx.fillStyle = "#ff3cb0";
  ctx.fillRect(-4, 14, 4, 3);
  ctx.fillStyle = "#00f0ff";
  ctx.fillRect(0, 16, 3, 3);
  ctx.fillStyle = "#ffe08a";
  ctx.fillRect(3, 14, 4, 3);
}

function drawDistributor(ctx: CanvasRenderingContext2D) {
  // Cap from above: center coil tower and six spark-plug posts.
  ctx.beginPath();
  ctx.arc(0, 2, 15, 0, Math.PI * 2);
  strokeFill(ctx, "#2c2438", "#ffe08a", 2);
  ctx.beginPath();
  ctx.arc(0, 2, 6, 0, Math.PI * 2);
  strokeFill(ctx, "#1a1424", "#00f0ff", 1.5);
  ctx.fillStyle = "#ff2bd6";
  ctx.fillRect(-2.5, -16, 5, 12);
  ctx.strokeStyle = "#ffe08a";
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-2.5, -16, 5, 12);
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i / 6) * Math.PI * 2;
    const px = Math.cos(a) * 11;
    const py = 2 + Math.sin(a) * 11;
    ctx.beginPath();
    ctx.arc(px, py, 3.4, 0, Math.PI * 2);
    strokeFill(ctx, "#ffcc33", "#fff4c2", 1);
    ctx.strokeStyle = i % 2 ? "#ff5ad2" : "#3df0ff";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.cos(a) * 7, py + Math.sin(a) * 7);
    ctx.stroke();
  }
}

function drawBelt(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 13, -0.2, 0, Math.PI * 2);
  ctx.strokeStyle = "#1c2028";
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 13, -0.2, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffe08a";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = "#c5cedb";
  ctx.lineWidth = 1.3;
  for (let i = -18; i <= 18; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, -8);
    ctx.lineTo(i + 2, 8);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(-15, 2, 5.5, 0, Math.PI * 2);
  strokeFill(ctx, "#5a6270", "#00f0ff", 1.5);
  ctx.beginPath();
  ctx.arc(15, -2, 5.5, 0, Math.PI * 2);
  strokeFill(ctx, "#5a6270", "#ff2bd6", 1.5);
}

function drawIac(ctx: CanvasRenderingContext2D) {
  // Valve body, pintle nose, and a top electrical plug.
  ctx.beginPath();
  ctx.roundRect(-14, -8, 22, 18, 4);
  strokeFill(ctx, "#3d4654");
  ctx.fillStyle = "#c9d0dc";
  ctx.beginPath();
  ctx.moveTo(8, -4);
  ctx.lineTo(18, 0);
  ctx.lineTo(8, 4);
  ctx.closePath();
  strokeFill(ctx, "#c9d0dc", "#ffe08a", 1.4);
  ctx.fillStyle = "#12161e";
  ctx.beginPath();
  ctx.arc(-2, 1, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#00f0ff";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#ff2bd6";
  ctx.fillRect(-8, -16, 12, 8);
  ctx.strokeStyle = "#ffe08a";
  ctx.lineWidth = 1.3;
  ctx.strokeRect(-8, -16, 12, 8);
  ctx.fillStyle = "#9aa3b2";
  ctx.fillRect(-18, -2, 5, 8);
  ctx.fillRect(6, 8, 6, 6);
}

function drawRelay(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.roundRect(-14, -12, 28, 20, 3);
  strokeFill(ctx, "#243044");
  ctx.fillStyle = "#00f0ff";
  ctx.fillRect(-9, -7, 18, 3);
  ctx.fillStyle = "#ff2bd6";
  ctx.fillRect(-9, -1, 10, 3);
  ctx.fillStyle = "#ffe08a";
  ctx.font = "700 7px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("85", 6, 6);
  ctx.fillStyle = "#d5dde8";
  for (const x of [-10, -4, 2, 8]) {
    ctx.fillRect(x, 8, 3.2, 9);
    ctx.strokeStyle = "#ffe08a";
    ctx.lineWidth = 1;
    ctx.strokeRect(x, 8, 3.2, 9);
  }
}

function drawOxygen(ctx: CanvasRenderingContext2D) {
  // Hex nut, threaded bung, sensor tip, and a harness lead.
  ctx.fillStyle = "#d5dde8";
  ctx.beginPath();
  ctx.moveTo(-7, -2);
  ctx.lineTo(-3, -8);
  ctx.lineTo(4, -8);
  ctx.lineTo(8, -2);
  ctx.lineTo(4, 4);
  ctx.lineTo(-3, 4);
  ctx.closePath();
  strokeFill(ctx, "#d5dde8", "#ffe08a", 1.5);
  ctx.fillStyle = "#8b95a6";
  ctx.fillRect(-4, 4, 9, 12);
  ctx.strokeStyle = "#ffe08a";
  ctx.lineWidth = 1.2;
  for (let y = 6; y <= 14; y += 2.5) {
    ctx.beginPath();
    ctx.moveTo(-4, y);
    ctx.lineTo(5, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#6a7384";
  ctx.fillRect(-3, -18, 7, 10);
  ctx.strokeStyle = "#ffe08a";
  ctx.strokeRect(-3, -18, 7, 10);
  ctx.strokeStyle = "#ff2bd6";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1, -18);
  ctx.quadraticCurveTo(14, -20, 16, -8);
  ctx.stroke();
  ctx.fillStyle = "#00f0ff";
  ctx.fillRect(14, -10, 5, 4);
}

function drawSolenoid(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.roundRect(-16, -9, 32, 18, 9);
  strokeFill(ctx, "#4b5566");
  ctx.strokeStyle = "#c5cedb";
  ctx.lineWidth = 1.2;
  for (let x = -10; x <= 10; x += 4) {
    ctx.beginPath();
    ctx.moveTo(x, -7);
    ctx.lineTo(x, 7);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(-18, 0, 7, 0, Math.PI * 2);
  strokeFill(ctx, "#2c3340", "#00f0ff", 1.5);
  ctx.fillStyle = "#f0c14a";
  ctx.beginPath();
  ctx.arc(-18, 0, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(18, 0, 7, 0, Math.PI * 2);
  strokeFill(ctx, "#2c3340", "#ff2bd6", 1.5);
  ctx.fillStyle = "#f0c14a";
  ctx.beginPath();
  ctx.arc(18, 0, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffe08a";
  ctx.fillRect(-2, -16, 4, 8);
  ctx.strokeStyle = "#ffe08a";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-2, -16, 4, 8);
}

function drawConverter(ctx: CanvasRenderingContext2D) {
  // Flattened canister with inlet and outlet pipes.
  ctx.fillStyle = "#c5cedb";
  ctx.fillRect(-32, -4, 12, 8);
  ctx.fillRect(20, -4, 12, 8);
  ctx.strokeStyle = "#ffe08a";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-32, -4, 12, 8);
  ctx.strokeRect(20, -4, 12, 8);
  ctx.beginPath();
  ctx.moveTo(-20, -8);
  ctx.quadraticCurveTo(0, -16, 20, -8);
  ctx.lineTo(20, 8);
  ctx.quadraticCurveTo(0, 16, -20, 8);
  ctx.closePath();
  strokeFill(ctx, "#7d8694", "#ffe08a", 2);
  ctx.strokeStyle = "#3df0ff";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-12, -3);
  ctx.lineTo(12, -3);
  ctx.stroke();
  ctx.strokeStyle = "#ff5ad2";
  ctx.beginPath();
  ctx.moveTo(-12, 3);
  ctx.lineTo(12, 3);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.quadraticCurveTo(0, -12, 16, -6);
  ctx.stroke();
}
