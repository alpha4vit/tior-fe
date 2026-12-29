"use client";

import { useId, type ReactNode } from "react";
import {
  getFillingProducts,
  resolveRalColor,
  resolveVariantForColor,
} from "./catalog-model";
import {
  FENCE_SPAN_M,
  GATE_HEIGHT_M,
  GATE_WIDTH_RANGE,
  FENCE_HEIGHT_RANGE,
  FENCE_LENGTH_RANGE,
  GATE_TYPE_LABELS,
  parseDimension,
} from "./calc";
import { formatNumber } from "./format";
import type {
  CalculatorCatalog,
  CalculatorState,
  FillingType,
  GateType,
  StepModule,
} from "./estimate-types";
import type { ProductDto } from "@/types/catalog";

type PatternKind = "slats" | "ribs" | "rancho" | "pickets" | "mesh" | "forged";

const FALLBACK_COLOR = "#8A8A8E";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  const t = (clamp(value, inMin, inMax) - inMin) / (inMax - inMin);
  return outMin + t * (outMax - outMin);
}

function patternKindFor(
  product: ProductDto | undefined,
  fillingType: FillingType
): PatternKind {
  if (fillingType === "forged") return "forged";
  const sub = product?.subcategorySlug ?? "";
  if (sub.startsWith("zhalyuzi/")) return "slats";
  if (sub === "rancho") return "rancho";
  if (sub.startsWith("shtaketnik/")) return "pickets";
  if (fillingType === "mesh3d" || sub === "setka") return "mesh";
  if (fillingType === "proflist" || sub === "proflist" || sub === "pod-shtaketnik")
    return "ribs";
  return "ribs";
}

function resolveModuleColor(
  fillingType: FillingType,
  productId: string | null,
  variantId: string | null,
  colorId: string | null,
  catalog: CalculatorCatalog
): { color: string; code: string | null; kind: PatternKind } {
  const products = getFillingProducts(catalog.fenceProducts, fillingType);
  const product =
    fillingType === "forged"
      ? undefined
      : products.find((p) => p.id === productId) ?? products[0];
  const ral = resolveRalColor(product, colorId);
  if (ral) {
    return {
      color: ral.hex,
      code: ral.code,
      kind: patternKindFor(product, fillingType),
    };
  }
  const variant = product
    ? resolveVariantForColor(product, variantId, null)
    : undefined;
  return {
    color: variant?.swatchHex ?? FALLBACK_COLOR,
    code: null,
    kind: patternKindFor(product, fillingType),
  };
}

/* ------------------------------------------------------------------ */
/* Filling patterns                                                    */
/* ------------------------------------------------------------------ */

