/**
 * Procedural laser-cut ornaments for METAlita.
 * Shared by the WebGL hero (albedo + bump maps) and the 2D specimen viewer.
 * Fixed logical canvas: 1024 × 1232 (aspect 0.831 — matches the fence panel).
 */

export const ORNAMENT_WIDTH = 1024;
export const ORNAMENT_HEIGHT = 1232;

export type OrnamentKey = "zhivopis" | "abstrakciya";
export type OrnamentMode = "albedo" | "bump" | "preview";

export interface OrnamentOption {
  key: OrnamentKey;
  index: string;
  label: string;
  latin: string;
  summary: string;
  specs: readonly string[];
}

export const ORNAMENTS: readonly OrnamentOption[] = [
  {
    key: "zhivopis",
    index: "01",
    label: "Живопись",
    latin: "ZHIVOPIS",
    summary:
      "Дерево, олень и травы — единый непрерывный силуэт, вырезанный из листа стали.",
    specs: ["Лесной мотив", "Единый контур", "Сталь 2–3 мм"],
  },
  {
    key: "abstrakciya",
    index: "02",
    label: "Абстракция",
    latin: "ABSTRAKCIYA",
    summary:
      "Топографические волны и радиальные рёбра — ритм, который читается с любого расстояния.",
    specs: ["Геометрия рельефа", "Ритмичный шаг", "Сталь 2–3 мм"],
  },
] as const;

export const ORNAMENT_BY_KEY: Record<OrnamentKey, OrnamentOption> = {
  zhivopis: ORNAMENTS[0],
  abstrakciya: ORNAMENTS[1],
};

const W = ORNAMENT_WIDTH;
const H = ORNAMENT_HEIGHT;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createMetalFill(
  ctx: CanvasRenderingContext2D,
  mode: OrnamentMode
): string | CanvasGradient {
  if (mode === "bump") return "#b4b4b4";
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (mode === "preview") {
    g.addColorStop(0, "#4b505b");
    g.addColorStop(0.36, "#2c3039");
    g.addColorStop(0.72, "#1b1d22");
    g.addColorStop(1, "#111216");
  } else {
    g.addColorStop(0, "#353943");
    g.addColorStop(0.42, "#23262d");
    g.addColorStop(0.78, "#181a1f");
    g.addColorStop(1, "#111216");
  }
  return g;
}

interface Paint {
  ctx: CanvasRenderingContext2D;
  rng: () => number;
  fill: string | CanvasGradient;
}

function leavesShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(
    length * 0.32,
    -width,
    length * 0.72,
    -width,
    length,
    0
  );
  ctx.bezierCurveTo(
    length * 0.72,
    width,
    length * 0.32,
    width,
    0,
    0
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function strokePath(
  ctx: CanvasRenderingContext2D,
  points: ReadonlyArray<readonly [number, number]>,
  width: number
) {
  if (points.length < 2) return;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length - 1; i++) {
    const xc = (points[i][0] + points[i + 1][0]) / 2;
    const yc = (points[i][1] + points[i + 1][1]) / 2;
    ctx.quadraticCurveTo(points[i][0], points[i][1], xc, yc);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last[0], last[1]);
  ctx.stroke();
}

function growBranch(
  ctx: CanvasRenderingContext2D,
  rng: () => number,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  depth: number
) {
  const bend = (rng() - 0.5) * 0.34;
  const x2 = x + Math.cos(angle) * length;
  const y2 = y + Math.sin(angle) * length;
  const nx = Math.cos(angle + Math.PI / 2);
  const ny = Math.sin(angle + Math.PI / 2);
  const cx = x + Math.cos(angle) * length * 0.48 + nx * length * bend;
  const cy = y + Math.sin(angle) * length * 0.48 + ny * length * bend;

  ctx.lineWidth = Math.max(2.2, width);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();

  if (depth <= 0) {
    leavesShape(ctx, x2, y2, angle, 30 + rng() * 16, 8 + rng() * 3);
    leavesShape(ctx, x2, y2, angle + 0.85, 22 + rng() * 10, 6.5);
    return;
  }

  if (depth <= 2) {
    const count = 2 + Math.floor(rng() * 2);
    for (let i = 0; i < count; i++) {
      const t = 0.45 + i * 0.24 + rng() * 0.08;
      const lx = x + (x2 - x) * t + nx * length * bend * t * (1 - t);
      const ly = y + (y2 - y) * t + ny * length * bend * t * (1 - t);
      const side = i % 2 === 0 ? 1 : -1;
      leavesShape(
        ctx,
        lx,
        ly,
        angle + side * (0.55 + rng() * 0.35),
        25 + rng() * 14,
        7 + rng() * 2.5
      );
    }
  }

  const children = depth > 2 ? 2 : rng() > 0.52 ? 3 : 2;
  const spread = 0.42 + rng() * 0.22;
  for (let i = 0; i < children; i++) {
    const offset =
      children === 2
        ? (i === 0 ? -spread : spread)
        : (i - 1) * spread;
    growBranch(
      ctx,
      rng,
      x2,
      y2,
      angle + offset + (rng() - 0.5) * 0.18,
      length * (0.64 + rng() * 0.12),
      width * 0.64,
      depth - 1
    );
  }
}

