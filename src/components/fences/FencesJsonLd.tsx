import { FENCES_BASE } from "@/data/fences-seo";
import { FENCES_FAQ } from "@/data/fences-faq";

/**
 * JSON-LD structured data for /catalog/zabory —
 * BreadcrumbList + Service + FAQPage (mirrors FencesSeoAccordion).
 */
export function FencesJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Главная",
            item: "https://catalog.tior.by/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Заборы и ограждения",
            item: `https://catalog.tior.by${FENCES_BASE}`,
          },
        ],
      },
      {
        "@type": "Service",
        name: "Изготовление и монтаж заборов под ключ",
        provider: {
          "@type": "Organization",
          name: "TIOR",
          url: "https://catalog.tior.by/",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Минск",
            addressCountry: "BY",
          },
        },
        areaServed: "BY",
        description:
          "Индивидуальное производство и монтаж заборов в Минске и Республике Беларусь: забор-жалюзи, ранчо, металлический штакетник, 3D/2D-сетки, комбинированные системы на кирпичных столбах, Glasssteel, METAlita, KETER и металломодульные заборы. Бесплатный замер, ленточный фундамент, гарантия.",
        serviceType: [
          "Забор-жалюзи",
          "Забор Ранчо",
          "Металлический штакетник",
          "3D/2D-еврозабор",
          "Комбинированные заборы",
          "Glasssteel",
          "METAlita",
          "KETER",
          "Металломодульный забор",
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FENCES_FAQ.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
