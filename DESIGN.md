---
name: TIOR Dark Monolith
description: Architectural showroom dark theme for the TIOR building-materials catalog (Minsk, BY)
colors:
  canvas: "#111113"
  surface: "#1A1A1D"
  surface-alt: "#1E1E20"
  surface-muted: "#28282C"
  border-subtle: "#2E2E32"
  border-strong: "rgba(255,255,255,0.1)"
  border-accent: "rgba(224,122,34,0.6)"
  text-primary: "#F5F4F0"
  text-secondary: "#9A999E"
  text-tertiary: "rgba(255,255,255,0.6)"
  accent-primary: "#E07A22"
  accent-hover: "#F08A32"
  accent-deep: "#D47A2A"
  status-instock: "#3D8B52"
  chip-bg: "rgba(255,255,255,0.1)"
typography:
  display:
    fontFamily: "Onest, sans-serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Onest, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Onest, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Onest, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.2
  price:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "18px"
    fontWeight: 500
    lineHeight: 1.2
    fontFeature: "tabular-nums"
  display-md:
    fontFamily: "Onest, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Onest, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "Onest, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: "Onest, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.4
  badge:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.2
  micro-lg:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "10px"
    fontWeight: 400
    lineHeight: 1.2
  micro:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "9px"
    fontWeight: 400
    lineHeight: 1.2
rounded:
  sm: "8px"
  md: "16px"
  lg: "24px"
spacing:
  grid: "16px"
  page-gutter: "20px"
components:
  button-primary:
    backgroundColor: "{colors.accent-primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
  card-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
  chip-glass:
    backgroundColor: "{colors.chip-bg}"
    textColor: "{colors.text-primary}"
    rounded: "9999px"
---

## Overview

TIOR is a building-materials catalog (bricks, fences, gates, hardware) for the Minsk market. The mandated visual world is **"Dark Monolith / Architectural Show-Room"**: a deep graphite canvas with a 32px blueprint grid signature, 1px structural borders instead of shadows, warm copper accents, and tabular mono numerals for every price, dimension, SKU and RAL code. The Zero-Fluff rule applies: UI communicates specs, not marketing. Full narrative spec lives in `DESIGN_SYSTEM.md`; this file is the machine-readable token layer agents must honor. All production pages use the dark theme — archived light themes exist only on demo routes `/v1` and `/v3`.

## Colors

- **Canvas** `#111113` — page background only, overlaid with the blueprint grid (`rgba(255,255,255,0.03)` lines, `background-size: 32px 32px`).
- **Surface** `#1A1A1D` / `#1E1E20` — bento tiles, product cards, drawers, modals.
- **Surface muted** `#28282C` — hover states, muted chips, disabled.
- **Borders** `rgba(255,255,255,0.1)` (`border-white/10`) default; hover `border-[#E07A22]/60`; structural `--border-subtle #2E2E32`.
- **Text** `#F5F4F0` primary, `#9A999E` secondary (specs/meta), `rgba(255,255,255,0.6)` tertiary/icons.
- **Accent** `#E07A22` copper for primary CTAs, active filters, calculator tiles; hover `#F08A32`; deep `#D47A2A`.
- **Status** `#3D8B52` strictly for "В наличии" / in-stock indicators.
- Liquid-glass chips over photography: `bg-white/10 backdrop-blur-md border border-white/20 text-white`.

## Typography

- **Onest** (400/600/700) for all UI text: H1 32px/700, H2 24px/600, tile titles 20px/600, body 15px/400.
- **JetBrains Mono** (400/500) mandatory for prices, dimensions, quantities, SKUs, RAL codes — always with `tabular-nums` (utility class `tabular-nums-mono` in `globals.css`).
- RAL format `RAL 8004` uppercase mono.

## Layout

- Container max-width `1440px`, grid gap `16px`, sticky header `64px`.
- Home bento: 4-col desktop / 2-col tablet / 1-col mobile; hero tiles span 2×2 (`min-height` 560/320/280px), standard tiles 280px.
- Radii: `16px` (rounded-2xl) bento tiles & cards; `8px` (rounded-lg) buttons, inputs, chips; pills `rounded-full`.
- Borders carry structure: `1px solid` borders replace shadows; `box-shadow-2xl` reserved for floating drawers.
- Blueprint grid signature is mandatory on all pages (32px, 0.03 white lines dark / 0.04 dark lines light; calculator tiles use 24px white grid at 0.08 opacity).

## Elevation & Depth

Flat by default: tonal layering via `#111113` → `#1A1A1D` → `#1E1E20` → `#28282C`. Real elevation only for overlays (drawers, modals) with `shadow-2xl` plus a top border. Glassmorphism (`backdrop-blur-md`) only for text/controls over hero photography, never as decoration.

## Shapes

`rounded-2xl` cards/tiles, `rounded-lg` controls, `rounded-full` chips/pills/swatches. RAL swatches: 20px circles, 2px border, copper active ring with double box-shadow. Lucide icons only, `strokeWidth 1.5` on 24px viewBox.

## Components

- **Primary CTA**: `bg-[#E07A22] hover:bg-[#F08A32]` copper, white text, `rounded-lg`; `whileTap scale 0.97` (framer-motion).
- **Product card**: `aspect-[4/3]` image, `#1A1A1D` surface, `border-white/10` → hover `border-[#E07A22]/60`, no transform on hover. Content: image → chip → title → mono spec row → mono price → `В корзину`.
- **Glass tag pill**: `bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white`, copper text/icon on group-hover.
- **Corner arrow**: borderless `ArrowUpRight` icon, `text-white/60` → hover `text-[#E07A22]` + `translate(0.5,-0.5)`.
- **Quote/on-request cards**: same surface, clickable `article role="button"` with Enter/Space; single copper banner CTA below grid.
- **Drawers**: bottom-sheet `max-h-[90dvh] rounded-t-3xl border-t border-white/15 bg-[#1A1A1D] shadow-2xl`; backdrop fade 200ms, panel slide 250ms.
- **Motion**: `cubic-bezier(0.22,1,0.36,1)`, 150–250ms; `transition-spec` utility for color/border/background; respects `prefers-reduced-motion`.

## Do's and Don'ts

- **Do** use mono tabular numerals for every number a user compares.
- **Do** keep 1px borders; never add drop shadows to static cards.
- **Do** keep CTAs copper; green is stock-status only.
- **Don't** introduce light-theme pages, marketing slogans, or hero-metric card grids.
- **Don't** put prices/RAL pickers on the home bento — they live on category/product pages.
- **Don't** animate layout properties; transform/opacity only.
