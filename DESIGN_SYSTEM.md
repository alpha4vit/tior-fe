# Design System: Architectural Materials Catalog (Minsk, BY)

## 1. Chosen Aesthetic & Core Philosophy
**Dual-Mode Hybrid: "Architectural Blueprint" (Light) / "Dark Monolith" (Dark)**  
- **Light:** Warm limestone canvas (`#F5F4F0`), crisp `1px` grid (`#E2E0D8`), pure white tiles (`#FFFFFF`), terracotta accent (`#C84B31`).  
- **Dark:** Deep graphite canvas (`#121214`), dark glassmorphic tiles (`#1E1E20`), warm copper accent (`#D47A2A`).  
- **Why:** Building materials demand tactile trust. Light mode mimics technical drawings; dark mode mimics showroom spotlighting. Both share identical layout math, typography, and interaction logic—only color tokens swap.  
- **Zero-Fluff Rule:** No marketing copy in UI. Every pixel communicates specs: dimensions (mm), RAL codes, dual-unit prices (BYN/шт. ↔ BYN/м²), stock status.  
- **Tactile Engineering:** `1px` structural borders (`border: 1px solid var(--border)`) replace shadows. Glassmorphism (`backdrop-blur-md`) only for text over hero photography.

---

## 2. Color Tokens

| Token Name | Light Mode HEX | Dark Mode HEX | Usage Rule |
|------------|----------------|---------------|------------|
| `--bg-canvas` | `#F5F4F0` (Warm Limestone) | `#121214` (Deep Graphite) | Main page background only |
| `--bg-surface` | `#FFFFFF` (Pure White) | `#1E1E20` (Dark Monolith) | Bento tiles, product cards, modals, dropdowns |
| `--bg-surface-muted` | `#ECEAE4` (Raw Plaster) | `#28282C` (Brushed Slate) | Hover states, muted badges, disabled chips |
| `--border-subtle` | `#E2E0D8` (Blueprint Line) | `#2E2E32` (Dark Seam) | 1px structural borders, dividers, input outlines |
| `--text-primary` | `#141416` (RAL 7021) | `#F5F4F0` (Chalk White) | Headings, primary copy, active nav |
| `--text-secondary` | `#6E6D72` (Slate Gray) | `#9A999E` (Mist Gray) | SKUs, labels, specs, meta, disabled text |
| `--accent-primary` | `#C84B31` (Terracotta) | `#D47A2A` (Warm Copper) | Primary CTAs, calculator tile, active RAL ring |
| `--accent-hover` | `#A83B24` | `#E08B3E` | CTA hover, active filter chip border |
| `--status-instock` | `#2E6F40` (Pine Green) | `#3D8B52` | Strictly for "В наличии" badges and status dots |

---

## 3. Typography & Tabular Numbers

| Role | Font Family | Weights | Size | Line Height | Tracking | Special |
|------|-------------|---------|------|-------------|----------|---------|
| H1 | Onest / Manrope | 700 | 32px | 1.15 | -0.02em | — |
| H2 | Onest / Manrope | 600 | 24px | 1.2 | -0.02em | — |
| Tile Title | Onest / Manrope | 600 | 20px | 1.25 | -0.01em | — |
| Body | Onest / Manrope | 400 | 15px | 1.5 | 0 | — |
| Mono Price | JetBrains Mono | 500 | 18px | 1.2 | 0 | `tabular-nums` mandatory |
| Mono Spec / Chip | JetBrains Mono | 400 | 13px | 1.2 | 0 | `tabular-nums` mandatory |

- All prices, dimensions, quantities, SKUs, RAL codes **must** use `JetBrains Mono` + `font-variant-numeric: tabular-nums`.
- Dual-unit toggle: instant re-render, zero layout shift (fixed-width mono digits).
- RAL format: `RAL 8004` (uppercase, mono).

---

## 4. Layout & Home Page Bento Grid Architecture

### Global Constants
- Container max-width: `1440px`
- Grid gap: `16px`
- Sticky header height: `64px`
- Border radius: `16px` (`rounded-2xl`) for Bento tiles & cards; `8px` (`rounded-lg`) for buttons, inputs, chips
- Glassmorphism over photography: dark frosted pill `rgba(20,20,22,0.75)` with `backdrop-blur-md` and white text

### Bento Grid Spans

