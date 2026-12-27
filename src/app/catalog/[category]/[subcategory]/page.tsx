import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATALOG_TREE } from "@/data/catalog-tree";
import { getCatalogProducts } from "@/services/catalog-api";
import { CatalogHeader } from "@/components/catalog/CatalogHeader";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { GatesCatalogView } from "@/components/gates/GatesCatalogView";
import { GatesJsonLd } from "@/components/gates/GatesJsonLd";
import { gatesSubcategoryMetadata } from "@/data/gates-seo";
import { FencesCatalogView } from "@/components/fences/FencesCatalogView";
import { FencesJsonLd } from "@/components/fences/FencesJsonLd";
import { fencesSubcategoryMetadata } from "@/data/fences-seo";

interface Props {
  params: Promise<{ category: string; subcategory: string }>;
  searchParams: Promise<{ category?: string }>;
}

function findSection(categorySlug: string, sectionSlug: string) {
  const cat = CATALOG_TREE.find((c) => c.slug === categorySlug);
  if (!cat) return null;
  const section = cat.sections.find(
    (s) => s.href === `/catalog/${categorySlug}/${sectionSlug}`
  );
  return section ? { cat, section } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, subcategory } = await params;
  const found = findSection(category, subcategory);
  if (!found) return {};
  if (category === "vorota-i-kalitki") {
    return gatesSubcategoryMetadata(subcategory);
  }
  if (category === "zabory") {
    return fencesSubcategoryMetadata(subcategory);
  }
  return {
    title: `${found.section.title} — ${found.cat.title} | TIOR Каталог`,
    description: found.cat.description,
  };
}

export default async function SubcategoryPage({ params, searchParams }: Props) {
  const { category, subcategory } = await params;
  const found = findSection(category, subcategory);
  if (!found) notFound();
  const { cat, section } = found;
  const { category: granular } = await searchParams;

  if (category === "vorota-i-kalitki") {
    return (
      <>
        <GatesJsonLd />
        <GatesCatalogView activeSlug={subcategory} />
      </>
    );
  }

  if (category === "zabory") {
    // Забор Ранчо — purchasable collections (BYN / м²) in the standard
    // catalog: STRONG / Ю / PRINTmittal / Т / GLASSsteel.
    // ?category=<collection> drills into one collection.
    if (subcategory === "rancho") {
      const RANCHO_COLLECTIONS = new Set([
        "strong",
        "yu",
        "printmittal",
        "t",
        "glasssteel",
      ]);
      const profileSub =
        granular && RANCHO_COLLECTIONS.has(granular)
          ? `rancho/${granular}`
          : "rancho";
      const data = await getCatalogProducts({
        categorySlug: "zabory",
        subcategorySlug: profileSub,
        size: 12,
      });
      return (
        <main className="mx-auto max-w-container px-4 pb-10 lg:px-6">
          <CatalogHeader category={cat} section={section} />
          <CatalogBrowser
            key={profileSub}
            categorySlug="zabory"
            subcategorySlug={profileSub}
            initialData={data}
          />
        </main>
      );
    }
    return (
      <>
        <FencesJsonLd />
        <FencesCatalogView activeSlug={subcategory} />
      </>
    );
  }

  const sectionSlug = section.href.split("/").pop()!;
  const data = await getCatalogProducts({
    categorySlug: cat.slug,
    subcategorySlug: sectionSlug,
    size: 12,
  });

  return (
    <main className="mx-auto max-w-container px-4 pb-10 lg:px-6">
      <CatalogHeader category={cat} section={section} />
      <CatalogBrowser
        categorySlug={cat.slug}
        subcategorySlug={sectionSlug}
        initialData={data}
      />
    </main>
  );
}
