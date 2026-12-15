import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATALOG_TREE } from "@/data/catalog-tree";
import { getCatalogProducts } from "@/services/catalog-api";
import { CatalogHeader } from "@/components/catalog/CatalogHeader";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { GatesCatalogView } from "@/components/gates/GatesCatalogView";
import { GatesJsonLd } from "@/components/gates/GatesJsonLd";
import { gatesCategoryMetadata } from "@/data/gates-seo";
import { FencesCatalogView } from "@/components/fences/FencesCatalogView";
import { FencesJsonLd } from "@/components/fences/FencesJsonLd";
import { fencesCategoryMetadata } from "@/data/fences-seo";

interface Props {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const cat = CATALOG_TREE.find((c) => c.slug === category);
  if (!cat) return {};
  if (category === "vorota-i-kalitki") return gatesCategoryMetadata();
  if (category === "zabory") return fencesCategoryMetadata();
  return {
    title: `${cat.title} — купить в Минске | TIOR Каталог`,
    description: cat.description,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const cat = CATALOG_TREE.find((c) => c.slug === category);
  if (!cat) notFound();

  if (category === "vorota-i-kalitki") {
    return (
      <>
        <GatesJsonLd />
        <GatesCatalogView />
      </>
    );
  }

  if (category === "zabory") {
    return (
      <>
        <FencesJsonLd />
        <FencesCatalogView />
      </>
    );
  }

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
