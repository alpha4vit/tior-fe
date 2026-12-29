import type { Metadata } from "next";
import { CalculatorWizard } from "@/components/calculator/CalculatorWizard";
import type { CalculatorCatalog } from "@/components/calculator/estimate-types";
import { getCatalogProducts } from "@/services/catalog-api";
import type { CatalogQueryParams, ProductDto } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Калькулятор сметы — TIOR",
  description:
    "Инженерный калькулятор сметы TIOR: забор по ценам каталога, ворота и комплекс «Забор + Ворота» — расчёт по запросу.",
};

export const dynamic = "force-dynamic";

const blueprintGrid = {
  backgroundImage:
    "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
  backgroundSize: "32px 32px",
};

async function fetchProducts(
  params: CatalogQueryParams
): Promise<ProductDto[]> {
  try {
    const page = await getCatalogProducts({
      ...params,
      page: 0,
      size: params.size ?? 100,
    });
    return page.content;
  } catch {
    return [];
  }
}

function uniqueById(products: ProductDto[]): ProductDto[] {
  const seen = new Set<string>();
  const result: ProductDto[] = [];
  for (const product of products) {
    if (seen.has(product.id)) continue;
    seen.add(product.id);
    result.push(product);
  }
  return result;
}

export default async function CalculatorPage() {
  const [zabory, proflistSetka, accessories] = await Promise.all([
    fetchProducts({ categorySlug: "zabory" }),
    fetchProducts({ categorySlug: "proflist-i-setka" }),
    fetchProducts({ categorySlug: "komplektuyushchie" }),
  ]);

  const hardware = accessories.filter((product) => {
    const sub = product.subcategorySlug ?? "";
    return sub.startsWith("fundamenty") || sub.startsWith("stolby");
  });

  const catalog: CalculatorCatalog = {
    fenceProducts: uniqueById([...zabory, ...proflistSetka]),
    accessoryProducts: hardware,
  };

  return (
    <div
      className="calc-page-bg min-h-[100dvh] overflow-x-hidden bg-[#111113] text-[#F5F4F0]"
      style={blueprintGrid}
    >
      <CalculatorWizard catalog={catalog} />
    </div>
  );
}