function drawGround(ctx: CanvasRenderingContext2D, rng: () => number) {
  // Curved solid base — welds the composition to the bottom frame.
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, 1188);
  ctx.bezierCurveTo(170, 1160, 330, 1182, 505, 1166);
  ctx.bezierCurveTo(680, 1150, 840, 1174, W, 1162);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  // Reeds and grass blades.
  for (let i = 0; i < 92; i++) {
    const x = 14 + rng() * (W - 28);
    const baseY = 1185 + rng() * 34;
    const height = 28 + rng() * 96;
    const lean = (rng() - 0.5) * 70;
    const bladeW = 5 + rng() * 7;
    ctx.save();
    ctx.translate(x, baseY);
    ctx.beginPath();
    ctx.moveTo(-bladeW, 0);
    ctx.quadraticCurveTo(lean * 0.35 - bladeW * 0.2, -height * 0.62, lean, -height);
    ctx.quadraticCurveTo(lean * 0.45 + bladeW * 0.4, -height * 0.48, bladeW, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Fern fronds at the left and right lower corners.
  const fern = (x: number, y: number, angle: number, length: number) => {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + dx * length * 0.55 + dy * length * 0.12,
      y + dy * length * 0.55 - dx * length * 0.12,
      x + dx * length,
      y + dy * length
    );
    ctx.stroke();
    for (let k = 1; k <= 8; k++) {
      const t = k / 9;
      const px = x + dx * length * t + dy * length * 0.11 * Math.sin(t * Math.PI);
      const py = y + dy * length * t - dx * length * 0.11 * Math.sin(t * Math.PI);
      const leafLen = 45 * (1 - t * 0.65);
      leavesShape(ctx, px, py, angle + 1.05, leafLen, 6.5);
      leavesShape(ctx, px, py, angle - 1.05, leafLen, 6.5);
    }
  };
  fern(110, 1190, -1.05, 230);
  fern(210, 1192, -0.78, 190);
  fern(918, 1188, -2.08, 235);
  fern(818, 1192, -2.37, 190);
  void rng;
}

type Pt = readonly [number, number];

/** Tapered polyline — each segment gets its own width, round caps weld joints. */
function limb(
  ctx: CanvasRenderingContext2D,
  pts: ReadonlyArray<Pt>,
  widths: ReadonlyArray<number>
) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let i = 0; i < pts.length - 1; i++) {
    ctx.lineWidth = (widths[i] + widths[i + 1]) / 2;
    ctx.beginPath();
    ctx.moveTo(pts[i][0], pts[i][1]);
    ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
    ctx.stroke();
  }
}

/** Antler tine — tapered in three steps so tips end in fine points. */
function antlerTine(
  ctx: CanvasRenderingContext2D,
  pts: ReadonlyArray<Pt>,
  w0: number,
  w1 = 3.2
) {
  const steps = 3;
  for (let s = 0; s < steps; s++) {
    const t0 = s / steps;
    const t1 = (s + 1) / steps;
    const seg: Pt[] = [];
    const sample = (t: number): Pt => {
      const f = Math.min(0.9999, Math.max(0, t)) * (pts.length - 1);
      const i = Math.floor(f);
      const k = f - i;
      const a = pts[i];
      const b = pts[Math.min(pts.length - 1, i + 1)];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    };
    for (let j = 0; j <= 4; j++) seg.push(sample(t0 + (t1 - t0) * (j / 4)));
    strokePath(
      ctx,
      seg,
      w0 + (w1 - w0) * ((t0 + t1) / 2)
    );
  }
}

