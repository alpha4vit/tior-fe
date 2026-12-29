import { CATALOG_TREE } from "@/data/catalog-tree";
import type { AdminProduct } from "./types";

export interface AdminFilterOption {
  /** Slug within the parent: type slug or subtype slug. */
  slug: string;
  /** Full value stored in `products.subcategory_slug` for subtypes. */
  fullSlug: string;
  label: string;
  count: number;
}

export interface AdminTypeFilter extends AdminFilterOption {
  subtypes: AdminFilterOption[];
}

export interface AdminCategoryFilter {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  count: number;
  types: AdminTypeFilter[];
}

interface DbTypeCount {
  count: number;
  subtypes: Map<string, number>;
}

interface DbCategoryCount {
  count: number;
  types: Map<string, DbTypeCount>;
}

interface TypeBlueprint {
  slug: string;
  label: string;
  subtypes: Map<string, string>;
}

const EXTRA_SUBTYPE_LABELS: Record<string, string> = {
  "videodomofony/kamery": "Камеры видеонаблюдения",
  "zhalyuzi/mononota-j": "monoNOTA J-коллекция",
  "zhalyuzi/angle-l": "Angle L-коллекция",
  "zhalyuzi/duonota-s": "duoNOTA S-коллекция",
  "zhalyuzi/strong-s": "Strong S-коллекция",
  "zhalyuzi/h-collection": "H-коллекция (ранчо)",
  "shtaketnik/l-trapetsiya": "L-трапеция",
};

const EXTRA_TYPE_LABELS: Record<string, string> = {
  rancho: "РАНЧО",
  zhalyuzi: "ЗАБОР-ЖАЛЮЗИ",
  shtaketnik: "ШТАКЕТНИК",
  bloki: "Блоки для забора",
  kirpich: "Кирпич",
  plitka: "Облицовочная плитка",
};

export function parseSubcategorySlug(slug: string): {
  type: string;
  subtype: string | null;
} {
  const [type = "", ...rest] = slug.trim().split("/");
  const subtype = rest.join("/");
  return { type, subtype: subtype || null };
}

function lastPathSegment(href: string): string {
  const path = href.split("?")[0] ?? href;
  const parts = path.split("/").filter(Boolean);
  return parts[parts.length - 1] ?? "";
}

function collectionSlugFromHref(href: string): string | null {
  const queryIndex = href.indexOf("?");
  if (queryIndex >= 0) {
    const params = new URLSearchParams(href.slice(queryIndex + 1));
    const fromQuery = params.get("category");
    if (fromQuery) return fromQuery;
  }
  const slug = lastPathSegment(href);
  return slug || null;
}

function humanizeSlug(slug: string): string {
  const spaced = slug.replace(/[-_]+/g, " ").trim();
  return spaced ? spaced[0].toUpperCase() + spaced.slice(1) : slug;
}


/**
 * Human-readable Russian label for a `products.subcategory_slug` value.
 * Uses the catalog tree collections/sections and known DB extras, falling
 * back to a capitalized slug only for truly unknown values.
 */
export function getAdminSubcategoryLabel(
  categorySlug: string,
  subcategorySlug: string
): string {
  const { type, subtype } = parseSubcategorySlug(subcategorySlug);
  if (!type) return "—";
  const tree = CATALOG_TREE.find((c) => c.slug === categorySlug);
  const section = tree?.sections.find((s) => lastPathSegment(s.href) === type);
  if (!subtype) {
    const legacyTypeLabel =
      section?.title === "Комплектующие и крепеж"
        ? "Комплектующие"
        : section?.title;
    return legacyTypeLabel ?? EXTRA_TYPE_LABELS[type] ?? humanizeSlug(type);
  }
  const collection = section?.collections.find(
    (c) => collectionSlugFromHref(c.href) === subtype
  );
  if (collection) return collection.label;
  return (
    EXTRA_SUBTYPE_LABELS[`${type}/${subtype}`] ?? humanizeSlug(subtype)
  );
}

