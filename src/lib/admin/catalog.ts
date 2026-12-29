import { sql } from "@/lib/db";
import { CATALOG_TREE } from "@/data/catalog-tree";
import { getAdminSubcategoryLabel } from "./taxonomy";
import { resolveVariantImage } from "./images";
import type { ResolvedVariantImage } from "./images";
import type {
  AdminAttribute,
  AdminCatalogResponse,
  AdminCategory,
  AdminProduct,
  AdminProductInput,
  AdminSubcategory,
  AdminVariant,
  BaseUnit,
} from "./types";

interface ProductRow {
  id: string;
  slug: string;
  category_slug: string;
  subcategory_slug: string;
  title: string;
  brand: string;
  short_description: string | null;
  base_unit: BaseUnit;
  consumption_per_m2: number | null;
  items_per_pallet: number | null;
  dimensions: string;
  format: string | null;
  strength_grade: string | null;
  frost_resistance: string | null;
  water_absorption: string | null;
  hollowness: string | null;
  weight_kg: number;
  attributes: string | null;
}

interface VariantRow {
  id: string;
  product_id: string;
  sku: string;
  color_name: string;
  swatch_hex: string;
  surface_finish: string;
  price_byn: number;
  in_stock: boolean;
  lead_time_days: number | null;
  image_url: string;
  has_blob: boolean;
  dimensions: string | null;
  format: string | null;
  strength_grade: string | null;
  frost_resistance: string | null;
  water_absorption: string | null;
  hollowness: string | null;
  weight_kg: number | null;
  consumption_per_m2: number | null;
  items_per_pallet: number | null;
  size_label: string | null;
  on_request: boolean;
}

interface CategoryRow {
  slug: string;
  title: string;
}

const CYR: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh",
  з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts",
  ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

export function slugify(text: string): string {
  const value = text
    .toLowerCase()
    .split("")
    .map((ch) => CYR[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160);
  return value || "product";
}

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function optionalText(value: unknown, max: number): string | null {
  const text = cleanText(value, max);
  return text.length ? text : null;
}

function numberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(String(value).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function intOrNull(value: unknown): number | null {
  const n = numberOrNull(value);
  return n === null ? null : Math.trunc(n);
}

function bool(value: unknown): boolean {
  return value === true || value === "true" || value === 1;
}

function normalizeSwatch(value: unknown): string {
  const text = cleanText(value, 16);
  return /^#[0-9a-fA-F]{3,8}$/.test(text) ? text : "#8A8A8E";
}

function parseAttributes(raw: string | null): AdminAttribute[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const result: AdminAttribute[] = [];
    for (const item of parsed) {
      if (typeof item === "string") {
        const name = item.trim();
        if (name) result.push({ name, value: "" });
        continue;
      }
      if (item && typeof item === "object") {
        const obj = item as Record<string, unknown>;
        const name = typeof obj.name === "string" ? obj.name.trim() : "";
        const value =
          obj.value === null || obj.value === undefined ? "" : String(obj.value);
        if (name || value.trim()) result.push({ name, value });
      }
    }
    return result;
  } catch {
    return [];
  }
}

function serializeAttributes(attributes: unknown): string | null {
  if (!Array.isArray(attributes)) return null;
  const cleaned: { name: string; value: string | null }[] = [];
  for (const item of attributes) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const name = cleanText(obj.name, 200);
    if (!name) continue;
    const value = cleanText(obj.value, 4000);
    cleaned.push({ name, value: value || null });
  }
  return cleaned.length ? JSON.stringify(cleaned) : null;
}