function hoof(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  lean = 0
) {
  ctx.beginPath();
  ctx.moveTo(x - 5 + lean, y - 12);
  ctx.lineTo(x + 5 + lean, y - 12);
  ctx.lineTo(x + 8 + lean, y + 4);
  ctx.lineTo(x - 7 + lean, y + 4);
  ctx.closePath();
  ctx.fill();
}

function drawGrazingDeer(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(374, 1170);
  ctx.scale(0.78, 0.78);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Legs — two front, two hind, slightly staggered for depth.
  limb(ctx, [[218, -74], [232, -50], [231, -26], [223, -9], [220, -2]], [20, 12, 7, 5, 4]);
  hoof(ctx, 219, 0, 2);
  limb(ctx, [[192, -72], [208, -52], [210, -30], [203, -10], [200, -2]], [16, 10, 6, 5, 4]);
  hoof(ctx, 198, 0, 0);
  limb(ctx, [[116, -66], [112, -38], [108, -13], [108, -3]], [10, 7, 5, 4]);
  hoof(ctx, 107, 0, -1);
  limb(ctx, [[136, -66], [140, -38], [144, -13], [144, -3]], [9, 6, 5, 4]);
  hoof(ctx, 143, 0, 1);

  // Tail.
  ctx.beginPath();
  ctx.moveTo(236, -102);
  ctx.quadraticCurveTo(256, -96, 250, -76);
  ctx.quadraticCurveTo(242, -84, 228, -88);
  ctx.closePath();
  ctx.fill();

  // Body.
  ctx.beginPath();
  ctx.moveTo(110, -124);
  ctx.bezierCurveTo(136, -134, 172, -134, 204, -126);
  ctx.bezierCurveTo(230, -120, 244, -104, 240, -84);
  ctx.bezierCurveTo(236, -70, 226, -64, 210, -64);
  ctx.bezierCurveTo(178, -60, 146, -60, 120, -62);
  ctx.bezierCurveTo(102, -64, 90, -74, 88, -90);
  ctx.bezierCurveTo(86, -104, 94, -118, 110, -124);
  ctx.closePath();
  ctx.fill();

  // Neck and lowered head, mouth at the grass.
  ctx.beginPath();
  ctx.moveTo(132, -132);
  ctx.bezierCurveTo(112, -118, 92, -96, 68, -72);
  ctx.bezierCurveTo(54, -58, 40, -46, 24, -36);
  ctx.bezierCurveTo(12, -30, 2, -22, 0, -12);
  ctx.bezierCurveTo(-2, -2, 8, 2, 20, -4);
  ctx.bezierCurveTo(36, -14, 52, -30, 68, -48);
  ctx.bezierCurveTo(86, -66, 104, -80, 126, -88);
  ctx.bezierCurveTo(138, -94, 146, -106, 148, -118);
  ctx.closePath();
  ctx.fill();

  // Ears.
  ctx.beginPath();
  ctx.moveTo(38, -46);
  ctx.bezierCurveTo(44, -64, 58, -74, 74, -74);
  ctx.bezierCurveTo(70, -58, 58, -44, 44, -38);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(30, -42);
  ctx.bezierCurveTo(30, -58, 40, -72, 54, -78);
  ctx.bezierCurveTo(52, -62, 44, -46, 34, -36);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawStandingDeer(ctx: CanvasRenderingContext2D) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Antlers — solid branching beams drawn before the head.
  const a = (pts: ReadonlyArray<Pt>, w0: number, w1 = 3.4) =>
    antlerTine(ctx, pts, w0, w1);
  a([[528, 708], [514, 674], [502, 630], [504, 582], [522, 538], [544, 500]], 9, 4);
  a([[518, 684], [488, 660], [462, 626]], 7, 3.4);
  a([[506, 646], [476, 616], [458, 582]], 6.5, 3.2);
  a([[502, 606], [520, 574], [526, 540]], 6, 3);
  a([[506, 568], [482, 542], [466, 508]], 5.5, 3);
  a([[522, 538], [548, 516], [562, 484]], 5.5, 3);

  a([[556, 704], [574, 668], [596, 626], [612, 582], [608, 536], [590, 492]], 9, 4);
  a([[568, 676], [600, 654], [626, 632]], 7, 3.4);
  a([[592, 636], [624, 610], [646, 578]], 6.5, 3.2);
  a([[610, 596], [588, 566], [578, 530]], 6, 3);
  a([[612, 560], [640, 536], [656, 504]], 5.5, 3);
  a([[606, 530], [582, 508], [570, 476]], 5.5, 3);

  // Hind legs — heavy thigh, angled hock, fine cannon and hoof.
  limb(
    ctx,
    [[822, 972], [846, 1012], [866, 1044], [856, 1084], [838, 1130], [832, 1152]],
    [46, 34, 15, 12, 8, 7]
  );
  hoof(ctx, 827, 1162, 2);
  limb(
    ctx,
    [[788, 980], [808, 1020], [828, 1052], [822, 1090], [808, 1136], [802, 1152]],
    [38, 30, 13, 10, 7, 7]
  );
  hoof(ctx, 797, 1162, 0);

  // Front legs — shoulder, knee, slim cannon.
  limb(
    ctx,
    [[604, 966], [604, 1010], [608, 1062], [602, 1112], [598, 1152]],
    [22, 17, 11, 8, 7]
  );
  hoof(ctx, 594, 1162, -2);
  limb(
    ctx,
    [[640, 970], [646, 1012], [652, 1060], [660, 1108], [664, 1150]],
    [19, 15, 10, 8, 7]
  );
  hoof(ctx, 665, 1162, 2);

  // Tail.
  ctx.beginPath();
  ctx.moveTo(874, 912);
  ctx.bezierCurveTo(898, 910, 912, 928, 906, 954);
  ctx.bezierCurveTo(896, 948, 884, 940, 870, 938);
  ctx.closePath();
  ctx.fill();

  // Body — deep chest, straight back, rounded rump.
  ctx.beginPath();
  ctx.moveTo(604, 860);
  ctx.bezierCurveTo(662, 862, 742, 872, 810, 878);
  ctx.bezierCurveTo(846, 882, 878, 892, 892, 922);
  ctx.bezierCurveTo(902, 946, 886, 982, 846, 998);
  ctx.bezierCurveTo(800, 1014, 720, 1012, 656, 998);
  ctx.bezierCurveTo(612, 988, 574, 980, 554, 950);
  ctx.bezierCurveTo(540, 928, 546, 898, 566, 880);
  ctx.bezierCurveTo(578, 868, 590, 862, 604, 860);
  ctx.closePath();
  ctx.fill();

  // Neck and head — long neck, narrow muzzle.
  ctx.beginPath();
  ctx.moveTo(668, 876);
  ctx.bezierCurveTo(628, 842, 592, 790, 560, 738);
  ctx.bezierCurveTo(550, 720, 536, 708, 516, 710);
  ctx.bezierCurveTo(498, 712, 482, 724, 464, 738);
  ctx.bezierCurveTo(450, 748, 434, 754, 422, 760);
  ctx.bezierCurveTo(412, 765, 410, 775, 420, 781);
  ctx.bezierCurveTo(434, 790, 454, 786, 472, 778);
  ctx.bezierCurveTo(478, 796, 486, 824, 506, 850);
  ctx.bezierCurveTo(530, 884, 566, 910, 606, 926);
  ctx.bezierCurveTo(636, 920, 660, 898, 668, 876);
  ctx.closePath();
  ctx.fill();

  // Ears — two long leaf shapes behind the antler bases.
  ctx.beginPath();
  ctx.moveTo(536, 716);
  ctx.bezierCurveTo(536, 692, 548, 668, 570, 654);
  ctx.bezierCurveTo(574, 676, 564, 700, 548, 718);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(550, 714);
  ctx.bezierCurveTo(570, 692, 598, 680, 626, 682);
  ctx.bezierCurveTo(614, 704, 590, 722, 558, 728);
  ctx.closePath();
  ctx.fill();

  // Negative eye cutout.
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.ellipse(492, 742, 4.2, 2.3, -0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDeer(ctx: CanvasRenderingContext2D) {
  drawGrazingDeer(ctx);
  drawStandingDeer(ctx);
}

function drawZhivopis(ctx: CanvasRenderingContext2D, rng: () => number) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Trunk — thick, slightly bent, rooted in the ground band.
  strokePath(ctx, [[356, 1210], [330, 1088], [356, 962], [336, 842], [362, 716]], 54);
  strokePath(ctx, [[344, 900], [318, 822], [286, 742]], 25);
  strokePath(ctx, [[352, 826], [396, 752], [436, 688]], 24);

  // Main crown branches.
  growBranch(ctx, rng, 360, 726, -1.78, 250, 21, 4);
  growBranch(ctx, rng, 356, 704, -1.18, 292, 23, 5);
  growBranch(ctx, rng, 340, 760, -2.34, 238, 17, 4);
  growBranch(ctx, rng, 368, 756, -0.66, 248, 17, 4);
  growBranch(ctx, rng, 380, 668, -1.48, 210, 15, 4);

  // Ground, reeds and ferns.
  drawGround(ctx, rng);

  // Deer at the lower right.
  drawDeer(ctx);
}

function drawAbstrakciya(ctx: CanvasRenderingContext2D, rng: () => number) {
  const cx = 512;
  const cy = 604;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Warped topographic rings.
  const rings = 14;
  for (let i = 0; i < rings; i++) {
    const baseR = 46 + i * 61;
    const phase = 0.55 + i * 0.17;
    const wobbleA = 0.13 + 0.035 * Math.sin(i * 1.7);
    const wobbleB = 0.055;
    ctx.lineWidth = i % 3 === 0 ? 14 : 8.5;
    ctx.beginPath();
    const steps = 200;
    for (let s = 0; s <= steps; s++) {
      const a = (s / steps) * Math.PI * 2;
      const f =
        1 +
        wobbleA * Math.sin(3 * a + phase) +
        wobbleB * Math.sin(7 * a + i * 0.4) +
        0.028 * Math.sin(11 * a + 1.9);
      const r = baseR * f;
      const x = cx + Math.cos(a) * r * 0.96;
      const y = cy + Math.sin(a) * r * 1.03;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }

  // Curved radial ribs connect the rings into one rigid sheet.
  const ribs = 7;
  for (let k = 0; k < ribs; k++) {
    const baseAngle = (k / ribs) * Math.PI * 2 + 0.32;
    ctx.lineWidth = k % 2 === 0 ? 15 : 10;
    ctx.beginPath();
    for (let s = 0; s <= 90; s++) {
      const r = 10 + s * 9.4;
      const a = baseAngle + 0.13 * Math.sin(r * 0.0105 + k * 1.4) + r * 0.0007;
      const x = cx + Math.cos(a) * r * 0.96;
      const y = cy + Math.sin(a) * r * 1.03;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Centre medallion.
  ctx.beginPath();
  ctx.arc(cx, cy, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Brass-like droplets attached to selected rings.
  for (let k = 0; k < 16; k++) {
    const ringIndex = 1 + Math.floor(rng() * (rings - 2));
    const a = rng() * Math.PI * 2;
    const baseR = 46 + ringIndex * 61;
    const f =
      1 +
      0.15 * Math.sin(3 * a + 0.55 + ringIndex * 0.17) +
      0.055 * Math.sin(7 * a + ringIndex * 0.4);
    const r = baseR * f;
    const x = cx + Math.cos(a) * r * 0.96;
    const y = cy + Math.sin(a) * r * 1.03;
    ctx.beginPath();
    ctx.arc(x, y, 10 + (k % 3) * 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sweeping foreground arcs — painterly counterpoint to the rings.
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(-40, 1090);
  ctx.bezierCurveTo(220, 990, 410, 1110, 660, 1010);
  ctx.bezierCurveTo(820, 944, 950, 990, 1080, 900);
  ctx.stroke();
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-60, 250);
  ctx.bezierCurveTo(190, 150, 350, 270, 580, 190);
  ctx.bezierCurveTo(760, 126, 900, 180, 1090, 90);
  ctx.stroke();
}

export function drawOrnament(
  ctx: CanvasRenderingContext2D,
  key: OrnamentKey,
  mode: OrnamentMode = "albedo"
) {
  const fill = createMetalFill(ctx, mode);
  const rng = mulberry32(key === "zhivopis" ? 20261223 : 99173);
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = fill;
  if (key === "zhivopis") drawZhivopis(ctx, rng);
  else drawAbstrakciya(ctx, rng);
  ctx.restore();

  if (mode === "bump") {
    // Fine brushed-steel grain for the bump map.
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    const grain = mulberry32(771);
    for (let i = 0; i < 620; i++) {
      const x = grain() * W;
      const y = grain() * H;
      const len = 8 + grain() * 46;
      ctx.strokeStyle = `rgba(255,255,255,${0.025 + grain() * 0.06})`;
      ctx.lineWidth = 0.8 + grain() * 0.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y + (grain() - 0.5) * 3);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/** Browser-side canvas factory for the WebGL textures & 2D specimen. */
export function createOrnamentCanvas(
  key: OrnamentKey,
  mode: OrnamentMode = "albedo"
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (ctx) drawOrnament(ctx, key, mode);
  return canvas;
}