function FencePattern({
  x0,
  x1,
  y0,
  y1,
  kind,
  color,
}: {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  kind: PatternKind;
  color: string;
}) {
  const width = Math.max(0, x1 - x0);
  const height = Math.max(0, y1 - y0);
  if (width <= 0 || height <= 0) return null;

  if (kind === "pickets") {
    const spacing = 8.2;
    const picketWidth = 5;
    const count = Math.max(1, Math.floor(width / spacing));
    const nodes: ReactNode[] = [];
    for (let i = 0; i < count; i++) {
      const x = x0 + 1 + i * spacing;
      nodes.push(
        <rect
          key={i}
          x={x}
          y={y0}
          width={picketWidth}
          height={height}
          fill={color}
          stroke="rgba(255,255,255,0.16)"
          strokeWidth={0.45}
        />
      );
    }
    return (
      <g>
        <rect
          x={x0}
          y={y0}
          width={width}
          height={height}
          fill="rgba(17,17,19,0.72)"
        />
        {nodes}
        <rect
          x={x0}
          y={y0}
          width={width}
          height={height}
          fill="none"
          stroke="rgba(255,255,255,0.32)"
          strokeWidth={0.8}
        />
      </g>
    );
  }

  if (kind === "mesh") {
    const step = 8.5;
    const nodes: ReactNode[] = [];
    for (let x = x0 + step; x < x1; x += step) {
      nodes.push(
        <line
          key={`v-${x}`}
          x1={x}
          y1={y0}
          x2={x}
          y2={y1}
          stroke="rgba(255,255,255,0.20)"
          strokeWidth={0.45}
        />
      );
    }
    for (let y = y0 + step; y < y1; y += step) {
      nodes.push(
        <line
          key={`h-${y}`}
          x1={x0}
          y1={y}
          x2={x1}
          y2={y}
          stroke="rgba(255,255,255,0.20)"
          strokeWidth={0.45}
        />
      );
    }
    return (
      <g>
        <rect x={x0} y={y0} width={width} height={height} fill={color} opacity={0.22} />
        {nodes}
        <rect
          x={x0}
          y={y0}
          width={width}
          height={height}
          fill="none"
          stroke="rgba(255,255,255,0.36)"
          strokeWidth={0.9}
        />
        <line
          x1={x0}
          y1={(y0 + y1) / 2}
          x2={x1}
          y2={(y0 + y1) / 2}
          stroke={color}
          strokeWidth={1.1}
          opacity={0.9}
        />
      </g>
    );
  }

  if (kind === "forged") {
    const step = 15;
    const nodes: ReactNode[] = [];
    const midY = (y0 + y1) / 2;
    for (let x = x0 + 4; x < x1 - 4; x += step) {
      nodes.push(
        <path
          key={`f-${x}`}
          d={`M ${x} ${y1 - 4} C ${x + 2} ${midY + 8}, ${x + 11} ${midY + 6}, ${x + 9} ${y0 + 6} C ${x + 8} ${midY - 8}, ${x + 2} ${midY - 4}, ${x + 6} ${midY}`}
          fill="none"
          stroke={color}
          strokeWidth={1.1}
          strokeLinecap="round"
        />
      );
      nodes.push(
        <circle
          key={`d-${x}`}
          cx={x + 4}
          cy={midY}
          r={1.1}
          fill="rgba(255,255,255,0.45)"
        />
      );
    }
    return (
      <g>
        <rect x={x0} y={y0} width={width} height={height} fill={color} opacity={0.14} />
        {nodes}
        <line x1={x0} y1={y0 + 5} x2={x1} y2={y0 + 5} stroke="rgba(255,255,255,0.24)" strokeWidth={0.8} />
        <line x1={x0} y1={y1 - 5} x2={x1} y2={y1 - 5} stroke="rgba(255,255,255,0.24)" strokeWidth={0.8} />
        <rect
          x={x0}
          y={y0}
          width={width}
          height={height}
          fill="none"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth={0.9}
        />
      </g>
    );
  }

  // Solid sheet based fillings: slats / ribs / rancho.
  const nodes: ReactNode[] = [];
  if (kind === "slats") {
    const gap = Math.max(5.5, height / 12);
    for (let y = y0 + gap; y < y1 - 1; y += gap) {
      nodes.push(
        <line
          key={`s-${y}`}
          x1={x0}
          y1={y}
          x2={x1}
          y2={y}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={0.7}
        />
      );
      nodes.push(
        <line
          key={`sd-${y}`}
          x1={x0}
          y1={y + 1.2}
          x2={x1}
          y2={y + 1.2}
          stroke="rgba(0,0,0,0.28)"
          strokeWidth={0.8}
        />
      );
    }
  } else if (kind === "rancho") {
    const step = 13;
    for (let x = x0 + step; x < x1 - 2; x += step) {
      nodes.push(
        <line
          key={`r-${x}`}
          x1={x}
          y1={y0}
          x2={x}
          y2={y1}
          stroke="rgba(255,255,255,0.16)"
          strokeWidth={0.65}
        />
      );
    }
    nodes.push(
      <line key="rail-1" x1={x0} y1={y0 + height * 0.2} x2={x1} y2={y0 + height * 0.2} stroke="rgba(255,255,255,0.28)" strokeWidth={1.1} />,
      <line key="rail-2" x1={x0} y1={y0 + height * 0.8} x2={x1} y2={y0 + height * 0.8} stroke="rgba(255,255,255,0.28)" strokeWidth={1.1} />
    );
  } else {
    const step = 8.5;
    for (let x = x0 + step; x < x1 - 2; x += step) {
      nodes.push(
        <line
          key={`v-${x}`}
          x1={x}
          y1={y0 + 1}
          x2={x}
          y2={y1 - 1}
          stroke="rgba(255,255,255,0.16)"
          strokeWidth={0.6}
        />
      );
      nodes.push(
        <line
          key={`vd-${x}`}
          x1={x + 1}
          y1={y0 + 1}
          x2={x + 1}
          y2={y1 - 1}
          stroke="rgba(0,0,0,0.22)"
          strokeWidth={0.7}
        />
      );
    }
  }

  return (
    <g>
      <rect x={x0} y={y0} width={width} height={height} fill={color} />
      {nodes}
      <rect x={x0} y={y0} width={width} height={height} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={0.8} />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Structural elements                                                 */
/* ------------------------------------------------------------------ */

function Post({
  x,
  yTop,
  yBase,
  foundation = "none",
  taller = false,
}: {
  x: number;
  yTop: number;
  yBase: number;
  foundation?: "screw" | "concrete" | "none";
  taller?: boolean;
}) {
  const top = yTop - (taller ? 3 : 0);
  return (
    <g>
      {foundation === "screw" && (
        <>
          <line x1={x} y1={yBase} x2={x} y2={yBase + 12} stroke="rgba(255,255,255,0.42)" strokeWidth={1.6} strokeLinecap="round" />
          <path
            d={`M ${x - 4.5} ${yBase + 4} L ${x + 4.5} ${yBase + 6} L ${x - 4.5} ${yBase + 8} L ${x + 4.5} ${yBase + 10} L ${x} ${yBase + 12}`}
            fill="none"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth={1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {foundation === "concrete" && (
        <rect
          x={x - 5.5}
          y={yBase + 1}
          width={11}
          height={8}
          rx={1}
          fill="rgba(255,255,255,0.12)"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth={0.8}
        />
      )}
      <rect
        x={x - 2}
        y={top}
        width={4}
        height={yBase - top}
        rx={0.8}
        fill="#34343A"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth={0.75}
      />
      <rect x={x - 3} y={top - 1.5} width={6} height={2.6} rx={0.8} fill="#4A4A50" stroke="rgba(255,255,255,0.45)" strokeWidth={0.5} />
    </g>
  );
}

function FenceElevation({
  x0,
  x1,
  baseY,
  height,
  color,
  kind,
  foundation,
  visualSections,
}: {
  x0: number;
  x1: number;
  baseY: number;
  height: number;
  color: string;
  kind: PatternKind;
  foundation: "screw" | "concrete" | "none";
  visualSections: number;
}) {
  const y0 = baseY - height;
  const sections = Math.max(1, visualSections);
  const step = (x1 - x0) / sections;
  const posts: ReactNode[] = [];
  for (let i = 0; i <= sections; i++) {
    posts.push(
      <Post
        key={i}
        x={x0 + i * step}
        yTop={y0}
        yBase={baseY}
        foundation={foundation}
      />
    );
  }
  return (
    <g>
      <FencePattern x0={x0 + 2} x1={x1 - 2} y0={y0} y1={baseY} kind={kind} color={color} />
      {posts}
    </g>
  );
}

function GateElevation({
  x0,
  x1,
  baseY,
  height,
  color,
  kind,
  gateType,
  automation,
  showPosts = true,
  opacity = 1,
}: {
  x0: number;
  x1: number;
  baseY: number;
  height: number;
  color: string;
  kind: PatternKind;
  gateType: GateType;
  automation: boolean;
  showPosts?: boolean;
  opacity?: number;
}) {
  const y0 = baseY - height;
  const width = x1 - x0;
  const cx = (x0 + x1) / 2;

  return (
    <g opacity={opacity}>
      {gateType === "swing" ? (
        <>
          <FencePattern x0={x0 + 3} x1={cx - 1.2} y0={y0} y1={baseY} kind={kind} color={color} />
          <FencePattern x0={cx + 1.2} x1={x1 - 3} y0={y0} y1={baseY} kind={kind} color={color} />
          <line x1={cx} y1={y0} x2={cx} y2={baseY} stroke="rgba(17,17,19,0.9)" strokeWidth={1.4} />
          <rect x={cx - 5.5} y={baseY - height * 0.52} width={1.8} height={8} rx={0.9} fill="#E07A22" />
          <rect x={cx + 3.7} y={baseY - height * 0.52} width={1.8} height={8} rx={0.9} fill="#E07A22" />
          <circle cx={x0 + 1.5} cy={y0 + height * 0.25} r={1.4} fill="rgba(255,255,255,0.7)" />
          <circle cx={x0 + 1.5} cy={y0 + height * 0.75} r={1.4} fill="rgba(255,255,255,0.7)" />
          <circle cx={x1 - 1.5} cy={y0 + height * 0.25} r={1.4} fill="rgba(255,255,255,0.7)" />
          <circle cx={x1 - 1.5} cy={y0 + height * 0.75} r={1.4} fill="rgba(255,255,255,0.7)" />
        </>
      ) : (
        <>
          <FencePattern x0={x0 + 2} x1={x1 - 2} y0={y0} y1={baseY - 2} kind={kind} color={color} />
          <circle cx={x0 + width * 0.24} cy={baseY - 1.5} r={2.4} fill="#111113" stroke="rgba(255,255,255,0.55)" strokeWidth={0.8} />
          <circle cx={x0 + width * 0.76} cy={baseY - 1.5} r={2.4} fill="#111113" stroke="rgba(255,255,255,0.55)" strokeWidth={0.8} />
          <rect
            x={x0 - 5}
            y={baseY - 17}
            width={13}
            height={12}
            rx={2}
            fill={automation ? "#E07A22" : "#28282C"}
            stroke={automation ? "#F08A32" : "rgba(255,255,255,0.4)"}
            strokeWidth={0.8}
          />
          {automation && (
            <path
              d={`M ${x0 + 2.4} ${baseY - 14.6} L ${x0 + 0.6} ${baseY - 10.8} L ${x0 + 3.1} ${baseY - 10.8} L ${x0 + 1.4} ${baseY - 7.2}`}
              fill="none"
              stroke="#111113"
              strokeWidth={1.1}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          <line
            x1={cx + 18}
            y1={baseY - 6}
            x2={cx - 18}
            y2={baseY - 6}
            stroke="rgba(255,255,255,0.35)"
            strokeWidth={0.9}
            strokeDasharray="3 3"
          />
          <path
            d={`M ${cx - 14} ${baseY - 9} L ${cx - 19} ${baseY - 6} L ${cx - 14} ${baseY - 3}`}
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth={0.9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {showPosts && (
        <>
          <Post x={x0} yTop={y0} yBase={baseY} taller />
          <Post x={x1} yTop={y0} yBase={baseY} taller />
        </>
      )}
    </g>
  );
}

function DimLine({
  x0,
  x1,
  y,
  label,
  accent = false,
  fontSize = 10.5,
}: {
  x0: number;
  x1: number;
  y: number;
  label: string;
  accent?: boolean;
  fontSize?: number;
}) {
  const cx = (x0 + x1) / 2;
  const pillWidth = Math.max(28, label.length * fontSize * 0.63 + 9);
  return (
    <g>
      <line
        x1={x0}
        y1={y}
        x2={x1}
        y2={y}
        stroke={accent ? "#E07A22" : "rgba(255,255,255,0.28)"}
        strokeWidth={0.8}
      />
      <line x1={x0} y1={y - 3} x2={x0} y2={y + 3} stroke={accent ? "#E07A22" : "rgba(255,255,255,0.36)"} strokeWidth={0.8} />
      <line x1={x1} y1={y - 3} x2={x1} y2={y + 3} stroke={accent ? "#E07A22" : "rgba(255,255,255,0.36)"} strokeWidth={0.8} />
      <rect
        x={cx - pillWidth / 2}
        y={y - fontSize - 5}
        width={pillWidth}
        height={fontSize + 4}
        rx={3}
        fill="#111113"
      />
      <text
        x={cx}
        y={y - 4}
        textAnchor="middle"
        fontSize={fontSize}
        fill={accent ? "#F08A32" : "#F5F4F0"}
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {label}
      </text>
    </g>
  );
}

function ColorBadge({
  color,
  code,
  x = 338,
  y = 20,
}: {
  color: string;
  code: string | null;
  x?: number;
  y?: number;
}) {
  if (!code) return null;
  const text = code;
  const textWidth = text.length * 5.8;
  return (
    <g>
      <circle
        cx={x - textWidth - 9}
        cy={y - 3.2}
        r={3.4}
        fill={color}
        stroke="rgba(255,255,255,0.4)"
        strokeWidth={0.7}
      />
      <text
        x={x}
        y={y}
        textAnchor="end"
        fontSize={9.2}
        fill="rgba(245,244,240,0.58)"
        letterSpacing="0.04em"
      >
        {text}
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Scenes                                                              */
/* ------------------------------------------------------------------ */

function FenceScene({
  hasGate,
  fenceColor,
  fenceKind,
  fenceCode,
  gateColor,
  gateKind,
  lengthM,
  heightM,
  sections,
  foundation,
  gateWidthM,
  gateType,
  automation,
  activeModule,
}: {
  hasGate: boolean;
  fenceColor: string;
  fenceKind: PatternKind;
  fenceCode: string | null;
  gateColor: string;
  gateKind: PatternKind;
  lengthM: number | null;
  heightM: number | null;
  sections: number;
  foundation: "screw" | "concrete" | "none";
  gateWidthM: number | null;
  gateType: GateType;
  automation: boolean;
  activeModule: StepModule | null;
}) {
  const baseY = 154;
  const len = clamp(lengthM ?? 20, FENCE_LENGTH_RANGE.min, 100);
  const h = clamp(heightM ?? 2, FENCE_HEIGHT_RANGE.min, FENCE_HEIGHT_RANGE.max);
  const fenceHeight = mapRange(h, 1, 3.5, 48, 126);
  const gateHeight = mapRange(GATE_HEIGHT_M, 1, 3.5, 48, 126);
  const visualSections = Math.max(1, Math.min(sections > 0 ? sections : Math.ceil(len / FENCE_SPAN_M), 10));

  if (!hasGate) {
    const width = mapRange(len, 4, 100, 132, 270);
    const x0 = 180 - width / 2;
    const x1 = 180 + width / 2;
    const y0 = baseY - fenceHeight;
    const fenceAccent = activeModule === "fence";
    return (
      <g>
        <line x1={20} y1={baseY} x2={340} y2={baseY} stroke="rgba(255,255,255,0.18)" strokeWidth={0.9} />
        <line x1={20} y1={baseY + 4} x2={340} y2={baseY + 4} stroke="rgba(255,255,255,0.05)" strokeWidth={2} />
        <FenceElevation
          x0={x0}
          x1={x1}
          baseY={baseY}
          height={fenceHeight}
          color={fenceColor}
          kind={fenceKind}
          foundation={foundation}
          visualSections={visualSections}
        />
        {/* Height dimension */}
        <line x1={x0 - 10} y1={y0} x2={x0 - 10} y2={baseY} stroke="rgba(255,255,255,0.28)" strokeWidth={0.8} />
        <line x1={x0 - 14} y1={y0} x2={x0 - 6} y2={y0} stroke="rgba(255,255,255,0.36)" strokeWidth={0.8} />
        <line x1={x0 - 14} y1={baseY} x2={x0 - 6} y2={baseY} stroke="rgba(255,255,255,0.36)" strokeWidth={0.8} />
        <text
          x={x0 - 17}
          y={(y0 + baseY) / 2}
          textAnchor="middle"
          fontSize={9}
          fill="rgba(245,244,240,0.55)"
          transform={`rotate(-90 ${x0 - 17} ${(y0 + baseY) / 2})`}
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {heightM !== null ? `H ${formatNumber(heightM)} м` : "H —"}
        </text>
        <DimLine
          x0={x0}
          x1={x1}
          y={190}
          label={lengthM !== null ? `${formatNumber(lengthM)} м` : "—"}
          accent={fenceAccent}
          fontSize={11}
        />
        <ColorBadge color={fenceColor} code={fenceCode} />
      </g>
    );
  }

  // Complex: fence + gate side by side, centered as one composition.
  const gateWidth = clamp(gateWidthM ?? 4, GATE_WIDTH_RANGE.min, 10);
  const fenceW = mapRange(len, 4, 100, 150, 204);
  const gateW = mapRange(gateWidth, 2, 10, 54, 108);
  const gap = 18;
  const totalW = fenceW + gap + gateW;
  const startX = Math.max(16, (360 - totalW) / 2);
  const fenceX0 = startX;
  const fenceX1 = fenceX0 + fenceW;
  const gateX0 = fenceX1 + gap;
  const gateX1 = gateX0 + gateW;
  const fenceAccent = activeModule === "fence";
  const gateAccent = activeModule === "gate";

  return (
    <g>
      <line x1={16} y1={baseY} x2={344} y2={baseY} stroke="rgba(255,255,255,0.18)" strokeWidth={0.9} />
      <line x1={16} y1={baseY + 4} x2={344} y2={baseY + 4} stroke="rgba(255,255,255,0.05)" strokeWidth={2} />

      {/* Module captions */}
      <text x={fenceX0} y={20} fontSize={8.4} fill={fenceAccent ? "#F08A32" : "rgba(245,244,240,0.4)"} letterSpacing="0.12em">
        ЗАБОР
      </text>
      <text x={gateX0} y={20} fontSize={8.4} fill={gateAccent ? "#F08A32" : "rgba(245,244,240,0.4)"} letterSpacing="0.12em">
        ВОРОТА
      </text>

      <FenceElevation
        x0={fenceX0}
        x1={fenceX1}
        baseY={baseY}
        height={fenceHeight}
        color={fenceColor}
        kind={fenceKind}
        foundation={foundation}
        visualSections={Math.min(visualSections, 7)}
      />
      <GateElevation
        x0={gateX0}
        x1={gateX1}
        baseY={baseY}
        height={gateHeight}
        color={gateColor}
        kind={gateKind}
        gateType={gateType}
        automation={automation}
        opacity={gateAccent || activeModule === null ? 1 : 0.82}
      />

      <DimLine
        x0={fenceX0}
        x1={fenceX1}
        y={190}
        label={lengthM !== null ? `${formatNumber(lengthM)} м` : "—"}
        accent={fenceAccent}
        fontSize={9.6}
      />
      <DimLine
        x0={gateX0}
        x1={gateX1}
        y={190}
        label={gateWidthM !== null ? `${formatNumber(gateWidthM)} м` : "—"}
        accent={gateAccent}
        fontSize={9.6}
      />
      <ColorBadge color={fenceColor} code={fenceCode} x={fenceX1} />
    </g>
  );
}

function GateScene({
  widthM,
  color,
  kind,
  code,
  gateType,
  automation,
}: {
  widthM: number | null;
  color: string;
  kind: PatternKind;
  code: string | null;
  gateType: GateType;
  automation: boolean;
}) {
  const baseY = 154;
  const w = clamp(widthM ?? 4, GATE_WIDTH_RANGE.min, GATE_WIDTH_RANGE.max);
  const width = mapRange(w, 2, 10, 156, 286);
  const x0 = 180 - width / 2;
  const x1 = 180 + width / 2;
  const height = mapRange(GATE_HEIGHT_M, 1, 3.5, 48, 126);
  const y0 = baseY - height;

  return (
    <g>
      <line x1={20} y1={baseY} x2={340} y2={baseY} stroke="rgba(255,255,255,0.18)" strokeWidth={0.9} />
      <line x1={20} y1={baseY + 4} x2={340} y2={baseY + 4} stroke="rgba(255,255,255,0.05)" strokeWidth={2} />
      <GateElevation
        x0={x0}
        x1={x1}
        baseY={baseY}
        height={height}
        color={color}
        kind={kind}
        gateType={gateType}
        automation={automation}
      />
      <line x1={x0 - 12} y1={y0} x2={x0 - 12} y2={baseY} stroke="rgba(255,255,255,0.28)" strokeWidth={0.8} />
      <line x1={x0 - 16} y1={y0} x2={x0 - 8} y2={y0} stroke="rgba(255,255,255,0.36)" strokeWidth={0.8} />
      <line x1={x0 - 16} y1={baseY} x2={x0 - 8} y2={baseY} stroke="rgba(255,255,255,0.36)" strokeWidth={0.8} />
      <text
        x={x0 - 19}
        y={(y0 + baseY) / 2}
        textAnchor="middle"
        fontSize={9}
        fill="rgba(245,244,240,0.55)"
        transform={`rotate(-90 ${x0 - 19} ${(y0 + baseY) / 2})`}
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        H {formatNumber(GATE_HEIGHT_M)} м
      </text>
      <DimLine
        x0={x0}
        x1={x1}
        y={190}
        label={widthM !== null ? `${formatNumber(widthM)} м` : "—"}
        accent
        fontSize={11}
      />
      <text x={x0} y={21} fontSize={8.4} fill="rgba(245,244,240,0.4)" letterSpacing="0.12em">
        {GATE_TYPE_LABELS[gateType].toUpperCase()}
      </text>
      <ColorBadge color={color} code={code} />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Public component                                                    */
/* ------------------------------------------------------------------ */

interface ObjectDiagramProps {
  state: CalculatorState;
  catalog: CalculatorCatalog;
  activeModule?: StepModule | null;
}

export function ObjectDiagram({
  state,
  catalog,
  activeModule = null,
}: ObjectDiagramProps) {
  const rawId = useId();
  const gridId = `diagram-grid-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const scenario = state.scenario ?? "fence";

  const fenceColorInfo = resolveModuleColor(
    state.fence.fillingType,
    state.fence.productId,
    state.fence.variantId,
    state.fence.colorId,
    catalog
  );
  // Gate filling and colour are agreed after the measurement.
  const gateColor = FALLBACK_COLOR;
  const gateKind: PatternKind = "ribs";

  const fenceLength = parseDimension(state.fence.length);
  const fenceHeight = parseDimension(state.fence.height);
  const gateWidth = parseDimension(state.gate.width);
  const fenceSections =
    fenceLength !== null && fenceHeight !== null
      ? Math.max(1, Math.ceil(fenceLength / FENCE_SPAN_M))
      : 0;

  return (
    <svg
      viewBox="0 0 360 210"
      role="img"
      aria-label="Техническая схема объекта по выбранным параметрам"
      className="block h-auto w-full select-none font-mono"
      style={{ fontVariantNumeric: "tabular-nums" }}
    >
      <defs>
        <pattern
          id={gridId}
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 20 0 L 0 0 0 20"
            fill="none"
            stroke="rgba(255,255,255,0.045)"
            strokeWidth="0.7"
          />
        </pattern>
      </defs>
      <rect width="360" height="210" fill={`url(#${gridId})`} />
      {scenario === "gate" ? (
        <GateScene
          widthM={gateWidth}
          color={gateColor}
          kind={gateKind}
          code={null}
          gateType={state.gate.gateType}
          automation={state.gate.automation}
        />
      ) : (
        <FenceScene
          hasGate={scenario === "complex"}
          fenceColor={fenceColorInfo.color}
          fenceKind={fenceColorInfo.kind}
          fenceCode={fenceColorInfo.code}
          gateColor={gateColor}
          gateKind={gateKind}
          lengthM={fenceLength}
          heightM={fenceHeight}
          sections={fenceSections}
          foundation={state.fence.foundation}
          gateWidthM={gateWidth}
          gateType={state.gate.gateType}
          automation={state.gate.automation}
          activeModule={activeModule}
        />
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Card with SVG + mono spec strip                                     */
/* ------------------------------------------------------------------ */

function summaryFor(
  state: CalculatorState,
  catalog: CalculatorCatalog
): { label: string; value: string }[] {
  const scenario = state.scenario ?? "fence";

  if (scenario === "gate") {
    const width = parseDimension(state.gate.width);
    const valid =
      width !== null &&
      width >= GATE_WIDTH_RANGE.min &&
      width <= GATE_WIDTH_RANGE.max;
    return [
      { label: "Проём", value: valid ? `${formatNumber(width)} м` : "—" },
      { label: "Тип", value: GATE_TYPE_LABELS[state.gate.gateType] },
      {
        label: "Автоматика",
        value: state.gate.automation ? "Да" : "Нет",
      },
    ];
  }

  const length = parseDimension(state.fence.length);
  const height = parseDimension(state.fence.height);
  const valid =
    length !== null &&
    height !== null &&
    length >= FENCE_LENGTH_RANGE.min &&
    length <= FENCE_LENGTH_RANGE.max &&
    height >= FENCE_HEIGHT_RANGE.min &&
    height <= FENCE_HEIGHT_RANGE.max;
  const sections = valid ? Math.max(1, Math.ceil(length / FENCE_SPAN_M)) : 0;
  const pillars = sections > 0 ? sections + 1 : 0;
  const products = getFillingProducts(
    catalog.fenceProducts,
    state.fence.fillingType
  );
  const product =
    state.fence.fillingType === "forged"
      ? undefined
      : products.find((p) => p.id === state.fence.productId) ?? products[0];
  const color = resolveRalColor(product, state.fence.colorId);

  if (scenario === "complex") {
    const w = parseDimension(state.gate.width);
    const wValid =
      w !== null && w >= GATE_WIDTH_RANGE.min && w <= GATE_WIDTH_RANGE.max;
    return [
      { label: "Забор", value: valid ? `${formatNumber(length)} × ${formatNumber(height)} м` : "—" },
      { label: "Ворота", value: wValid ? `${formatNumber(w)} м` : "—" },
      { label: "Цвет забора", value: color?.code ?? "Согласуем" },
    ];
  }

  return [
    {
      label: "Длина × высота",
      value: valid
        ? `${formatNumber(length)} × ${formatNumber(height)} м`
        : "—",
    },
    {
      label: "Секции / столбы",
      value: sections > 0 ? `${sections} / ${pillars}` : "—",
    },
    { label: "Цвет", value: color?.code ?? "Согласуем" },
  ];
}

export function DiagramCard({
  state,
  catalog,
  activeModule = null,
  className = "",
}: ObjectDiagramProps & { className?: string }) {
  const summary = summaryFor(state, catalog);
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-white/10 bg-[#151517] ${className}`}
    >
      <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
          Схема объекта
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#E07A22]/90">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#E07A22]" />
          Live
        </span>
      </div>
      <div className="relative bg-[#111113]">
        <ObjectDiagram state={state} catalog={catalog} activeModule={activeModule} />
      </div>
      <div className="grid grid-cols-3 divide-x divide-white/[0.07] border-t border-white/[0.07]">
        {summary.map((item) => (
          <div
            key={item.label}
            className="flex min-w-0 flex-col justify-between px-3 py-2.5"
          >
            <div className="font-mono text-[9px] uppercase leading-[1.2] tracking-[0.08em] text-white/30">
              {item.label}
            </div>
            <div className="mt-1 truncate font-mono text-[11px] leading-tight tabular-nums text-white/80">
              {item.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