function toAdminVariant(v: VariantRow): AdminVariant {
  const hasImage = Boolean(v.has_blob) || Boolean(v.image_url);
  return {
    id: v.id,
    sku: v.sku,
    colorName: v.color_name,
    swatchHex: v.swatch_hex,
    surfaceFinish: v.surface_finish,
    priceByn: Number(v.price_byn),
    inStock: v.in_stock,
    leadTimeDays: v.lead_time_days,
    imageUrl: hasImage ? `/api/admin/images/${v.id}` : "",
    hasImage,
    dimensions: v.dimensions,
    format: v.format,
    strengthGrade: v.strength_grade,
    frostResistance: v.frost_resistance,
    waterAbsorption: v.water_absorption,
    hollowness: v.hollowness,
    weightKg: v.weight_kg === null ? null : Number(v.weight_kg),
    consumptionPerM2:
      v.consumption_per_m2 === null ? null : Number(v.consumption_per_m2),
    itemsPerPallet: v.items_per_pallet,
    sizeLabel: v.size_label,
    onRequest: v.on_request,
  };
}

function toAdminProduct(p: ProductRow, variants: AdminVariant[]): AdminProduct {
  return {
    id: p.id,
    slug: p.slug,
    categorySlug: p.category_slug,
    subcategorySlug: p.subcategory_slug,
    title: p.title,
    brand: p.brand,
    shortDescription: p.short_description,
    baseUnit: p.base_unit,
    consumptionPerM2:
      p.consumption_per_m2 === null ? null : Number(p.consumption_per_m2),
    itemsPerPallet: p.items_per_pallet,
    dimensions: p.dimensions,
    format: p.format,
    strengthGrade: p.strength_grade,
    frostResistance: p.frost_resistance,
    waterAbsorption: p.water_absorption,
    hollowness: p.hollowness,
    weightKg: Number(p.weight_kg),
    attributes: parseAttributes(p.attributes),
    variants,
  };
}

function buildTaxonomy(
  products: AdminProduct[],
  dbCategories: CategoryRow[]
): AdminCategory[] {
  const treeBySlug = new Map(CATALOG_TREE.map((c) => [c.slug, c]));
  const categories = new Map<string, AdminCategory>();

  const ensureCategory = (slug: string, title?: string): AdminCategory => {
    const existing = categories.get(slug);
    if (existing) {
      if (title && existing.title === slug) existing.title = title;
      return existing;
    }
    const created: AdminCategory = {
      slug,
      title: title ?? treeBySlug.get(slug)?.title ?? slug,
      productCount: 0,
      subcategories: [],
    };
    categories.set(slug, created);
    return created;
  };

  for (const cat of dbCategories) ensureCategory(cat.slug, cat.title);

  const subMaps = new Map<string, Map<string, AdminSubcategory>>();
  const ensureSub = (
    categorySlug: string,
    slug: string,
    title?: string
  ): AdminSubcategory => {
    let map = subMaps.get(categorySlug);
    if (!map) {
      map = new Map();
      subMaps.set(categorySlug, map);
    }
    const existing = map.get(slug);
    if (existing) {
      if (title && existing.title === slug) existing.title = title;
      return existing;
    }
    const created: AdminSubcategory = {
      slug,
      title: title ?? slug,
      productCount: 0,
    };
    map.set(slug, created);
    return created;
  };

  for (const p of products) {
    const cat = ensureCategory(p.categorySlug);
    cat.productCount += 1;
    ensureSub(
      p.categorySlug,
      p.subcategorySlug,
      getAdminSubcategoryLabel(p.categorySlug, p.subcategorySlug)
    );
  }

  for (const cat of categories.values()) {
    const tree = treeBySlug.get(cat.slug);
    if (tree) {
      for (const section of tree.sections) {
        const slug = section.href.split("/").pop() ?? section.href;
        if (slug) ensureSub(cat.slug, slug, section.title);
      }
    }
  }

  for (const p of products) {
    const map = subMaps.get(p.categorySlug);
    if (!map) continue;
    for (const sub of map.values()) {
      if (
        p.subcategorySlug === sub.slug ||
        p.subcategorySlug.startsWith(`${sub.slug}/`)
      ) {
        sub.productCount += 1;
      }
    }
  }

  for (const cat of categories.values()) {
    cat.subcategories = [...(subMaps.get(cat.slug)?.values() ?? [])].sort(
      (a, b) => {
        if (a.productCount !== b.productCount) {
          return b.productCount - a.productCount;
        }
        return a.title.localeCompare(b.title, "ru");
      }
    );
  }

  const treeOrder = new Map(CATALOG_TREE.map((c, i) => [c.slug, i]));
  return [...categories.values()].sort((a, b) => {
    const ai = treeOrder.get(a.slug) ?? 999;
    const bi = treeOrder.get(b.slug) ?? 999;
    if (ai !== bi) return ai - bi;
    return a.title.localeCompare(b.title, "ru");
  });
}

