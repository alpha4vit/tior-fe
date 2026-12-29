#!/usr/bin/env python3
"""
Scrape & localize fence collection photos from ranex.by.

Source: WooCommerce Store API category thumbnails
(https://ranex.by/wp-json/wc/store/v1/products/categories) plus category
pages under /product-category/zabory/. Images are downloaded into
public/images/fences/collections/<family>-<slug>.jpg so the storefront
has zero external hotlinks.

Note: ULTRA, D, KLINKER-WOOD and IMPREGNATwood are navigation-only
categories on ranex.by (no dedicated product imagery), so representative
rancho photos are used for them — recorded in the manifest.

Outputs scripts/output/fence-collections-manifest.json mapping each
collection slug to its localized image path.
"""

import json
import sys
import urllib.request
from pathlib import Path

BASE = "https://ranex.by"
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "images" / "fences" / "collections"
MANIFEST = Path(__file__).resolve().parent / "output" / "fence-collections-manifest.json"

# (family, our_slug, ranex_source_url, note)
SOURCES = [
    # --- РАНЧО (rancho-zabor) ---
    ("rancho", "strong", f"{BASE}/wp-content/uploads/2023/12/betonnyj-monolitnyj-zabor-gorizontalnyj-zabor-rancho-strong-betonnyj-parapet-kryshka-dlya-zabora-8.jpg", "cat 231 STRONG-коллекция"),
    ("rancho", "glasssteel", f"{BASE}/wp-content/uploads/2023/04/326372779_rancho-zabor-yu-glasskollektsiya-gorizontalnyj.jpg", "cat 239 GLASSsteel"),
    ("rancho", "u-collection", f"{BASE}/wp-content/uploads/2023/04/330608759_rancho-zabor-gorizontalnyj-zabor.jpg", "cat 232 Ю-коллекция"),
    ("rancho", "printmittal", f"{BASE}/wp-content/uploads/2023/12/zabor-rancho-printmittal-nordicwood-3.jpg", "cat 233 PRINTmittal"),
    ("rancho", "ultra", f"{BASE}/wp-content/uploads/2021/02/corten-stal-dlya-zabora-rancho.jpg", "fallback: premium metal (cat 234 has no imagery)"),
    ("rancho", "t-collection", f"{BASE}/wp-content/uploads/2023/04/326372788_rancho-zabor-tkollektsiya-gorizontalnyj.jpg", "cat 235 Т-коллекция"),
    ("rancho", "d-collection", f"{BASE}/wp-content/uploads/2021/02/gorizontalnyj-zabor-rancho.jpg", "fallback: one-side rancho (cat 236 has no imagery)"),
    ("rancho", "wood", f"{BASE}/wp-content/uploads/2023/12/zabor-rancho-printmittal-nordicwood-3.jpg", "cat 233 nordicwood texture (cats 237/238 have no imagery)"),
    # --- ЖАЛЮЗИ (zhalyuzi-zabor) ---
    ("zhalyuzi", "mononota", f"{BASE}/wp-content/uploads/2023/04/339848717_zhalyuzi-zabor-metallicheskij-j-kollektsiya.jpg", "cat 228 monoNOTA J"),
    ("zhalyuzi", "angle", f"{BASE}/wp-content/uploads/2023/04/339851172_zhalyuzi-zabor-metallicheskij-l-kollektsiya.jpg", "cat 229 Angle L"),
    ("zhalyuzi", "duonota", f"{BASE}/wp-content/uploads/2023/04/339850944_zhalyuzi-zabor-metallicheskij-s-kollektsiya.jpg", "cat 230 duoNOTA S"),
    ("zhalyuzi", "strong-s", f"{BASE}/wp-content/uploads/2023/04/176856974_zhalyuzi-zabor-metallicheskij-strong.jpg", "cat 240 Strong S"),
    ("zhalyuzi", "h-collection", f"{BASE}/wp-content/uploads/2025/06/zabor-zhalyuzi-rancho-h185-kollekciya.jpg", "cat 565 H-коллекция"),
    # --- ШТАКЕТНИК (shtaketnik-metallicheskij) ---
    ("shtaketnik", "evroplanka", f"{BASE}/wp-content/uploads/2023/04/169971900_evroshtaketnik-trojnaya-evroplanka.jpg", "cat 244 Европланка"),
    ("shtaketnik", "m-trapetsiya", f"{BASE}/wp-content/uploads/2023/04/273453342_shtaketnik-m-trapetsiya-duogloss-polimer.jpg", "cat 221 M-трапеция"),
    ("shtaketnik", "k-trapetsiya", f"{BASE}/wp-content/uploads/2023/04/329556087_shtaketnik-k-trapetsiya-printwood.jpg", "cat 222 K-трапеция"),
    ("shtaketnik", "l-trapetsiya", f"{BASE}/wp-content/uploads/2023/04/273390104_shtaketnik-l-trapetsiya-duogloss.jpg", "cat 220 L-трапеция"),
    ("shtaketnik", "print-design", f"{BASE}/wp-content/uploads/2023/04/329517733_shtaketnik-mediana-trojnaya.jpg", "cat 243 PrintDesign"),
    # --- METAlita (top-level cat 152) ---
    ("metalita", "derevo", f"{BASE}/wp-content/uploads/2025/01/Vesna-1024x406-1.jpg", "cat 152 METAlita"),
    ("metalita", "proflist", f"{BASE}/wp-content/uploads/2025/01/Vesna-1024x406-1.jpg", "cat 152 METAlita"),
    ("metalita", "kombo", f"{BASE}/wp-content/uploads/2025/01/Vesna-1024x406-1.jpg", "cat 152 METAlita"),
]

UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"}


def download(url: str, dest: Path) -> None:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r, open(dest, "wb") as f:
        f.write(r.read())


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    manifest = []
    failures = []
    for family, slug, url, note in SOURCES:
        dest = OUT_DIR / f"{family}-{slug}.jpg"
        local = f"/images/fences/collections/{family}-{slug}.jpg"
        try:
            if not dest.exists():
                download(url, dest)
            print(f"OK   {family}/{slug} -> {local}  ({note})")
            manifest.append({
                "family": family,
                "slug": slug,
                "image": local,
                "sourceUrl": url,
                "note": note,
            })
        except Exception as e:  # noqa: BLE001
            print(f"FAIL {family}/{slug}: {e}", file=sys.stderr)
            failures.append({"family": family, "slug": slug, "url": url, "error": str(e)})
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n{len(manifest)} images -> {OUT_DIR}")
    print(f"manifest -> {MANIFEST}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
