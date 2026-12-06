# Design System: Architectural Materials Catalog (Minsk, BY)

## 1. Chosen Aesthetic & Core Philosophy
**Dual-Mode Hybrid: "Architectural Blueprint" (Light) / "Dark Monolith" (Dark)**  
- **Light:** Warm limestone canvas (`#F5F4F0`), crisp `1px` grid (`#E2E0D8`), pure white tiles (`#FFFFFF`), terracotta accent (`#C84B31`).  
- **Dark:** Deep graphite canvas (`#121214`), dark glassmorphic tiles (`#1E1E20`), warm copper accent (`#D47A2A`).  
- **Why:** Building materials demand tactile trust. Light mode mimics technical drawings; dark mode mimics showroom spotlighting. Both share identical layout math, typography, and interaction logic—only color tokens swap.  
- **Zero-Fluff Rule:** No marketing copy in UI. Every pixel communicates specs: dimensions (mm), RAL codes, dual-unit prices (BYN/шт. ↔ BYN/м²), stock status.  
- **Tactile Engineering:** `1px` structural borders (`border: 1px solid var(--border)`) replace shadows. Glassmorphism (`backdrop-blur-md`) only for text over hero photography.

---

## 2. Color Tokens (Exact CSS Custom Properties)

### Light Mode (Default)