| Tile | Desktop (4-col) | Tablet (2-col) | Mobile (1-col) | Min Height |
|------|-----------------|----------------|----------------|------------|
| Заборы и ограждения | 2 cols × 2 rows | 2 cols × 2 rows | 1 col × 2 rows | 560px / 320px / 280px |
| Кирпич и блоки | 1 col × 2 rows | 1 col × 2 rows | 1 col × 2 rows | 560px / 320px / 280px |
| Ворота и калитки | 1 col × 1 row | 1 col × 1 row | 1 col × 1 row | 280px / 280px / 280px |
| Калькулятор сметы | 1 col × 1 row | 1 col × 1 row | 1 col × 1 row | 280px / 280px / 280px |
| Комплектующие и доборные элементы | 2 cols × 1 row | 2 cols × 1 row | 1 col × 1 row | 280px / 280px / 280px |
| Шоурум и склад в Минске | 2 cols × 1 row | 2 cols × 1 row | 1 col × 1 row | 280px / 280px / 280px |

- Hero tiles (span 2×2): `min-height: 560px` (desktop), `320px` (tablet), `280px` (mobile)
- Standard tiles: `min-height: 280px` all breakpoints
- Accent tile (Калькулятор сметы): uses `--accent-primary` background, white text

---

## 5. Domain Component Rules

### 5.1 Dual-Unit Pricing
- **Bricks:** Toggle `BYN / шт.` ↔ `BYN / м²`  
  Conversion: `pcs_per_m2 = 10000 / (length_mm × height_mm) × mortar_factor` (default 1.05)
- **Fencing:** Toggle `BYN / м.п.` ↔ `BYN / м²`  
  Conversion: `height_m × 1m`
- **UI:** Segmented control (`rounded-lg`, `border`, `bg-surface`), mono labels. Persists per session (localStorage). Instant re-calc, no loader.

### 5.2 RAL & Clinker Swatches
- Size: `20px` circular buttons (`w-5 h-5 rounded-full`)
- Finish labels: `Матовый`, `Велюр`, `Глянец` (tooltip on hover/focus)
- States:
  - Default: `border: 2px solid var(--border-subtle)`
  - Hover: `transform: scale(1.1)`, `z-index: 10`
  - Active: `border: 2px solid var(--accent-primary)`, `box-shadow: 0 0 0 2px var(--bg-surface), 0 0 0 4px var(--accent-primary)`
  - Disabled: `opacity: 0.4`, `cursor: not-allowed`, `border-style: dashed`
- Tooltip: `RAL 8004 • Матовый • В наличии` (mono, `rounded-lg`, `p-2`, `bg-surface`, `border`)

### 5.3 Technical Icons & Diagrams
- Library: `lucide-react` exclusively
- Stroke width: `1.5px` (`strokeWidth={1.5}` on 24px viewBox)
- Custom SVG cross-sections (orthographic only):
  - **Louvers/Jalousie:** Horizontal slats, gap dimension labels
  - **Ranch:** Vertical boards, rail positions
  - **Euro-shtaketnik:** Picket profile, gap, post section
  - **Gates:** Frame + infill, automation motor icon
  - **Brick:** Hollowness percentage, web thickness
- Diagram labels: `JetBrains Mono`, `13px`, dimension lines with arrows
- RAL color fill on swatch hover (diagram updates)

### 5.4 Product Card (Universal)
- Aspect ratio: `4:3` image area
- Fixed height: `240px` (desktop), `200px` (mobile)
- Content order: Image → Category Chip → Title (Tile Title) → Specs Row (Mono Spec: `250×120×65 mm` / `RAL 8004`) → Dual Price Row → CTA (Secondary button: `В корзину`)
- Hover: `border-color: var(--accent-primary)`, subtle shadow (no transform)

### 5.5 Filter Sidebar / Bottom Sheet
- Desktop: `280px` fixed width sidebar
- Mobile: Full-width bottom sheet
- Sections: Category (checkboxes), RAL Swatch Grid (6-col), Dimensions (dual-range slider, mono inputs), Price (dual-input, mono), Finish (radio: Матовый/Велюр/Глянец), In Stock Only (toggle)
- Apply button: Sticky footer, full-width, primary accent

---

## 6. Motion & Interaction (Minimal)
- Transition: `150ms ease-out` for color, border, background; `200ms` for transform (swatch hover)
- No parallax, no complex animations. Instant feedback on toggle, filter, add-to-cart
- Focus visible: `outline: 2px solid var(--accent-primary)`, `outline-offset: 2px` on all interactive elements

## 7. Accessibility Floor
- Contrast: WCAG AA minimum (4.5:1 text, 3:1 UI) in both modes
- Semantic HTML: `<header>`, `<main>`, `<aside>`, `<section>`, `<article>` for product cards
- ARIA: `aria-live="polite"` for price updates, `aria-pressed` for toggles, `role="status"` for stock changes
- Keyboard: All custom controls (swatches, sliders, toggles) fully operable via Tab/Arrows/Enter/Space

--- 
*End of Spec. Coding Agent (Devin) implements strictly from these tokens and rules.*
