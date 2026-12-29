import type { Metadata } from "next";
import { MetalitaShowcase } from "@/components/metalita/MetalitaShowcase";

export const metadata: Metadata = {
  title: "METAlita — забор с лазерной резкой металла | TIOR",
  description:
    "METAlita — художественные панели из стали 2–3 мм с лазерной резкой. Орнаменты «Живопись» и «Абстракция», полимерное покрытие, тёплая подсветка. Расчёт и монтаж в Минске и по Беларуси.",
  keywords: [
    "METAlita",
    "забор лазерная резка",
    "металлические панели с орнаментом",
    "декоративный забор Минск",
    "лазерная резка металла забор",
    "забор с подсветкой",
  ],
  alternates: { canonical: "/metalita" },
  openGraph: {
    type: "website",
    locale: "ru_BY",
    siteName: "TIOR Каталог",
    title: "METAlita — забор, который ловит свет",
    description:
      "Стальные панели 2–3 мм с лазерной резкой: «Живопись» и «Абстракция». Интерактивная 3D-витрина и расчёт проекта.",
    url: "/metalita",
    images: [
      {
        url: "/bento-grids/fence-metalita.webp",
        width: 1200,
        height: 900,
        alt: "Забор METAlita с лазерной резкой металла",
      },
    ],
  },
};

function MetalitaJsonLd() {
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
            item: "https://catalog.tior.by/catalog/zabory",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "METAlita",
            item: "https://catalog.tior.by/metalita",
          },
        ],
      },
      {
        "@type": "Service",
        name: "METAlita — заборы с лазерной резкой металла",
        serviceType: "Изготовление и монтаж забора METAlita",
        provider: {
          "@type": "Organization",
          name: "TIOR",
          url: "https://catalog.tior.by/",
          telephone: "+375291234567",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Минск",
            addressCountry: "BY",
          },
        },
        areaServed: "BY",
        description:
          "Панели METAlita из стали 2–3 мм с орнаментами «Живопись» и «Абстракция», вырезанными оптоволоконным лазером с ЧПУ. Многослойная антикоррозийная защита и полимерное порошковое покрытие. Заборы на кирпичных и блочных столбах, вставки в ворота и калитки, экраны для террас.",
        offers: {
          "@type": "Offer",
          availability: "https://schema.org/InStock",
          priceCurrency: "BYN",
          url: "https://catalog.tior.by/metalita",
        },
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

export default function MetalitaPage() {
  return (
    <>
      <MetalitaJsonLd />
      <MetalitaShowcase />
    </>
  );
}
