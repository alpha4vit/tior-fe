import {
  getDefaultVariant,
  getFillingProducts,
  getProductRalOptions,
  isRalVariantProduct,
  ralCodeFromColor,
  resolveVariantForColor,
} from "./catalog-model";
import type {
  CalculatorCatalog,
  CalculatorScenario,
  CalculatorState,
  FenceState,
  FillingType,
  FoundationType,
  GateState,
  GateType,
} from "./estimate-types";
import type { ProductDto } from "@/types/catalog";

export type CalculatorAction =
  | { type: "SELECT_SCENARIO"; scenario: CalculatorScenario }
  | { type: "BACK_TO_SCENARIOS" }
  | { type: "SET_FENCE_DIMENSION"; field: "length" | "height"; value: string }
  | { type: "SET_FENCE_FILLING_TYPE"; value: FillingType }
  | { type: "SET_FENCE_PRODUCT"; productId: string }
  | { type: "SET_FENCE_VARIANT"; variantId: string }
  | { type: "SET_FENCE_COLOR"; colorId: string }
  | { type: "SET_FENCE_FOUNDATION"; value: FoundationType }
  | { type: "SET_GATE_WIDTH"; value: string }
  | { type: "SET_GATE_TYPE"; value: GateType }
  | { type: "SET_GATE_AUTOMATION"; value: boolean }
  | { type: "SKIP_GATE" };

interface Selection {
  productId: string | null;
  variantId: string | null;
  colorId: string | null;
}

function reconcileSelection(
  product: ProductDto | undefined,
  currentColorId: string | null
): Selection {
  if (!product) {
    return { productId: null, variantId: null, colorId: null };
  }

  if (isRalVariantProduct(product)) {
    const options = getProductRalOptions(product);
    const color =
      options.find((c) => c.id === currentColorId) ?? options[0] ?? null;
    const variant =
      resolveVariantForColor(product, null, color?.id ?? null) ??
      getDefaultVariant(product);
    return {
      productId: product.id,
      variantId: variant?.id ?? null,
      colorId: color?.id ?? null,
    };
  }

  const variant = getDefaultVariant(product);
  return {
    productId: product.id,
    variantId: variant?.id ?? null,
    colorId: null,
  };
}

function applyFillingType(
  current: { fillingType: FillingType; colorId: string | null },
  fillingType: FillingType,
  catalog: CalculatorCatalog
): Selection & { fillingType: FillingType } {
  if (fillingType === "forged") {
    return {
      fillingType,
      ...reconcileSelection(undefined, current.colorId),
    };
  }
  const products = getFillingProducts(catalog.fenceProducts, fillingType);
  return {
    fillingType,
    ...reconcileSelection(products[0], current.colorId),
  };
}

export function buildInitialState(catalog: CalculatorCatalog): CalculatorState {
  const fenceProducts = getFillingProducts(catalog.fenceProducts, "proflist");
  const fenceSelection = reconcileSelection(fenceProducts[0], null);
  const fence: FenceState = {
    length: "20",
    height: "2",
    fillingType: "proflist",
    ...fenceSelection,
    foundation: "screw",
  };

  const gate: GateState = {
    width: "4",
    gateType: "sliding",
    automation: false,
  };

  return {
    scenario: null,
    fence,
    gate,
  };
}

export function reduceCalculatorState(
  state: CalculatorState,
  action: CalculatorAction,
  catalog: CalculatorCatalog
): CalculatorState {
  switch (action.type) {
    case "SELECT_SCENARIO":
      return { ...state, scenario: action.scenario };

    case "BACK_TO_SCENARIOS":
      return { ...state, scenario: null };

    case "SKIP_GATE":
      return state.scenario === "complex"
        ? { ...state, scenario: "fence" }
        : state;

    case "SET_FENCE_DIMENSION":
      return {
        ...state,
        fence: { ...state.fence, [action.field]: action.value },
      };

    case "SET_FENCE_FILLING_TYPE": {
      const next = applyFillingType(state.fence, action.value, catalog);
      return { ...state, fence: { ...state.fence, ...next } };
    }

    case "SET_FENCE_PRODUCT": {
      const products = getFillingProducts(
        catalog.fenceProducts,
        state.fence.fillingType
      );
      const product = products.find((p) => p.id === action.productId);
      if (!product) return state;
      const selection = reconcileSelection(product, state.fence.colorId);
      return { ...state, fence: { ...state.fence, ...selection } };
    }

    case "SET_FENCE_VARIANT": {
      const products = getFillingProducts(
        catalog.fenceProducts,
        state.fence.fillingType
      );
      const product =
        products.find((p) => p.id === state.fence.productId) ?? products[0];
      if (!product?.variants.some((v) => v.id === action.variantId)) {
        return state;
      }
      return {
        ...state,
        fence: { ...state.fence, variantId: action.variantId },
      };
    }

    case "SET_FENCE_COLOR": {
      const products = getFillingProducts(
        catalog.fenceProducts,
        state.fence.fillingType
      );
      const product =
        state.fence.fillingType === "forged"
          ? undefined
          : products.find((p) => p.id === state.fence.productId) ?? products[0];
      const match = product?.variants.find(
        (v) => ralCodeFromColor(v.colorName) === action.colorId
      );
      if (!match) return state;
      return {
        ...state,
        fence: {
          ...state.fence,
          colorId: action.colorId,
          variantId: match.id,
        },
      };
    }

    case "SET_FENCE_FOUNDATION":
      return {
        ...state,
        fence: { ...state.fence, foundation: action.value },
      };

    case "SET_GATE_WIDTH":
      return { ...state, gate: { ...state.gate, width: action.value } };

    case "SET_GATE_TYPE":
      if (state.gate.gateType === action.value) return state;
      return { ...state, gate: { ...state.gate, gateType: action.value } };

    case "SET_GATE_AUTOMATION":
      return {
        ...state,
        gate: { ...state.gate, automation: action.value },
      };

    default:
      return state;
  }
}
