import type { ProductDto, ProductVariantDto } from "@/types/catalog";
import { getVariantSpecs } from "@/services/catalog-api";
import {
  colorLabel,
  getDefaultVariant,
  getFillingProducts,
  getFoundationProduct,
  getMetalLagProduct,
  getMetalPostProduct,
  getProfileWidthMm,
  resolveRalColor,
  resolveVariantForColor,
} from "./catalog-model";
import {
  unitLabelForUnit,
  type CalculatorCatalog,
  type CalculatorScenario,
  type CalculatorState,
  type EstimateCategory,
  type EstimateGroupSummary,
  type EstimateLine,
  type EstimateSpec,
  type EstimateUnit,
  type FenceState,
  type FillingType,
  type FoundationType,
  type GateState,
  type GateType,
  type RalColor,
} from "./estimate-types";
import { formatByn, formatNumber, formatBynValue } from "./format";

export { formatByn, formatBynValue };

/* ------------------------------------------------------------------ */
/* Engineering constants                                               */
/* ------------------------------------------------------------------ */

export const FENCE_SPAN_M = 2.5;
export const PICKET_GAP_MM = 50;
export const SECTION_3D_LENGTH_M = 2.5;
export const GATE_HEIGHT_M = 2;

export const FENCE_LENGTH_RANGE = { min: 4, max: 200 } as const;
export const FENCE_HEIGHT_RANGE = { min: 1, max: 3.5 } as const;
export const GATE_WIDTH_RANGE = { min: 2, max: 10 } as const;

export const CATEGORY_ORDER: EstimateCategory[] = [
  "materials",
  "hardware",
  "installation",
  "delivery",
];

export const FILLING_LABELS: Record<FillingType, string> = {
  proflist: "Профнастил",
  shtaketnik: "Евроштакетник",
  mesh3d: "3D-еврозабор",
  forged: "Ковка",
};

export const GATE_TYPE_LABELS: Record<GateType, string> = {
  sliding: "Откатные",
  swing: "Распашные",
};

export const FOUNDATION_LABELS: Record<FoundationType, string> = {
  screw: "Свайный",
  concrete: "Бетонный",
  none: "Без фундамента",
};

/* ------------------------------------------------------------------ */
/* Parsing / validation helpers                                        */
/* ------------------------------------------------------------------ */

/** Parse a user-entered positive dimension (comma or dot decimals). */
export function parseDimension(input: string): number | null {
  const normalized = input.trim().replace(",", ".");
  if (!/^\d{1,4}(?:\.\d{0,2})?$/.test(normalized)) return null;
  const clean = normalized.endsWith(".")
    ? normalized.slice(0, -1)
    : normalized;
  if (!clean) return null;
  const value = Number(clean);
  return Number.isFinite(value) ? value : null;
}

export function isDimensionValid(
  input: string,
  range: { min: number; max: number }
): boolean {
  const value = parseDimension(input);
  return value !== null && value >= range.min && value <= range.max;
}

/* ------------------------------------------------------------------ */
/* Small numeric helpers                                               */
/* ------------------------------------------------------------------ */

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function panelAreaM2(dimensions: string | null | undefined): number | null {
  if (!dimensions) return null;
  const nums = dimensions.match(/\d+(?:[.,]\d+)?/g);
  if (!nums || nums.length < 2) return null;
  const l = parseFloat(nums[0].replace(",", "."));
  const w = parseFloat(nums[1].replace(",", "."));
  if (!l || !w) return null;
  const area = (l / 1000) * (w / 1000);
  return area > 0 && area < 100 ? area : null;
}

/* ------------------------------------------------------------------ */
/* Line builders                                                       */
/* ------------------------------------------------------------------ */

interface CatalogLineInput {
  key: string;
  section: EstimateLine["section"];
  category: EstimateCategory;
  product: ProductDto;
  variant: ProductVariantDto;
  qty: number;
  unitLabel?: EstimateUnit;
  title?: string;
  subtitle?: string;
  colorName?: string;
  swatchHex?: string;
  note?: string;
  weightKg?: number;
}

