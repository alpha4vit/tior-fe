import {
  getFillingProducts,
  getProductRalOptions,
  resolveVariantForColor,
} from "./catalog-model";
import {
  FENCE_HEIGHT_RANGE,
  FENCE_LENGTH_RANGE,
  GATE_WIDTH_RANGE,
  isDimensionValid,
} from "./calc";
import type {
  CalculatorCatalog,
  CalculatorScenario,
  CalculatorState,
  StepModule,
} from "./estimate-types";

export type WizardStepId =
  | "fence-dimensions"
  | "fence-filling"
  | "fence-color"
  | "fence-foundation"
  | "gate-dimensions"
  | "gate-automation";

export interface WizardStepDef {
  id: WizardStepId;
  module: StepModule;
  title: string;
  hint: string;
}

export interface ScenarioMeta {
  id: CalculatorScenario;
  index: string;
  label: string;
  shortLabel: string;
  description: string;
}

export const SCENARIO_ORDER: CalculatorScenario[] = [
  "fence",
  "gate",
  "complex",
];

export const SCENARIO_META: Record<CalculatorScenario, ScenarioMeta> = {
  fence: {
    id: "fence",
    index: "01",
    label: "Забор",
    shortLabel: "Забор",
    description: "Габариты, заполнение, цвет и фундамент",
  },
  gate: {
    id: "gate",
    index: "02",
    label: "Ворота",
    shortLabel: "Ворота",
    description: "Тип, проём и автоматика — стоимость по запросу",
  },
  complex: {
    id: "complex",
    index: "03",
    label: "Забор + Ворота",
    shortLabel: "Комплекс",
    description: "Забор по каталогу, ворота — по запросу",
  },
};

export const MODULE_LABELS: Record<StepModule, string> = {
  fence: "Забор",
  gate: "Ворота",
};

export const STEP_DEFS: Record<WizardStepId, WizardStepDef> = {
  "fence-dimensions": {
    id: "fence-dimensions",
    module: "fence",
    title: "Какие габариты забора?",
    hint: "Длина участка и высота ограждения — по ним считаем секции, столбы и площадь заполнения.",
  },
  "fence-filling": {
    id: "fence-filling",
    module: "fence",
    title: "Чем заполнить пролёты?",
    hint: "Тип заполнения и конкретная модель из каталога. Цена и расход подтягиваются автоматически.",
  },
  "fence-color": {
    id: "fence-color",
    module: "fence",
    title: "В какой цвет покрасить?",
    hint: "Оттенок RAL из каталога для выбранной модели. Схема и сумма пересчитываются сразу.",
  },
  "fence-foundation": {
    id: "fence-foundation",
    module: "fence",
    title: "Какой фундамент заложить?",
    hint: "Основание под каждую стойку — винтовая свая, бетонный фундамент или подготовленная площадка.",
  },
  "gate-dimensions": {
    id: "gate-dimensions",
    module: "gate",
    title: "Какие ворота вам нужны?",
    hint: "Тип конструкции и ширина проёма. Высота полотна для схемы — 2,0 м; стоимость инженер рассчитает по запросу после замера.",
  },
  "gate-automation": {
    id: "gate-automation",
    module: "gate",
    title: "Нужна автоматика?",
    hint: "Оставим ручное открытие или подберём привод под ваши ворота. Стоимость автоматики — по запросу.",
  },
};

export const SCENARIO_FLOWS: Record<CalculatorScenario, WizardStepId[]> = {
  fence: [
    "fence-dimensions",
    "fence-filling",
    "fence-color",
    "fence-foundation",
  ],
  gate: ["gate-dimensions", "gate-automation"],
  complex: [
    "fence-dimensions",
    "fence-filling",
    "fence-color",
    "fence-foundation",
    "gate-dimensions",
    "gate-automation",
  ],
};

export function getScenarioSteps(scenario: CalculatorScenario): WizardStepDef[] {
  return SCENARIO_FLOWS[scenario].map((id) => STEP_DEFS[id]);
}

export function getScenarioStepCount(scenario: CalculatorScenario): number {
  return SCENARIO_FLOWS[scenario].length;
}

function fenceRalOptions(state: CalculatorState, catalog: CalculatorCatalog) {
  const selected = state.fence;
  if (selected.fillingType === "forged") return [];
  const products = getFillingProducts(
    catalog.fenceProducts,
    selected.fillingType
  );
  const product =
    products.find((p) => p.id === selected.productId) ?? products[0];
  return getProductRalOptions(product);
}

/** Step copy: the fence color step adapts when the selected model has no RAL variants. */
export function getStepHeader(
  step: WizardStepDef,
  state: CalculatorState,
  catalog: CalculatorCatalog
): { title: string; hint: string } {
  if (step.id === "fence-color" && fenceRalOptions(state, catalog).length === 0) {
    return {
      title: "Какой цвет у заполнения?",
      hint: "У выбранной модели нет фиксированных оттенков RAL в каталоге.",
    };
  }
  return { title: step.title, hint: step.hint };
}

export function isStepValid(
  stepId: WizardStepId,
  state: CalculatorState,
  catalog: CalculatorCatalog
): boolean {
  switch (stepId) {
    case "fence-dimensions":
      return (
        isDimensionValid(state.fence.length, FENCE_LENGTH_RANGE) &&
        isDimensionValid(state.fence.height, FENCE_HEIGHT_RANGE)
      );

    case "fence-filling": {
      if (state.fence.fillingType === "forged") return true;
      const products = getFillingProducts(
        catalog.fenceProducts,
        state.fence.fillingType
      );
      const product =
        products.find((p) => p.id === state.fence.productId) ?? products[0];
      if (!product || product.variants.length === 0) return false;
      return Boolean(
        resolveVariantForColor(product, state.fence.variantId, state.fence.colorId)
      );
    }

    case "fence-color": {
      const options = fenceRalOptions(state, catalog);
      return (
        options.length === 0 ||
        options.some((color) => color.id === state.fence.colorId)
      );
    }

    case "fence-foundation":
      return (
        state.fence.foundation === "screw" ||
        state.fence.foundation === "concrete" ||
        state.fence.foundation === "none"
      );

    case "gate-dimensions":
      return isDimensionValid(state.gate.width, GATE_WIDTH_RANGE);

    case "gate-automation":
      return true;

    default:
      return false;
  }
}
