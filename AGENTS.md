# AGENTS.md — TIOR Catalog Engineering Rules

Authoritative engineering & motion rules for all AI coding agents. Read together with `DESIGN_SYSTEM.md` (visual source of truth). Dark Monolith theme is mandatory for all pages.

## 1. Motion Philosophy — "Precision Engineering / Tactile Hardware"

- Animations must feel crisp, weighted, and responsive — never floaty, slow, or bouncy.
- Standard easing: `cubic-bezier(0.22, 1, 0.36, 1)`; durations `150ms–250ms`.
- Always wrap animated overlays/drawers in `<AnimatePresence>` so exit animations play before unmount.
- Keep Server Components (`page.tsx`) clean: isolate `framer-motion` inside small `"use client"` wrappers so SSR/SEO is never compromised.
- Respect `prefers-reduced-motion`: provide instant/static fallback where practical.

## 2. Component Motion Rules

| Component | Rule |
|-----------|------|
| Drawers & modals (filter sidebar, cart, mobile panels) | Backdrop fade `opacity 0→1` `200ms`; panel slides `x: "-100%"→0` / `"100%"→0` `250ms` ease-out |
| Accordions ("Все коллекции", filter groups) | `height: 0→"auto"` + `opacity` `200ms`; chevron `rotate: 180deg` |
| Buttons & cards | `whileTap={{ scale: 0.97 }}` on primary buttons, steppers, chips; subtle hover border-glow on cards (CSS `transition-spec` is fine for color/border) |
| Checkboxes, toggles, swatches | Checkmark `pathLength 0→1` `150ms`; sliding pill via `layoutId` on segmented toggles (`шт./м²`, tabs); scale/ring transition on RAL swatches |
| Lists & filter results | Staggered entrance `staggerChildren: 0.03`, `y: 8→0`, `opacity 0→1` on product grids after data updates |

## 3. Architecture Rules

- Prices/dimensions/SKUs/RAL codes: `JetBrains Mono` + `tabular-nums` only.
- Catalog data flows through `src/services/catalog-api.ts` — never hardcode product data in components.
- All internal navigation uses `next/link`; all interactive islands live under `src/components/` with `"use client"`.
- TypeScript strict: zero `any`, DTOs in `src/types/` mirror the future Kotlin backend.

## Catalog Data Pipeline

- Scrape/seed generators live in `scripts/` (frontend) and `tior-backend/scripts/` (backend); output goes through Flyway migrations in `app/src/main/resources/db/migration/`.
- After applying any catalog seed/migration, run the idempotent dedupe pass so re-listed colorways collapse into single product cards:
  `cd tior-backend/scripts && .venv/bin/python merge_duplicate_products.py` (supports `--dry-run`).
- «Автоматика и видеодомофония» (`avtomatika`) is scraped by `tior-backend/scripts/scrape-automation.py` from ranex.by (WooCommerce Store API, category 161) and megador.duckdns.org (`/api/v1/products?section=…`). It downloads images to `tior/public/images/products/automation/`; afterwards run `darkify-product-images.py --root ../tior/public` and `scrape-automation.py --make-blobs` to fill `image_blob`. Non-masonry specs live in `products.attributes` (JSON `[{"name","value"}]`, V12) and render as a dynamic grid in `ProductDetailView` instead of the fixed brick 4×2 spec grid.
- «Комплектующие для заборов» (`komplektuyushchie`) is scraped by `tior-backend/scripts/scrape-fence-accessories.py` from ranex.by (parent category 153: caps 93, foundations 77, posts 56, hydro 156). Colour/RAL siblings merge into multi-variant masters (SKU digits encode colour — `accessory_sku_core` strips digits, dimensions stay in the title key). Images land in `tior/public/images/products/accessories/`; then `darkify-product-images.py` + `--make-blobs`. Specs (Материал/Размеры/Вес) go to `products.attributes`; the detail view auto-uses the hardware «Назначение и особенности» card and the sidebar shows Тип/Цвет/Материал facets (`equipmentTypes`/`finishes`/`materials` params).