function makeCatalogLine(input: CatalogLineInput): EstimateLine {
  const { product, variant } = input;
  const resolved = getVariantSpecs(product, variant);
  const onRequest = variant.onRequest === true || variant.priceByn <= 0;
  const priceByn = onRequest ? 0 : variant.priceByn;
  const qty = input.qty;
  const subtotalByn = onRequest ? 0 : round2(qty * priceByn);
  const weightKg =
    input.weightKg !== undefined
      ? round2(input.weightKg)
      : round2(qty * resolved.specs.weightKg);
  const pallets = resolved.itemsPerPallet
    ? Math.ceil(qty / resolved.itemsPerPallet)
    : 0;

  return {
    key: input.key,
    section: input.section,
    category: input.category,
    title: input.title ?? product.title,
    subtitle: input.subtitle,
    colorName: input.colorName ?? variant.colorName,
    swatchHex: input.swatchHex ?? variant.swatchHex,
    sku: variant.sku,
    imageUrl: variant.imageUrl || product.variants[0]?.imageUrl,
    qty,
    unitLabel:
      input.unitLabel ?? unitLabelForUnit(product.baseUnit),
    priceByn,
    subtotalByn,
    onRequest,
    note: input.note,
    weightKg,
    pallets,
    catalog: true,
    product,
    variant,
  };
}

interface RequestLineInput {
  key: string;
  section: EstimateLine["section"];
  category: EstimateCategory;
  title: string;
  subtitle?: string;
  colorName?: string;
  swatchHex?: string;
  qty: number;
  unitLabel: EstimateUnit;
  note?: string;
  /** true → «по запросу»; false → explicitly not required (e.g. no installation) */
  onRequest?: boolean;
}

function makeRequestLine(input: RequestLineInput): EstimateLine {
  const onRequest = input.onRequest ?? true;
  return {
    key: input.key,
    section: input.section,
    category: input.category,
    title: input.title,
    subtitle: input.subtitle,
    colorName: input.colorName,
    swatchHex: input.swatchHex,
    qty: input.qty,
    unitLabel: input.unitLabel,
    priceByn: 0,
    subtotalByn: 0,
    onRequest,
    note: input.note,
    weightKg: 0,
    pallets: 0,
    catalog: false,
  };
}

/* ------------------------------------------------------------------ */
/* Shared product resolution                                           */
/* ------------------------------------------------------------------ */

function findProduct(
  products: ProductDto[],
  productId: string | null | undefined
): ProductDto | undefined {
  return products.find((p) => p.id === productId);
}

function resolvedProductVariant(
  product: ProductDto,
  variantId: string | null | undefined,
  color: RalColor | null
): ProductVariantDto | undefined {
  return resolveVariantForColor(product, variantId, color?.id ?? null);
}

function fillingLineContent(
  product: ProductDto,
  variant: ProductVariantDto,
  qty: number,
  lengthM: number,
  heightM: number
): {
  qty: number;
  unitLabel: EstimateUnit;
  note: string;
  weightKg: number;
} | null {
  if (!Number.isFinite(qty) || qty <= 0) return null;
  const unitLabel = unitLabelForUnit(product.baseUnit);
  const resolved = getVariantSpecs(product, variant);

  if (product.baseUnit === "M2") {
    const areaM2 = qty;
    const sheetArea = panelAreaM2(resolved.specs.dimensions);
    const weightPerUnit = sheetArea
      ? resolved.specs.weightKg / sheetArea
      : resolved.specs.weightKg;
    const dims =
      resolved.specs.dimensions && resolved.specs.dimensions !== "—"
        ? `Лист ${resolved.specs.dimensions}`
        : "";
    return {
      qty: round1(areaM2),
      unitLabel,
      note: dims || `Площадь ${formatNumber(areaM2, 1)} м²`,
      weightKg: areaM2 * weightPerUnit,
    };
  }

  if (product.baseUnit === "MP") {
    const widthMm = getProfileWidthMm(product, variant);
    const linearMeters = Math.ceil(
      qty * (1000 / (widthMm + PICKET_GAP_MM))
    );
    return {
      qty: linearMeters,
      unitLabel,
      note: `Профиль ${formatNumber(widthMm)} мм · зазор ${PICKET_GAP_MM} мм`,
      weightKg: linearMeters * resolved.specs.weightKg,
    };
  }

  // PCS: 3D fence sections.
  const sections = Math.ceil(lengthM / SECTION_3D_LENGTH_M);
  return {
    qty: sections,
    unitLabel,
    note: `Секция ${formatNumber(SECTION_3D_LENGTH_M)} м · ${formatNumber(heightM)} м высота`,
    weightKg: sections * resolved.specs.weightKg,
  };
}

