/**
 * Scraper for https://rubeleco.by catalog -> scripts/output/rubeleco-catalog.json
 *
 * Strategy:
 *  1. Primary: WooCommerce Store API (/wp-json/wc/store/v1/products) — clean JSON,
 *     includes attributes (specs), categories, prices, images.
 *  2. Fallback: HTML scraping of product pages with cheerio (only used if the API
 *     is unreachable or returns no products).
 *
 * Run: npx tsx scripts/scrape-rubeleco.ts
 */

import * as cheerio from "cheerio";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BASE_URL = "https://rubeleco.by";
const API_BASE = `${BASE_URL}/wp-json/wc/store/v1`;
const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "output");
const OUT_FILE = join(OUT_DIR, "rubeleco-catalog.json");

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const CONCURRENCY = 4;
const DELAY_MS = 250;
const PER_PAGE = 100;
const MAX_PAGES = 50;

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
  // keep paragraph/list breaks readable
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

/** Extract sale unit from price_html suffix like "</span>/коробка" */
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

// Polite concurrency pool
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
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

// ---------------------------------------------------------------------------
// Category breadcrumb helpers
// ---------------------------------------------------------------------------

function buildSlugIndex(cats: StoreCategory[]) {
  const byId = new Map<number, StoreCategory>();
  const bySlug = new Map<string, StoreCategory>();
  for (const c of cats) {
    byId.set(c.id, c);
    bySlug.set(c.slug, c);
  }
  const memo = new Map<number, string[]>();

  function breadcrumb(id: number): string[] {
    if (memo.has(id)) return memo.get(id)!;
    const cat = byId.get(id);
    if (!cat) return [];
    const parts = cat.parent && byId.has(cat.parent)
      ? [...breadcrumb(cat.parent), decodeEntities(cat.name)]
      : [decodeEntities(cat.name)];
    memo.set(id, parts);
    return parts;
  }

  /** Breadcrumb from permalink path segments (/catalog/slug1/slug2/product/) */
  function crumbsFromPermalink(url: string): string[] {
    try {
      const segs = new URL(url).pathname.split("/").filter(Boolean);
      const names = segs
        .map((s) => bySlug.get(s))
        .filter((c): c is StoreCategory => Boolean(c))
        .map((c) => decodeEntities(c.name));
      return names;
    } catch {
      return [];
    }
  }

  return { breadcrumb, crumbsFromPermalink };
}

