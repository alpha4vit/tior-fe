import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATALOG_TREE } from "@/data/catalog-tree";
import { getCatalogProducts } from "@/services/catalog-api";
import { CatalogHeader } from "@/components/catalog/CatalogHeader";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";

// Sections still under construction — render the custom 404 page
const UNDER_CONSTRUCTION = ["zabory", "vorota-i-kalitki", "proflist-i-setka"];

interface Props {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const cat = CATALOG_TREE.find((c) => c.slug === category);
  if (!cat) return {};
  return {
    title: `${cat.title} — купить в Минске | TIOR Каталог`,
    description: cat.description,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  if (UNDER_CONSTRUCTION.includes(category)) notFound();
  const cat = CATALOG_TREE.find((c) => c.slug === category);
  if (!cat) notFound();

  const data = await getCatalogProducts({ categorySlug: cat.slug, size: 12 });

  return (
    <main className="mx-auto max-w-container px-4 pb-10 lg:px-6">
      <CatalogHeader category={cat} />
      <CatalogBrowser
        categorySlug={cat.slug}
        initialData={data}
      />
    </main>
  );
}