/* ------------------------------------------------------------------ */
/* Fence                                                               */
/* ------------------------------------------------------------------ */

interface ModuleCalc {
  lines: EstimateLine[];
  info: { label: string; value: string }[];
}

function buildFenceLines(
  fence: FenceState,
  catalog: CalculatorCatalog
): ModuleCalc {
  const lines: EstimateLine[] = [];
  const lengthM = parseDimension(fence.length);
  const heightM = parseDimension(fence.height);
  const dimsValid =
    lengthM !== null &&
    heightM !== null &&
    isDimensionValid(fence.length, FENCE_LENGTH_RANGE) &&
    isDimensionValid(fence.height, FENCE_HEIGHT_RANGE);

  const infoLength = lengthM !== null ? `${formatNumber(lengthM)} м` : "—";
  const infoHeight = heightM !== null ? `${formatNumber(heightM)} м` : "—";

  const fillingProducts = getFillingProducts(
    catalog.fenceProducts,
    fence.fillingType
  );
  const product =
    fence.fillingType === "forged"
      ? undefined
      : findProduct(fillingProducts, fence.productId) ?? fillingProducts[0];
  const color = resolveRalColor(product, fence.colorId);
  const variant = product
    ? resolvedProductVariant(product, fence.variantId, color)
    : undefined;

  const sections = dimsValid ? Math.max(1, Math.ceil(lengthM / FENCE_SPAN_M)) : 0;
  const pillars = sections > 0 ? sections + 1 : 0;
  const areaM2 = dimsValid ? round1(lengthM * heightM) : 0;

  if (dimsValid && fence.fillingType === "forged") {
    lines.push(
      makeRequestLine({
        key: "fence-forged",
        section: "fence",
        category: "materials",
        title: "Кованые секции по эскизу",
        subtitle: `Забор ${formatNumber(lengthM)} × ${formatNumber(heightM)} м`,
        colorName: colorLabel(color),
        swatchHex: color?.hex,
        qty: areaM2,
        unitLabel: "м²",
        note: "Индивидуальный рисунок · цвет по согласованию",
      })
    );
  } else if (dimsValid && product && variant) {
    const content = fillingLineContent(
      product,
      variant,
      areaM2,
      lengthM,
      heightM
    );
    if (content) {
      lines.push(
        makeCatalogLine({
          key: "fence-filling",
          section: "fence",
          category: "materials",
          product,
          variant,
          qty: content.qty,
          unitLabel: content.unitLabel,
          colorName: colorLabel(color) ?? variant.colorName,
          swatchHex: color?.hex ?? variant.swatchHex,
          note: content.note,
          weightKg: content.weightKg,
        })
      );
    }
  }

  const foundationProduct = getFoundationProduct(
    catalog,
    fence.foundation,
    fence.fillingType
  );
  const foundationVariant = foundationProduct
    ? getDefaultVariant(foundationProduct)
    : undefined;
  const usesPileAsPost =
    fence.fillingType === "mesh3d" &&
    fence.foundation === "screw" &&
    foundationProduct !== null;

  if (dimsValid && sections > 0 && pillars > 0) {
    // Metal posts (not for forged; 3D + screw pile uses the pile as a post).
    if (fence.fillingType !== "forged" && !usesPileAsPost) {
      const post = getMetalPostProduct(catalog);
      const postVariant = post ? getDefaultVariant(post) : undefined;
      if (post && postVariant) {
        lines.push(
          makeCatalogLine({
            key: "fence-posts",
            section: "fence",
            category: "materials",
            product: post,
            variant: postVariant,
            qty: pillars,
            unitLabel: "шт.",
            note: `Стойки каркаса · ${pillars} шт под пролёты ${formatNumber(FENCE_SPAN_M)} м`,
            colorName: postVariant.colorName,
          })
        );
      }
    }

    // Two lags per span (not for 3D mesh or forged).
    if (fence.fillingType !== "forged" && fence.fillingType !== "mesh3d") {
      const lag = getMetalLagProduct(catalog);
      const lagVariant = lag ? getDefaultVariant(lag) : undefined;
      if (lag && lagVariant) {
        const lagQty = sections * 2;
        lines.push(
          makeCatalogLine({
            key: "fence-lags",
            section: "fence",
            category: "materials",
            product: lag,
            variant: lagVariant,
            qty: lagQty,
            unitLabel: "шт.",
            note: `2 лаги на секцию · ${sections} секций`,
            colorName: lagVariant.colorName,
          })
        );
      }
    }

    // Foundation under every post.
    if (foundationProduct && foundationVariant) {
      const note =
        fence.foundation === "screw"
          ? fence.fillingType === "mesh3d"
            ? "Винтовая свая под 3D-секции"
            : "Винтовая свая под каждую стойку"
          : "Бетонный фундамент под каждую стойку";
      lines.push(
        makeCatalogLine({
          key: "fence-foundation",
          section: "fence",
          category: "materials",
          product: foundationProduct,
          variant: foundationVariant,
          qty: pillars,
          unitLabel: "шт.",
          note,
          colorName: foundationVariant.colorName,
        })
      );
    }
  }

  const info = [
    { label: "Длина забора", value: infoLength },
    { label: "Высота", value: infoHeight },
    {
      label: "Секций по 2,5 м",
      value: sections > 0 ? String(sections) : "—",
    },
    { label: "Столбов", value: pillars > 0 ? String(pillars) : "—" },
    { label: "Заполнение", value: FILLING_LABELS[fence.fillingType] },
    {
      label: "Цвет",
      value: color ? colorLabel(color) ?? "—" : "По согласованию",
    },
    { label: "Фундамент", value: FOUNDATION_LABELS[fence.foundation] },
  ];

  return { lines, info };
}

