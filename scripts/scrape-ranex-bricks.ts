/**
 * Scraper for https://ranex.by brick catalog -> scripts/output/ranex-bricks.json
 *
 * Strategy (mirrors scrape-rubeleco.ts):
 *  1. Primary: WooCommerce Store API (/wp-json/wc/store/v1/products) — clean JSON
 *     with attributes (specs), categories, prices, images.
 *     The `categories` filter param is ignored by this store, so we fetch the
 *     whole catalog once and keep only products inside the «Кирпич облицовочный»
 *     subtree (category id 134 and all descendants).
 *  2. Enrichment: product-page HTML pass for «Детали» tab spec fields
 *     (Габариты, Вес, etc.) that the Store API does not expose.
 *
 * Each record gets `subcategorySlug` mapped onto our taxonomy
 * (kirpich/gipress|loft|klinker|t-brick|keramika) — see classify().
 *
 * Run: npx tsx scripts/scrape-ranex-bricks.ts
 */

import * as cheerio from "cheerio";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BASE_URL = "https://ranex.by";
const API_BASE = `${BASE_URL}/wp-json/wc/store/v1`;
const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "output");
const OUT_FILE = join(OUT_DIR, "ranex-bricks.json");

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const CONCURRENCY = 6;
const DELAY_MS = 200;
const PER_PAGE = 100;
const MAX_PAGES = 30;

/** Root of the brick subtree on ranex.by («КИРПИЧ ОБЛИЦОВОЧНЫЙ»). */
const BRICK_ROOT_ID = 134;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CatalogProduct {
  sourceId: number;
  sourceUrl: string;
  sku: string;
  title: string;
  category: string;
  subcategories: string[];
  subcategorySlug: string;
  price: number;
  oldPrice: number | null;
  unit: string;
  inStock: boolean;
  shortDescription: string;
  fullDescription: string;
  specs: Record<string, string>;
  images: string[];
}

interface StoreCategory {
  id: number;
  name: string;
  slug: string;
  parent: number;
  link: string;
  children?: StoreCategory[];
}

interface StoreAttribute {
  id: number;
  name: string;
  taxonomy: string;
  has_variations: boolean;
  terms: { id: number; name: string; slug: string }[];
}

interface StoreImage {
  id: number;
  src: string;
  thumbnail: string;
  name: string;
  alt: string;
}

interface StoreProduct {
  id: number;
  name: string;
  slug: string;
  parent: number;
  type: string;
  permalink: string;
  sku: string;
  short_description: string;
  description: string;
  on_sale: boolean;
  prices: {
    price: string;
    regular_price: string;
    sale_price: string;
    currency_code: string;
    currency_minor_unit: number;
  };
  price_html: string;
  is_in_stock: boolean;
  stock_availability: { text: string; class: string };
  images: StoreImage[];
  categories: { id: number; name: string; slug: string; link: string }[];
  attributes: StoreAttribute[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function decodeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) =>
      String.fromCodePoint(parseInt(n, 16))
    )
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&laquo;|&#171;/g, "«")
    .replace(/&raquo;|&#187;/g, "»")
    .replace(/&mdash;|&#8212;/g, "—")
    .replace(/&ndash;|&#8211;/g, "–")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripHtml(html: string): string {
  const withBreaks = html
    .replace(/<\/(p|li|ul|ol|div|h[1-6]|tr)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ");
  return decodeEntities(withBreaks)
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .join("\n");
}

function parsePrice(minor: string, minorUnit: number): number {
  const n = Number(minor);
  if (!Number.isFinite(n)) return 0;
  return minorUnit === 2 ? n / 100 : n;
}

function extractUnit(priceHtml: string, name: string, description: string): string {
  const m = priceHtml.match(/<\/span>\/\s*([^<]+)/);
  if (m) {
    const u = decodeEntities(m[1]).trim().toLowerCase();
    if (u) return u;
  }
  const blob = `${name} ${description}`;
  if (/за\s+1?\s*м[²2]|\/\s*м[²2]\b/i.test(blob)) return "м²";
  return "шт.";
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchJson<T>(url: string, retries = 3): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": UA, Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return (await res.json()) as T;
    } catch (e) {
      lastErr = e;
      await sleep(500 * (i + 1));
    }
  }
  throw lastErr;
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "text/html" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

async function mapPool<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      results[i] = await fn(items[i]);
      await sleep(DELAY_MS);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, worker)
  );
  return results;
}

// ---------------------------------------------------------------------------
// Category helpers
// ---------------------------------------------------------------------------

/** Flatten the nested category tree into id -> node. */
function flattenCategories(cats: StoreCategory[]): Map<number, StoreCategory> {
  const byId = new Map<number, StoreCategory>();
  const walk = (list: StoreCategory[]) => {
    for (const c of list) {
      byId.set(c.id, c);
      if (c.children?.length) walk(c.children);
    }
  };
  walk(cats);
  return byId;
}