// ---------------------------------------------------------------------------
// API path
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
  // discover total pages from headers of first request
  const first = await fetch(`${API_BASE}/products?per_page=${PER_PAGE}&page=1`, {
    headers: { "User-Agent": UA },
  });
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
  catIndex: { breadcrumb: (id: number) => string[]; crumbsFromPermalink: (url: string) => string[] }
): CatalogProduct {
  const primaryCat = p.categories?.[0];
  let crumbs = catIndex.crumbsFromPermalink(p.permalink);
  if (crumbs.length === 0 && primaryCat) crumbs = catIndex.breadcrumb(primaryCat.id);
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
    category: crumbs[0] ?? (primaryCat ? decodeEntities(primaryCat.name) : "Без категории"),
    subcategories: crumbs.slice(1),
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

// ---------------------------------------------------------------------------
// HTML fallback path
// ---------------------------------------------------------------------------

async function scrapeProductPage(url: string): Promise<CatalogProduct | null> {
  const html = await fetchText(url);
  const $ = cheerio.load(html);

  const idMatch = url.match(/\/(\d+)\/?$/) ?? html.match(/product_id["']?\s*[:=]\s*["']?(\d+)/);
  const sourceId = idMatch ? Number(idMatch[1]) : 0;

  const title = decodeEntities($("h1.product_title, .product_title, h1").first().text());
  const sku = decodeEntities(
    $(".sku_wrapper .sku, .product_meta .sku, [class*='sku']").first().text()
  ).replace(/^Артикул:?\s*/i, "").trim();

  const breadcrumbs: string[] = [];
  $(".woocommerce-breadcrumb a, .breadcrumbs a, nav[aria-label*='breadcrumb'] a").each((_, el) => {
    const t = decodeEntities($(el).text());
    if (t && !/главная|home/i.test(t)) breadcrumbs.push(t);
  });

  const priceText = $("p.price, .price").first().text();
  const amounts = [...priceText.matchAll(/([\d\s]+)[.,](\d{2})/g)].map((m) =>
    Number(m[1].replace(/\s/g, "") + "." + m[2])
  );
  const price = amounts.length ? Math.min(...amounts) : 0;
  const oldPrice = amounts.length > 1 ? Math.max(...amounts) : null;

  const inStock =
    $(".in-stock, p.stock").length > 0 ||
    /в наличии|in stock/i.test($(".stock, p.stock").text());

  const shortDescription = stripHtml($(".woocommerce-product-details__short-description").html() ?? "");
  const fullDescription = stripHtml($("#tab-description, .woocommerce-Tabs-panel--description").html() ?? "");

  const specs: Record<string, string> = {};
  $(".woocommerce-product-attributes-item, table.woocommerce-product-attributes tr").each((_, el) => {
    const k = decodeEntities($(el).find("th, .woocommerce-product-attributes-item__label, .w-post-elm-before").first().text());
    const v = decodeEntities($(el).find("td, .woocommerce-product-attributes-item__value").first().text());
    if (k && v) specs[k] = v;
  });
  // additional info table
  $("#tab-additional_information table tr, table#product-attributes tr").each((_, el) => {
    const k = decodeEntities($(el).find("th").first().text());
    const v = decodeEntities($(el).find("td").first().text());
    if (k && v) specs[k] = v;
  });
  // "Детали" tab renders fields like "Габариты:"/"Вес:" as div.product_field
  // blocks (label span + value span) — not inside a <table>, so the Store API
  // attributes and the table selectors above miss them.
  $(".product_field")
    .filter((_, el) => $(el).find(".product_field").length === 0)
    .each((_, el) => {
      const k = decodeEntities(
        $(el).find(".w-post-elm-before").first().text()
      ).replace(/:\s*$/, "").trim();
      const v = decodeEntities(
        $(el).find(".woocommerce-product-attributes-item__value").first().text()
      ).trim();
      if (k && v) specs[k] = v;
    });
  // last-resort regex for "Габариты: 30 × 30 × 3 см" appearing as plain text
  const dimMatch = html.match(/Габариты\s*:\s*([^<\n]+)/i);
  if (dimMatch && !specs["Габариты"]) {
    specs["Габариты"] = decodeEntities(dimMatch[1]);
  }

  const images = new Set<string>();
  $(".woocommerce-product-gallery img, .product-images img, figure.woocommerce-product-gallery__wrapper img").each((_, el) => {
    const src = $(el).attr("data-src") || $(el).attr("src") || "";
    const full = src.replace(/-\d+x\d+(?=\.[a-z]+$)/i, "");
    if (/uploads/.test(full)) images.add(full);
  });
  if (images.size === 0) {
    $("img").each((_, el) => {
      const src = $(el).attr("data-src") || $(el).attr("src") || "";
      const full = src.replace(/-\d+x\d+(?=\.[a-z]+$)/i, "");
      if (/uploads.*\.(jpg|jpeg|png|webp)/i.test(full)) images.add(full);
    });
  }

  const unitMatch = priceText.match(/\/\s*([^\s<]+)/);
  const unit = unitMatch ? decodeEntities(unitMatch[1]) : "шт.";

  return {
    sourceId,
    sourceUrl: url,
    sku,
    title,
    category: breadcrumbs[0] ?? "Без категории",
    subcategories: breadcrumbs.slice(1),
    price,
    oldPrice,
    unit,
    inStock,
    shortDescription,
    fullDescription,
    specs,
    images: [...images],
  };
}

async function discoverProductUrlsFromShopPages(): Promise<string[]> {
  const urls = new Set<string>();
  for (let page = 1; page <= 20; page++) {
    const url = page === 1 ? `${BASE_URL}/shop/` : `${BASE_URL}/shop/page/${page}/`;
    const html = await fetchText(url);
    const $ = cheerio.load(html);
    $("a.woocommerce-LoopProduct-link, li.product a.woocommerce-LoopProduct-link, .products a[href]").each((_, el) => {
      const href = $(el).attr("href");
      if (href && /rubeleco\.by\//.test(href) && !/\.(jpg|png)/.test(href)) urls.add(href.split("?")[0]);
    });
    if ($("a.next.page-numbers").length === 0) break;
    await sleep(DELAY_MS);
  }
  return [...urls];
}

async function runHtmlFallback(): Promise<CatalogProduct[]> {
  console.log("[fallback] Store API unavailable — discovering product URLs via /shop/ pages...");
  const urls = await discoverProductUrlsFromShopPages();
  console.log(`[fallback] Found ${urls.length} product URLs`);
  const results = await mapPool(urls, CONCURRENCY, async (u) => {
    try {
      return await scrapeProductPage(u);
    } catch (e) {
      console.warn(`[fallback] failed ${u}: ${(e as Error).message}`);
      return null;
    }
  });
  return results.filter((r): r is CatalogProduct => r !== null);
}

/**
 * The WooCommerce Store API does not expose the "Детали" tab fields
 * ("Габариты:", "Вес:", etc.) — they only exist as div.product_field blocks
 * in the product page HTML. Second pass: fetch each permalink once and merge
 * any missing spec keys into the record.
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
          ).replace(/:\s*$/, "").trim();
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
      // page fetch failed — keep API-derived specs as-is
    }
  });
  console.log(`[enrich] ${enriched}/${products.length} products gained extra spec fields`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  let products: CatalogProduct[] = [];
  let usedApi = false;

  try {
    console.log("[api] Fetching category tree...");
    const categories = await fetchAllCategories();
    console.log(`[api] ${categories.length} categories`);
    const catIndex = buildSlugIndex(categories);

    console.log("[api] Fetching products via WooCommerce Store API...");
    const raw = await fetchAllProducts();
    console.log(`[api] ${raw.length} products retrieved`);

    if (raw.length === 0) throw new Error("Store API returned 0 products");

    products = raw.map((p) => productToRecord(p, catIndex));
    usedApi = true;
  } catch (e) {
    console.warn(`[api] failed: ${(e as Error).message} — switching to HTML fallback`);
    products = await runHtmlFallback();
  }

  if (usedApi) {
    console.log("[enrich] Fetching product pages for 'Детали' tab fields (Габариты, Вес)...");
    await enrichSpecsFromPages(products);
  }

  // sort by category then title for stable output
  products.sort((a, b) =>
    a.category === b.category ? a.title.localeCompare(b.title, "ru") : a.category.localeCompare(b.category, "ru")
  );

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_FILE, JSON.stringify(products, null, 2), "utf-8");

  // ---- summary report ----
  const byCat = new Map<string, number>();
  let withSpecs = 0;
  let withImages = 0;
  let onSale = 0;
  for (const p of products) {
    byCat.set(p.category, (byCat.get(p.category) ?? 0) + 1);
    if (Object.keys(p.specs).length > 0) withSpecs++;
    if (p.images.length > 0) withImages++;
    if (p.oldPrice !== null) onSale++;
  }

  console.log("\n================ SCRAPE SUMMARY ================");
  console.log(`Total products:        ${products.length}`);
  console.log(`Products with specs:   ${withSpecs}`);
  console.log(`Products with images:  ${withImages}`);
  console.log(`Products on sale:      ${onSale}`);
  console.log(`Output file:           ${OUT_FILE}`);
  console.log("\nBreakdown by category:");
  for (const [cat, n] of [...byCat.entries()].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${String(n).padStart(4)}  ${cat}`);
  }
  console.log("\nSample record:");
  console.log(JSON.stringify(products[0] ?? {}, null, 2));
  console.log("===============================================\n");
}

main().catch((e) => {
  console.error("Scraper failed:", e);
  process.exit(1);
});
