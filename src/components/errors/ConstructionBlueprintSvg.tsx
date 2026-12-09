"use client";

import { motion } from "framer-motion";

/* ---------- Isometric brick-wall geometry ---------- */
const BRICK_W = 64;
const BRICK_H = 34;
const RISE = 6; // top-face vertical rise
const PITCH = BRICK_H + RISE; // 40 — rows touch exactly at the top ledge
const DEPTH_X = 10;
const ROWS = 6;
const WALL_W = 448;
const WALL_X = (640 - WALL_W) / 2; // 96
const BOTTOM_EDGE_Y = 300; // wall sits on plinth top edge

interface Faces {
  top: string;
  front: string;
  side: string;
}

const GRAPHITE: Faces = { top: "#34343A", front: "#27272B", side: "#1B1B1E" };
const COPPER: Faces = { top: "#E07A22", front: "#C26214", side: "#96470B" };

/** Row brick widths — running bond (перевязка): odd rows split into half-bricks. */
function rowWidths(row: number): number[] {
  if (row % 2 === 0) return Array(7).fill(BRICK_W);
  return [32, 64, 64, 64, 64, 64, 64, 32];
}

function brickTone(row: number, col: number, isLastCol: boolean): Faces {
  // Copper quoins at wall corners + scattered clinker headers
  if (col === 0 || isLastCol) return COPPER;
  if ((row * 7 + col) % 5 === 2) return COPPER;
  return GRAPHITE;
}

type AnimMode = "static" | "loop";

interface BrickProps {
  x: number;
  y: number; // front-face top y
  w: number;
  faces: Faces;
  mode?: AnimMode;
  /** Keyframe `times` for loop mode — synchronized per-brick build order. */
  times?: number[];
}

/** One isometric brick: top rhombus + front face + right side face. */
function IsoBrick({ x, y, w, faces, mode = "static", times }: BrickProps) {
  const h = BRICK_H;
  const topPts = `${x},${y} ${x + w},${y} ${x + w + DEPTH_X},${y - RISE} ${x + DEPTH_X},${y - RISE}`;
  const sidePts = `${x + w},${y} ${x + w + DEPTH_X},${y - RISE} ${x + w + DEPTH_X},${y - RISE + h} ${x + w},${y + h}`;

  const content = (
    <g>
      {/* top face — lightest */}
      <polygon points={topPts} fill={faces.top} stroke="rgba(255,255,255,0.14)" strokeWidth="0.75" />
      {/* right side face — darkest */}
      <polygon points={sidePts} fill={faces.side} stroke="rgba(255,255,255,0.1)" strokeWidth="0.75" />
      {/* front face — medium */}
      <rect x={x} y={y} width={w} height={h} fill={faces.front} stroke="rgba(255,255,255,0.16)" strokeWidth="0.75" />
      {/* crisp top edge highlight */}
      <line x1={x} y1={y} x2={x + w} y2={y} stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
    </g>
  );

  if (mode === "loop") {
    const t = times ?? [0, 0.05, 0.1, 0.15, 0.9, 1];
    return (
      <motion.g
        initial={{ opacity: 0, y: -14 }}
        animate={{
          opacity: [0, 0, 0.6, 1, 1, 0],
          y: [-14, -14, -7, 0, 0, 0],
        }}
        transition={{
          duration: 4.5,
          times: t,
          repeat: Infinity,
          ease: "easeOut",
        }}
      >
        {content}
      </motion.g>
    );
  }

  return content;
}