/** All descendant ids of the brick root (inclusive). */
function brickSubtreeIds(byId: Map<number, StoreCategory>): Set<number> {
  const ids = new Set<number>([BRICK_ROOT_ID]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const c of byId.values()) {
      if (c.parent && ids.has(c.parent) && !ids.has(c.id)) {
        ids.add(c.id);
        grew = true;
      }
    }
  }
  return ids;
}

function buildSlugIndex(cats: StoreCategory[]) {
  const byId = new Map<number, StoreCategory>();
  const bySlug = new Map<string, StoreCategory>();
  const walk = (list: StoreCategory[]) => {
    for (const c of list) {
      byId.set(c.id, c);
      bySlug.set(c.slug, c);
      if (c.children?.length) walk(c.children);
    }
  };
  walk(cats);
  const memo = new Map<number, string[]>();

  function breadcrumb(id: number): string[] {
    if (memo.has(id)) return memo.get(id)!;
    const cat = byId.get(id);
    if (!cat) return [];
    const parts =
      cat.parent && byId.has(cat.parent)
        ? [...breadcrumb(cat.parent), decodeEntities(cat.name)]
        : [decodeEntities(cat.name)];
    memo.set(id, parts);
    return parts;
  }

  function crumbsFromPermalink(url: string): string[] {
    try {
      const segs = new URL(url).pathname.split("/").filter(Boolean);
      return segs
        .map((s) => bySlug.get(s))
        .filter((c): c is StoreCategory => Boolean(c))
        .map((c) => decodeEntities(c.name));
    } catch {
      return [];
    }
  }

  return { breadcrumb, crumbsFromPermalink };
}

const SUBCATEGORY_RULES: [RegExp, string][] = [
  [/клинкер|klinker/i, "kirpich/klinker"],
  [/т-кирпич|т-?блок|лего|\blego\b/i, "kirpich/t-brick"],
  [/керамичес/i, "kirpich/keramika"],
  [/силикат/i, "kirpich/silikatny"],
  [/лофт|\bloft\b|ручной формовки|ручн\. формовки|handvorm|tighel|vormbak/i, "kirpich/loft"],
  [/гиперпресс|облицовочн|рядов|строительн|кирпич/i, "kirpich/gipress"],
];

/**
 * Map a product's brick-subtree categories onto our subcategory_slug taxonomy.
 * Category names decide first (store's own shelving wins — e.g. products shelved
 * under both LOFT and «Кирпич клинкерный» are clinker); the product title is the
 * fallback for items tagged only with the root category.
 */
function classify(catNames: string[], title: string): string {
  const catBlob = catNames.join(" ");
  for (const [re, slug] of SUBCATEGORY_RULES) {
    if (re.test(catBlob)) return slug;
  }
  for (const [re, slug] of SUBCATEGORY_RULES) {
    if (re.test(title)) return slug;
  }
  return "kirpich/gipress";
}

// ---------------------------------------------------------------------------
// Fetch
// ---------------------------------------------------------------------------

