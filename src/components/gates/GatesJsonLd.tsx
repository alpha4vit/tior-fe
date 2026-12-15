import { GATES_BASE } from "@/data/gates-seo";
import { GATES_FAQ } from "@/data/gates-faq";

/**
 * JSON-LD structured data for /catalog/vorota-i-kalitki —
 * BreadcrumbList + Service + FAQPage (mirrors GatesSeoAccordion).
 */
export function GatesJsonLd() {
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
            name: "Ворота и калитки",
            item: `https://catalog.tior.by${GATES_BASE}`,
          },
        ],
      },
      {
        "@type": "Service",
        name: "Изготовление и монтаж ворот и калиток под ключ",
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
          "Индивидуальное производство и монтаж откатных, секционных, распашных ворот и рольворот в Минске и Республике Беларусь: бесплатный замер, автоматика, гарантия.",
        serviceType: [
          "Откатные ворота",
          "Секционные ворота",
          "Распашные ворота",
          "Рольворота",
          "Калитки и комплекты",
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: GATES_FAQ.map((f) => ({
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