/* ------------------------------------------------------------------ */
/* Gate                                                                */
/* ------------------------------------------------------------------ */

function buildGateLines(gate: GateState): ModuleCalc {
  const lines: EstimateLine[] = [];
  const widthM = parseDimension(gate.width);
  const widthValid =
    widthM !== null && isDimensionValid(gate.width, GATE_WIDTH_RANGE);

  const gateTypeLabel = GATE_TYPE_LABELS[gate.gateType];
  const gateTypeLowerCase = gateTypeLabel.toLowerCase();

  if (widthValid) {
    lines.push(
      makeRequestLine({
        key: "gate-manufacturing",
        section: "gate",
        category: "materials",
        title: `Ворота ${gateTypeLowerCase}`,
        subtitle: `Проём ${formatNumber(widthM)} м · ${
          gate.automation ? "с автоматикой" : "без автоматики"
        }`,
        qty: 1,
        unitLabel: "усл.",
        note: "Изготовление под проём, доставка и монтаж после замера",
      })
    );

    if (gate.automation) {
      lines.push(
        makeRequestLine({
          key: "gate-automation",
          section: "gate",
          category: "hardware",
          title: "Автоматика для ворот",
          subtitle: gateTypeLabel,
          qty: 1,
          unitLabel: "усл.",
          note: "Подбор привода под параметры ворот",
        })
      );
    }
  }

  const info = [
    {
      label: "Ширина проёма",
      value: widthM !== null ? `${formatNumber(widthM)} м` : "—",
    },
    { label: "Тип ворот", value: gateTypeLabel },
    { label: "Автоматика", value: gate.automation ? "Да" : "Нет" },
  ];

  return { lines, info };
}

function addServiceLines(lines: EstimateLine[], scenario: CalculatorScenario): void {
  lines.push(
    makeRequestLine({
      key: "service-delivery",
      section: "delivery",
      category: "delivery",
      title: "Доставка",
      subtitle:
        scenario === "complex" ? "Минск и Минская область" : undefined,
      qty: 1,
      unitLabel: "усл.",
      note: "Стоимость рассчитает менеджер",
    }),
    makeRequestLine({
      key: "service-installation",
      section: "delivery",
      category: "installation",
      title: "Монтаж",
      qty: 1,
      unitLabel: "усл.",
      note: "Стоимость рассчитает менеджер после замера",
    })
  );
}