async function fetchAllCategories(): Promise<StoreCategory[]> {
  const all: StoreCategory[] = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await fetchJson<StoreCategory[]>(
      `${API_BASE}/products/categories?per_page=100&page=${page}`
    );
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

async function fetchAllProducts(): Promise<StoreProduct[]> {
  const first = await fetch(
    `${API_BASE}/products?per_page=${PER_PAGE}&page=1`,
    { headers: { "User-Agent": UA } }
  );
  if (!first.ok) throw new Error(`Store API HTTP ${first.status}`);
  const totalPages = Number(first.headers.get("x-wp-totalpages") ?? "1");
  const firstBatch = (await first.json()) as StoreProduct[];
  const all: StoreProduct[] = [...firstBatch];

  const pages = Math.min(totalPages, MAX_PAGES);
  for (let page = 2; page <= pages; page++) {
    const batch = await fetchJson<StoreProduct[]>(
      `${API_BASE}/products?per_page=${PER_PAGE}&page=${page}`
    );
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
  }
  return all;
}

function productToRecord(
  p: StoreProduct,
  catIndex: ReturnType<typeof buildSlugIndex>,
  brickIds: Set<number>,
  byId: Map<number, StoreCategory>
): CatalogProduct | null {
  // keep only products inside the brick subtree
  const brickCats = (p.categories ?? []).filter((c) => brickIds.has(c.id));
  if (brickCats.length === 0) return null;

  const primaryCat = brickCats[0];
  let crumbs = catIndex.crumbsFromPermalink(p.permalink);
  if (crumbs.length === 0 && primaryCat)
    crumbs = catIndex.breadcrumb(primaryCat.id);

  // names of the brick-subtree categories, deepest first
  const depth = (id: number): number => {
    let d = 0;
    let cur = byId.get(id);
    while (cur?.parent && byId.has(cur.parent)) {
      d++;
      cur = byId.get(cur.parent);
    }
    return d;
  };
  const brickNames = [...brickCats]
    .filter((c) => c.id !== BRICK_ROOT_ID)
    .sort((a, b) => depth(b.id) - depth(a.id))
    .map((c) => decodeEntities(c.name));

  const specs: Record<string, string> = {};
  for (const a of p.attributes ?? []) {
    const name = decodeEntities(a.name);
    const value = (a.terms ?? [])
      .map((t) => decodeEntities(t.name))
      .join(", ");
    if (name && value) specs[name] = value;
  }

  const minorUnit = p.prices?.currency_minor_unit ?? 2;
  const price = parsePrice(p.prices?.price ?? "0", minorUnit);
  const regular = parsePrice(p.prices?.regular_price ?? "0", minorUnit);
  const sale = parsePrice(p.prices?.sale_price ?? "0", minorUnit);

  return {
    sourceId: p.id,
    sourceUrl: p.permalink,
    sku: decodeEntities(p.sku ?? "").trim(),
    title: decodeEntities(p.name),
    category: crumbs[0] ?? decodeEntities(primaryCat.name),
    subcategories: crumbs.slice(1),
    subcategorySlug: classify(brickNames, decodeEntities(p.name)),
    price,
    oldPrice: p.on_sale && regular > price ? regular : null,
    unit: extractUnit(p.price_html ?? "", p.name, p.description ?? ""),
    inStock: Boolean(p.is_in_stock) && p.stock_availability?.class !== "out-of-stock",
    shortDescription: stripHtml(p.short_description ?? ""),
    fullDescription: stripHtml(p.description ?? ""),
    specs,
    images: (p.images ?? []).map((i) => i.src).filter(Boolean),
  };
}

/**
 * The «Детали» tab fields ("Габариты:", "Вес:", etc.) exist only as
 * div.product_field blocks in product page HTML — merge missing spec keys.
 */
async function enrichSpecsFromPages(products: CatalogProduct[]): Promise<void> {
  let enriched = 0;
  await mapPool(products, CONCURRENCY, async (p) => {
    try {
      const html = await fetchText(p.sourceUrl);
      const $ = cheerio.load(html);
      const found: Record<string, string> = {};
      $(".product_field")
        .filter((_, el) => $(el).find(".product_field").length === 0)
        .each((_, el) => {
          const k = decodeEntities(
            $(el).find(".w-post-elm-before").first().text()
          )
            .replace(/:\s*$/, "")
            .trim();
          const v = decodeEntities(
            $(el).find(".woocommerce-product-attributes-item__value").first().text()
          ).trim();
          if (k && v) found[k] = v;
        });
      const dimMatch = html.match(/Габариты\s*:\s*([^<\n]+)/i);
      if (dimMatch && !found["Габариты"]) {
        found["Габариты"] = decodeEntities(dimMatch[1]);
      }
      let added = false;
      for (const [k, v] of Object.entries(found)) {
        if (!(k in p.specs)) {
          p.specs[k] = v;
          added = true;
        }
      }
      if (added) enriched++;
    } catch {
      // keep API-derived specs
    }
  });
  console.log(`[enrich] ${enriched}/${products.length} products gained extra spec fields`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log("[api] Fetching category tree...");
  const categories = await fetchAllCategories();
  const byId = flattenCategories(categories);
  const brickIds = brickSubtreeIds(byId);
  console.log(`[api] ${categories.length} top categories, brick subtree = ${brickIds.size} ids`);
  const catIndex = buildSlugIndex(categories);

  console.log("[api] Fetching products via WooCommerce Store API...");
  const raw = await fetchAllProducts();
  console.log(`[api] ${raw.length} products retrieved`);

  let products = raw
    .map((p) => productToRecord(p, catIndex, brickIds, byId))
    .filter((p): p is CatalogProduct => p !== null);
  console.log(`[api] ${products.length} brick products inside subtree`);

  const types = new Map<string, number>();
  for (const p of products) types.set(p.title, (types.get(p.title) ?? 0) + 1);
  console.log(`[api] variable/other types kept as single records`);

  console.log("[enrich] Fetching product pages for extra spec fields...");
  await enrichSpecsFromPages(products);

  products.sort((a, b) =>
    a.subcategorySlug === b.subcategorySlug
      ? a.title.localeCompare(b.title, "ru")
      : a.subcategorySlug.localeCompare(b.subcategorySlug)
  );

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_FILE, JSON.stringify(products, null, 2), "utf-8");

  // ---- summary ----
  const bySub = new Map<string, number>();
  let withSpecs = 0;
  let withImages = 0;
  for (const p of products) {
    bySub.set(p.subcategorySlug, (bySub.get(p.subcategorySlug) ?? 0) + 1);
    if (Object.keys(p.specs).length > 0) withSpecs++;
    if (p.images.length > 0) withImages++;
  }

  console.log("\n================ SCRAPE SUMMARY ================");
  console.log(`Total brick products: ${products.length}`);
  console.log(`With specs:           ${withSpecs}`);
  console.log(`With images:          ${withImages}`);
  console.log(`Output file:          ${OUT_FILE}`);
  console.log("\nBy subcategory:");
  for (const [s, n] of [...bySub.entries()].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${String(n).padStart(4)}  ${s}`);
  }
  console.log("===============================================\n");
}

main().catch((e) => {
  console.error("Scraper failed:", e);
  process.exit(1);
});