export async function loadAdminCatalog(): Promise<AdminCatalogResponse> {
  const [products, variants, categories] = await Promise.all([
    sql<ProductRow[]>`
      SELECT id, slug, category_slug, subcategory_slug, title, brand,
             short_description, base_unit, consumption_per_m2, items_per_pallet,
             dimensions, format, strength_grade, frost_resistance,
             water_absorption, hollowness, weight_kg::float8 AS weight_kg,
             attributes
      FROM products
      ORDER BY category_slug, subcategory_slug, title, id
    `,
    sql<VariantRow[]>`
      SELECT id, product_id, sku, color_name, swatch_hex, surface_finish,
             price_byn::float8 AS price_byn, in_stock, lead_time_days, image_url,
             (image_blob IS NOT NULL) AS has_blob,
             dimensions, format, strength_grade, frost_resistance,
             water_absorption, hollowness, weight_kg::float8 AS weight_kg,
             consumption_per_m2::float8 AS consumption_per_m2,
             items_per_pallet, size_label, on_request
      FROM product_variants
      ORDER BY product_id, id
    `,
    sql<CategoryRow[]>`SELECT slug, title FROM categories ORDER BY id`,
  ]);

  const variantsByProduct = new Map<string, AdminVariant[]>();
  for (const row of variants) {
    const list = variantsByProduct.get(row.product_id) ?? [];
    list.push(toAdminVariant(row));
    variantsByProduct.set(row.product_id, list);
  }

  const adminProducts = products.map((row) =>
    toAdminProduct(row, variantsByProduct.get(row.id) ?? [])
  );

  return {
    products: adminProducts,
    categories: buildTaxonomy(adminProducts, categories),
    totalProducts: adminProducts.length,
    totalVariants: adminProducts.reduce((sum, p) => sum + p.variants.length, 0),
  };
}

export async function loadAdminProduct(id: string): Promise<AdminProduct | null> {
  const catalog = await loadAdminCatalog();
  return catalog.products.find((p) => p.id === id) ?? null;
}

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let slug = base;
  for (let i = 2; ; i += 1) {
    const [row] = await sql<{ id: string }[]>`
      SELECT id FROM products WHERE slug = ${slug}
    `;
    if (!row || row.id === excludeId) return slug;
    slug = `${base}-${i}`.slice(0, 160);
  }
}

function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

interface PreparedVariant {
  inputId: string | null;
  sku: string;
  colorName: string;
  swatchHex: string;
  surfaceFinish: string;
  priceByn: number;
  inStock: boolean;
  leadTimeDays: number | null;
  onRequest: boolean;
  sizeLabel: string | null;
  dimensions: string | null;
  format: string | null;
  strengthGrade: string | null;
  frostResistance: string | null;
  waterAbsorption: string | null;
  hollowness: string | null;
  weightKg: number | null;
  consumptionPerM2: number | null;
  itemsPerPallet: number | null;
  image: ResolvedVariantImage;
}