/* ------------------------------------------------------------------ */
/* Params for lead payload                                             */
/* ------------------------------------------------------------------ */

function buildParams(
  state: CalculatorState,
  catalog: CalculatorCatalog,
  scenario: CalculatorScenario
): Record<string, string | number | boolean | undefined> {
  const params: Record<string, string | number | boolean | undefined> = {};
  const hasFence = scenario === "fence" || scenario === "complex";
  const hasGate = scenario === "gate" || scenario === "complex";

  if (hasFence) {
    const f = state.fence;
    const length = parseDimension(f.length);
    const height = parseDimension(f.height);
    if (length !== null) params.fenceLengthM = length;
    if (height !== null) params.fenceHeightM = height;
    params.fenceFilling = f.fillingType;
    const products = getFillingProducts(catalog.fenceProducts, f.fillingType);
    const product =
      f.fillingType === "forged"
        ? undefined
        : findProduct(products, f.productId) ?? products[0];
    const color = resolveRalColor(product, f.colorId);
    const variant = product
      ? resolvedProductVariant(product, f.variantId, color)
      : undefined;
    if (f.fillingType === "forged") params.fenceProduct = "Ковка по эскизу";
    if (product) params.fenceProduct = product.title;
    if (product) params.fenceProductSlug = product.slug;
    if (variant) params.fenceVariantSku = variant.sku;
    params.fenceColor = colorLabel(color) ?? "По согласованию";
    params.fenceFoundation = f.foundation;
  }

  if (hasGate) {
    const g = state.gate;
    const width = parseDimension(g.width);
    if (width !== null) params.gateWidthM = width;
    params.gateType = g.gateType;
    params.gateAutomation = g.automation;
  }

  return params;
}

/* ------------------------------------------------------------------ */
/* Main estimate builder                                               */
/* ------------------------------------------------------------------ */

function summarizeGroups(lines: EstimateLine[]): EstimateGroupSummary[] {
  return CATEGORY_ORDER.map((category) => {
    const items = lines.filter((l) => l.category === category);
    return {
      category,
      totalByn: round2(
        items.reduce((sum, l) => sum + (l.onRequest ? 0 : l.subtotalByn), 0)
      ),
      positions: items.length,
      onRequestCount: items.filter((l) => l.onRequest).length,
    };
  });
}

export function buildEstimate(
  state: CalculatorState,
  catalog: CalculatorCatalog
): EstimateSpec {
  const scenario: CalculatorScenario = state.scenario ?? "fence";
  const hasFence = scenario === "fence" || scenario === "complex";
  const hasGate = scenario === "gate" || scenario === "complex";

  const lines: EstimateLine[] = [];
  const info: { label: string; value: string }[] = [];

  if (hasFence) {
    const fence = buildFenceLines(state.fence, catalog);
    lines.push(...fence.lines);
    info.push(
      ...fence.info.map((item) => ({
        label: scenario === "complex" ? `Забор · ${item.label.toLowerCase()}` : item.label,
        value: item.value,
      }))
    );
  }
  if (hasGate) {
    const gate = buildGateLines(state.gate);
    lines.push(...gate.lines);
    info.push(
      ...gate.info.map((item) => ({
        label: scenario === "complex" ? `Ворота · ${item.label.toLowerCase()}` : item.label,
        value: item.value,
      }))
    );
  }
  addServiceLines(lines, scenario);

  const totalByn = round2(
    lines.reduce((sum, line) => sum + (line.onRequest ? 0 : line.subtotalByn), 0)
  );
  const totalWeightKg = round2(lines.reduce((sum, line) => sum + line.weightKg, 0));
  const totalPallets = lines.reduce((sum, line) => sum + line.pallets, 0);
  const groups = summarizeGroups(lines);

  return {
    scenario,
    params: buildParams(state, catalog, scenario),
    info,
    lines,
    groups,
    totalByn,
    totalWeightKg,
    totalPallets,
    onRequestCount: lines.filter((line) => line.onRequest).length,
    catalogLines: lines.filter((line) => line.catalog && !line.onRequest).length,
  };
}
