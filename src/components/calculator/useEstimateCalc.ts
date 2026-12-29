"use client";

import { useMemo } from "react";
import { buildEstimate } from "./calc";
import type {
  CalculatorCatalog,
  CalculatorState,
  EstimateSpec,
} from "./estimate-types";

/** Live estimate: recomputed synchronously on every wizard state change. */
export function useEstimateCalc(
  state: CalculatorState,
  catalog: CalculatorCatalog
): EstimateSpec {
  return useMemo(() => buildEstimate(state, catalog), [state, catalog]);
}
