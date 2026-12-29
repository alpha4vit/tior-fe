import { sql } from "@/lib/db";
import type { AdminCollection, AdminCollectionInput } from "./types";

interface CollectionRow {
  id: string;
  family: string;
  family_title: string;
  family_subtitle: string | null;
  fence_slug: string;
  slug: string;
  sort_order: number;
  tag: string;
  title: string;
  description: string;
  specs_json: string;
  image_url: string;
  pricing_type: string;
  estimate_price_byn: number | null;
  price_unit: string;
}

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function parseSpecs(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

function toCollection(row: CollectionRow): AdminCollection {
  return {
    id: row.id,
    family: row.family,
    familyTitle: row.family_title,
    familySubtitle: row.family_subtitle,
    fenceSlug: row.fence_slug,
    slug: row.slug,
    sortOrder: row.sort_order,
    tag: row.tag,
    title: row.title,
    description: row.description,
    specs: parseSpecs(row.specs_json),
    imageUrl: row.image_url,
    pricingType: row.pricing_type,
    estimatePriceByn:
      row.estimate_price_byn === null ? null : Number(row.estimate_price_byn),
    priceUnit: row.price_unit,
  };
}

export async function loadAdminCollections(): Promise<AdminCollection[]> {
  const rows = await sql<CollectionRow[]>`
    SELECT id, family, family_title, family_subtitle, fence_slug, slug,
           sort_order, tag, title, description,
           COALESCE(specs::text, '[]') AS specs_json,
           image_url, pricing_type,
           estimate_price_byn::float8 AS estimate_price_byn, price_unit
    FROM fence_collections
    ORDER BY family, sort_order, slug
  `;
  return rows.map(toCollection);
}

export async function saveAdminCollection(
  input: AdminCollectionInput
): Promise<string> {
  if (!input || typeof input !== "object") {
    throw new Error("Некорректные данные коллекции");
  }
  const family = clean(input.family, 32);
  const slug = clean(input.slug, 120);
  const title = clean(input.title, 512);
  if (!family) throw new Error("Укажите семейство (family)");
  if (!slug) throw new Error("Укажите slug коллекции");
  if (!title) throw new Error("Укажите название коллекции");

  const familyTitle = clean(input.familyTitle, 255) || family;
  const fenceSlug = clean(input.fenceSlug, 64) || family;
  const tag = clean(input.tag, 64);
  const description = clean(input.description, 60000);
  const imageUrl = clean(input.imageUrl, 2048);
  const pricingType = clean(input.pricingType, 16) || "ON_REQUEST";
  const priceUnit = clean(input.priceUnit, 8) || "м²";
  const sortOrder =
    typeof input.sortOrder === "number" && Number.isFinite(input.sortOrder)
      ? Math.trunc(input.sortOrder)
      : 0;
  const estimatePriceByn =
    input.estimatePriceByn === null || input.estimatePriceByn === undefined
      ? null
      : Number(input.estimatePriceByn);
  if (estimatePriceByn !== null && !Number.isFinite(estimatePriceByn)) {
    throw new Error("Некорректная ориентировочная цена");
  }
  const specs = Array.isArray(input.specs)
    ? input.specs
        .map((s) => (typeof s === "string" ? s.trim() : ""))
        .filter((s) => s.length > 0)
    : [];
  const id =
    clean(input.id, 80) ||
    `fc-${family}-${slug}`.slice(0, 80);

  if (!input.id) {
    const [conflict] = await sql<{ id: string }[]>`
      SELECT id FROM fence_collections
      WHERE family = ${family} AND slug = ${slug}
    `;
    if (conflict) {
      throw new Error("Коллекция с таким семейством и slug уже существует");
    }
  } else {
    const [conflict] = await sql<{ id: string }[]>`
      SELECT id FROM fence_collections
      WHERE family = ${family} AND slug = ${slug} AND id <> ${id}
    `;
    if (conflict) {
      throw new Error("Коллекция с таким семейством и slug уже существует");
    }
  }

  await sql`
    INSERT INTO fence_collections
      (id, family, family_title, family_subtitle, fence_slug, slug,
       sort_order, tag, title, description, specs, image_url,
       pricing_type, estimate_price_byn, price_unit)
    VALUES
      (${id}, ${family}, ${familyTitle}, ${clean(input.familySubtitle, 2000) || null},
       ${fenceSlug}, ${slug}, ${sortOrder}, ${tag}, ${title}, ${description},
       ${sql.json(specs)}, ${imageUrl}, ${pricingType},
       ${estimatePriceByn}, ${priceUnit})
    ON CONFLICT (id) DO UPDATE SET
      family = EXCLUDED.family,
      family_title = EXCLUDED.family_title,
      family_subtitle = EXCLUDED.family_subtitle,
      fence_slug = EXCLUDED.fence_slug,
      slug = EXCLUDED.slug,
      sort_order = EXCLUDED.sort_order,
      tag = EXCLUDED.tag,
      title = EXCLUDED.title,
      description = EXCLUDED.description,
      specs = EXCLUDED.specs,
      image_url = EXCLUDED.image_url,
      pricing_type = EXCLUDED.pricing_type,
      estimate_price_byn = EXCLUDED.estimate_price_byn,
      price_unit = EXCLUDED.price_unit
  `;
  return id;
}

export async function deleteAdminCollection(id: string): Promise<boolean> {
  const rows = (await sql.unsafe(
    "DELETE FROM fence_collections WHERE id = $1 RETURNING id",
    [id]
  )) as { id: string }[];
  return rows.length > 0;
}