export function buildAdminFilterTree(
  products: AdminProduct[]
): AdminCategoryFilter[] {
  const counts = new Map<string, DbCategoryCount>();
  for (const product of products) {
    const { type, subtype } = parseSubcategorySlug(product.subcategorySlug);
    if (!type) continue;
    let cat = counts.get(product.categorySlug);
    if (!cat) {
      cat = { count: 0, types: new Map() };
      counts.set(product.categorySlug, cat);
    }
    cat.count += 1;
    let typeCount = cat.types.get(type);
    if (!typeCount) {
      typeCount = { count: 0, subtypes: new Map() };
      cat.types.set(type, typeCount);
    }
    typeCount.count += 1;
    if (subtype) {
      typeCount.subtypes.set(subtype, (typeCount.subtypes.get(subtype) ?? 0) + 1);
    }
  }

  const treeSlugs = new Set<string>();
  const result: AdminCategoryFilter[] = [];

  for (const treeCategory of CATALOG_TREE) {
    treeSlugs.add(treeCategory.slug);
    const typeBlueprints = new Map<string, TypeBlueprint>();

    const ensureType = (slug: string, label: string): TypeBlueprint => {
      let existing = typeBlueprints.get(slug);
      if (!existing) {
        existing = { slug, label, subtypes: new Map() };
        typeBlueprints.set(slug, existing);
      }
      return existing;
    };

    for (const section of treeCategory.sections) {
      const typeSlug = lastPathSegment(section.href);
      if (!typeSlug) continue;
      const blueprint = ensureType(typeSlug, section.title);
      for (const collection of section.collections) {
        const subtypeSlug = collectionSlugFromHref(collection.href);
        if (subtypeSlug) blueprint.subtypes.set(subtypeSlug, collection.label);
      }
    }

    const dbCounts = counts.get(treeCategory.slug);
    for (const [typeSlug, dbType] of dbCounts?.types ?? []) {
      const label =
        EXTRA_TYPE_LABELS[typeSlug] ?? humanizeSlug(typeSlug);
      const blueprint = ensureType(typeSlug, label);
      for (const subtypeSlug of dbType.subtypes.keys()) {
        if (!blueprint.subtypes.has(subtypeSlug)) {
          const full = `${typeSlug}/${subtypeSlug}`;
          blueprint.subtypes.set(
            subtypeSlug,
            EXTRA_SUBTYPE_LABELS[full] ?? humanizeSlug(subtypeSlug)
          );
        }
      }
    }

    const types: AdminTypeFilter[] = [];
    for (const blueprint of typeBlueprints.values()) {
      const dbType = dbCounts?.types.get(blueprint.slug);
      const subtypes: AdminFilterOption[] = [...blueprint.subtypes.entries()]
        .map(([subtypeSlug, label]) => ({
          slug: subtypeSlug,
          fullSlug: `${blueprint.slug}/${subtypeSlug}`,
          label,
          count: dbType?.subtypes.get(subtypeSlug) ?? 0,
        }))
        .filter((subtype) => subtype.count > 0);
      types.push({
        slug: blueprint.slug,
        fullSlug: blueprint.slug,
        label: blueprint.label,
        count: dbType?.count ?? 0,
        subtypes,
      });
    }

    result.push({
      slug: treeCategory.slug,
      title: treeCategory.title,
      shortTitle: treeCategory.shortTitle,
      description: treeCategory.description,
      count: dbCounts?.count ?? 0,
      types,
    });
  }

  // Keep any unexpected DB categories visible as well.
  for (const [categorySlug, dbCat] of counts) {
    if (treeSlugs.has(categorySlug)) continue;
    const types: AdminTypeFilter[] = [...dbCat.types.entries()].map(
      ([typeSlug, dbType]) => ({
        slug: typeSlug,
        fullSlug: typeSlug,
        label: EXTRA_TYPE_LABELS[typeSlug] ?? humanizeSlug(typeSlug),
        count: dbType.count,
        subtypes: [...dbType.subtypes.entries()].map(
          ([subtypeSlug, count]) => ({
            slug: subtypeSlug,
            fullSlug: `${typeSlug}/${subtypeSlug}`,
            label:
              EXTRA_SUBTYPE_LABELS[`${typeSlug}/${subtypeSlug}`] ??
              humanizeSlug(subtypeSlug),
            count,
          })
        ),
      })
    );
    result.push({
      slug: categorySlug,
      title: humanizeSlug(categorySlug),
      shortTitle: humanizeSlug(categorySlug),
      description: "",
      count: dbCat.count,
      types,
    });
  }

  return result;
}