export function ConstructionBlueprintSvg({
  className = "mx-auto h-auto w-full max-w-[300px]",
}: {
  className?: string;
}) {
  // Pre-compute brick layout
  const DROP_START = 0.03;
  const DROP_END = 0.75;
  const LAND_FRAC = 0.05; // fraction of cycle for a single brick to land
  const FADE_START = 0.9;

  const bricks: {
    key: string;
    x: number;
    y: number;
    w: number;
    faces: Faces;
    mode: AnimMode;
    times?: number[];
  }[] = [];

  for (let r = 0; r < ROWS; r++) {
    const y = BOTTOM_EDGE_Y - BRICK_H - r * PITCH;
    const widths = rowWidths(r);
    const isTopRow = r === ROWS - 1;
    let cx = WALL_X;
    widths.forEach((w, c) => {
      const isLastCol = cx + w >= WALL_X + WALL_W - 1;
      // Top-right corner stays empty — unfinished section under construction
      if (isTopRow && cx + w > WALL_X + WALL_W - 140) {
        cx += w;
        return;
      }
      bricks.push({
        key: `${r}-${c}`,
        x: cx,
        y,
        w,
        faces: brickTone(r, c, isLastCol),
        mode: r < 3 ? "static" : "loop",
      });
      cx += w;
    });
  }

  // Sequential domino timing: every animated brick gets a global index
  // (bottom-to-top rows, left-to-right within a row) and its own keyframe
  // window inside the shared 4.5s cycle.
  const animBricks = bricks.filter((b) => b.mode === "loop");
  const N = animBricks.length;
  animBricks.forEach((b, i) => {
    const slot = DROP_END - DROP_START;
    const start = DROP_START + (i / N) * slot;
    const land = Math.min(start + LAND_FRAC, DROP_END);
    const mid = start + (land - start) / 2;
    b.times = [0, start, mid, land, FADE_START, 1];
  });

  return (
    <svg
      viewBox="0 0 640 380"
      role="img"
      aria-label="Чертёж: строительство кирпичной стены"
      className={className}
      fill="none"
    >
      {/* ===== 3D concrete plinth ===== */}
      <g>
        {/* top face */}
        <polygon
          points="76,300 568,300 578,291 86,291"
          fill="#1E1E22"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="1.2"
        />
        {/* left/front face */}
        <rect x="86" y="300" width="482" height="30" fill="#141416" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
        {/* right shadow face */}
        <polygon
          points="568,300 578,291 578,321 568,330"
          fill="#0D0D0F"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
        />
        {/* copper level line on plinth edge */}
        <line x1="90" y1="315" x2="564" y2="315" stroke="#E07A22" strokeWidth="1.2" strokeDasharray="10 6" opacity="0.7" />
      </g>

      {/* Ground datum */}
      <line x1="50" y1="336" x2="610" y2="336" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      <text x="56" y="352" fill="rgba(255,255,255,0.35)" fontSize="10" fontFamily="JetBrains Mono, monospace">
        ±0.000
      </text>

      {/* ===== Brick wall (drawn bottom-up) ===== */}
      {[...bricks]
        .sort((a, b) => {
          const ra = Math.round((BOTTOM_EDGE_Y - BRICK_H - a.y) / PITCH);
          const rb = Math.round((BOTTOM_EDGE_Y - BRICK_H - b.y) / PITCH);
          return ra - rb;
        })
        .map((b) => (
          <IsoBrick
            key={b.key}
            x={b.x}
            y={b.y}
            w={b.w}
            faces={b.faces}
            mode={b.mode}
            times={b.times}
          />
        ))}

      {/* ===== Copper dimension annotation ===== */}
      <g stroke="#E07A22" strokeWidth="1" fill="none" opacity="0.85">
        <line x1={WALL_X} y1="352" x2={WALL_X + WALL_W} y2="352" strokeDasharray="3 3" />
        <line x1={WALL_X} y1="346" x2={WALL_X} y2="358" />
        <line x1={WALL_X + WALL_W} y1="346" x2={WALL_X + WALL_W} y2="358" />
      </g>
      <text
        x={WALL_X + WALL_W / 2}
        y="368"
        fill="#E07A22"
        fontSize="11"
        fontFamily="JetBrains Mono, monospace"
        textAnchor="middle"
      >
        L=4500 мм · H=2100
      </text>
    </svg>
  );
}