export async function saveAdminProduct(
  input: AdminProductInput,
  existingId?: string
): Promise<string> {
  if (!input || typeof input !== "object") {
    throw new Error("Некорректные данные товара");
  }

  const title = cleanText(input.title, 512);
  if (!title) throw new Error("Укажите название товара");

  const categorySlug = cleanText(input.categorySlug, 120);
  if (!categorySlug) throw new Error("Укажите категорию");

  const subcategorySlug = cleanText(input.subcategorySlug, 160);
  if (!subcategorySlug) throw new Error("Укажите подкатегорию");

  if (!Array.isArray(input.variants) || input.variants.length === 0) {
    throw new Error("Нужен хотя бы один вариант");
  }

  if (existingId) {
    const [exists] = await sql<{ id: string }[]>`
      SELECT id FROM products WHERE id = ${existingId}
    `;
    if (!exists) throw new Error("Товар не найден");
  }

  const productId = existingId ?? newId("prd");
  const baseSlug = slugify(input.slug?.trim() || title);
  const slug = await uniqueSlug(baseSlug, existingId);

  const baseUnit: BaseUnit =
    input.baseUnit === "M2" || input.baseUnit === "MP" ? input.baseUnit : "PCS";

  const productParams = [
    slug,
    categorySlug,
    subcategorySlug,
    title,
    cleanText(input.brand, 255) || "TIOR",
    optionalText(input.shortDescription, 60000),
    baseUnit,
    numberOrNull(input.consumptionPerM2),
    intOrNull(input.itemsPerPallet),
    optionalText(input.dimensions, 64) ?? "—",
    optionalText(input.format, 64),
    optionalText(input.strengthGrade, 32),
    optionalText(input.frostResistance, 32),
    optionalText(input.waterAbsorption, 32),
    optionalText(input.hollowness, 32),
    numberOrNull(input.weightKg) ?? 0,
    serializeAttributes(input.attributes),
  ];

  const preparedVariants: PreparedVariant[] = [];
  for (const [index, v] of input.variants.entries()) {
    const sku = cleanText(v.sku, 64);
    if (!sku) throw new Error(`Укажите SKU для варианта №${index + 1}`);
    const image = await resolveVariantImage(v.image);
    preparedVariants.push({
      inputId: cleanText(v.id, 64) || null,
      sku,
      colorName: cleanText(v.colorName, 255) || "Стандарт",
      swatchHex: normalizeSwatch(v.swatchHex),
      surfaceFinish: cleanText(v.surfaceFinish, 255) || "Стандарт",
      priceByn: numberOrNull(v.priceByn) ?? 0,
      inStock: bool(v.inStock),
      leadTimeDays: intOrNull(v.leadTimeDays),
      onRequest: bool(v.onRequest),
      sizeLabel: optionalText(v.sizeLabel, 64),
      dimensions: optionalText(v.dimensions, 64),
      format: optionalText(v.format, 64),
      strengthGrade: optionalText(v.strengthGrade, 32),
      frostResistance: optionalText(v.frostResistance, 32),
      waterAbsorption: optionalText(v.waterAbsorption, 32),
      hollowness: optionalText(v.hollowness, 32),
      weightKg: numberOrNull(v.weightKg),
      consumptionPerM2: numberOrNull(v.consumptionPerM2),
      itemsPerPallet: intOrNull(v.itemsPerPallet),
      image,
    });
  }

  await sql.begin(async (tx) => {
    const existingRows = existingId
      ? ((await tx.unsafe(
          "SELECT id FROM product_variants WHERE product_id = $1",
          [productId]
        )) as { id: string }[])
      : [];
    const existingVariantIds = new Set(existingRows.map((r) => r.id));

    if (existingId) {
      await tx.unsafe(
        `UPDATE products SET
          slug=$1, category_slug=$2, subcategory_slug=$3, title=$4, brand=$5,
          short_description=$6, base_unit=$7, consumption_per_m2=$8,
          items_per_pallet=$9, dimensions=$10, format=$11, strength_grade=$12,
          frost_resistance=$13, water_absorption=$14, hollowness=$15,
          weight_kg=$16, attributes=$17
         WHERE id=$18`,
        [...productParams, productId]
      );
    } else {
      await tx.unsafe(
        `INSERT INTO products (
          id, slug, category_slug, subcategory_slug, title, brand,
          short_description, base_unit, consumption_per_m2, items_per_pallet,
          dimensions, format, strength_grade, frost_resistance,
          water_absorption, hollowness, weight_kg, attributes
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18
        )`,
        [productId, ...productParams]
      );
    }

    const keptVariantIds: string[] = [];
    const usedVariantIds = new Set<string>();

    for (const variant of preparedVariants) {
      let variantId =
        variant.inputId &&
        existingVariantIds.has(variant.inputId) &&
        !usedVariantIds.has(variant.inputId)
          ? variant.inputId
          : newId("var");
      if (usedVariantIds.has(variantId)) variantId = newId("var");
      usedVariantIds.add(variantId);
      keptVariantIds.push(variantId);

      const isExisting = existingVariantIds.has(variantId);
      const commonFields = [
        variant.sku,
        variant.colorName,
        variant.swatchHex,
        variant.surfaceFinish,
        variant.priceByn,
        variant.inStock,
        variant.leadTimeDays,
        variant.dimensions,
        variant.format,
        variant.strengthGrade,
        variant.frostResistance,
        variant.waterAbsorption,
        variant.hollowness,
        variant.weightKg,
        variant.consumptionPerM2,
        variant.itemsPerPallet,
        variant.sizeLabel,
        variant.onRequest,
      ];

      if (isExisting) {
        if (variant.image.action === "keep") {
          await tx.unsafe(
            `UPDATE product_variants SET
              sku=$2, color_name=$3, swatch_hex=$4, surface_finish=$5,
              price_byn=$6, in_stock=$7, lead_time_days=$8,
              dimensions=$9, format=$10, strength_grade=$11,
              frost_resistance=$12, water_absorption=$13, hollowness=$14,
              weight_kg=$15, consumption_per_m2=$16, items_per_pallet=$17,
              size_label=$18, on_request=$19
             WHERE id=$1 AND product_id=$20`,
            [variantId, ...commonFields, productId]
          );
        } else {
          await tx.unsafe(
            `UPDATE product_variants SET
              sku=$2, color_name=$3, swatch_hex=$4, surface_finish=$5,
              price_byn=$6, in_stock=$7, lead_time_days=$8,
              dimensions=$9, format=$10, strength_grade=$11,
              frost_resistance=$12, water_absorption=$13, hollowness=$14,
              weight_kg=$15, consumption_per_m2=$16, items_per_pallet=$17,
              size_label=$18, on_request=$19,
              image_url=$20, image_blob=$21
             WHERE id=$1 AND product_id=$22`,
            [
              variantId,
              ...commonFields,
              variant.image.action === "set" ? variant.image.imageUrl : "",
              variant.image.action === "set" ? variant.image.blob : null,
              productId,
            ]
          );
        }
      } else {
        const imageUrl =
          variant.image.action === "set" ? variant.image.imageUrl : "";
        const blob = variant.image.action === "set" ? variant.image.blob : null;
        await tx.unsafe(
          `INSERT INTO product_variants (
            id, product_id, sku, color_name, swatch_hex, surface_finish,
            price_byn, in_stock, lead_time_days, image_url, image_blob,
            dimensions, format, strength_grade, frost_resistance,
            water_absorption, hollowness, weight_kg, consumption_per_m2,
            items_per_pallet, size_label, on_request
          ) VALUES (
            $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22
          )`,
          [
            variantId,
            productId,
            variant.sku,
            variant.colorName,
            variant.swatchHex,
            variant.surfaceFinish,
            variant.priceByn,
            variant.inStock,
            variant.leadTimeDays,
            imageUrl,
            blob,
            variant.dimensions,
            variant.format,
            variant.strengthGrade,
            variant.frostResistance,
            variant.waterAbsorption,
            variant.hollowness,
            variant.weightKg,
            variant.consumptionPerM2,
            variant.itemsPerPallet,
            variant.sizeLabel,
            variant.onRequest,
          ]
        );
      }
    }

    await tx.unsafe(
      "DELETE FROM product_variants WHERE product_id = $1 AND NOT (id = ANY($2::text[]))",
      [productId, keptVariantIds]
    );
  });

  return productId;
}

export async function deleteAdminProduct(id: string): Promise<boolean> {
  const rows = (await sql.unsafe(
    "DELETE FROM products WHERE id = $1 RETURNING id",
    [id]
  )) as { id: string }[];
  return rows.length > 0;
}
