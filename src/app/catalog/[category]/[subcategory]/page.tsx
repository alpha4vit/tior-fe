import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATALOG_TREE } from "@/data/catalog-tree";
import { getCatalogProducts } from "@/services/catalog-api";
import { CatalogHeader } from "@/components/catalog/CatalogHeader";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";

// Sections still under construction — render the custom 404 page
const UNDER_CONSTRUCTION = ["zabory", "vorota-i-kalitki", "proflist-i-setka"];

interface Props {
  params: Promise<{ category: string; subcategory: string }>;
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
  return {
    title: `${found.section.title} — ${found.cat.title} | TIOR Каталог`,
    description: found.cat.description,
  };
}

export default async function SubcategoryPage({ params }: Props) {
  const { category, subcategory } = await params;
  if (UNDER_CONSTRUCTION.includes(category)) notFound();
  const found = findSection(category, subcategory);
  if (!found) notFound();
  const { cat, section } = found;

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
