import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { QuickViewProvider } from "@/context/QuickViewContext";
import { FooterMount } from "@/components/FooterMount";
import { ScrollToTopButton } from "@/components/ui/ScrollToTopButton";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["cyrillic", "latin"],
  variable: "--font-jetbrains",
  weight: ["400", "500"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#111113",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://catalog.tior.by"),
  title: {
    default: "TIOR — Каталог кирпича, заборов, ворот и стройматериалов в Минске",
    template: "%s | TIOR Каталог",
  },
  description:
    "Каталог кирпича, заборов, ворот и строительных материалов в Минске и по всей Беларуси. Цены в BYN, наличие на складе, RAL-покрытие, калькулятор сметы.",
  keywords: [
    "заборы Минск",
    "кирпич купить Минск",
    "евроштакетник",
    "жалюзи забор",
    "ранчо забор",
    "ворота откатные",
    "стройматериалы Беларусь",
    "RAL покрытие",
  ],
  openGraph: {
    type: "website",
    locale: "ru_BY",
    siteName: "TIOR Каталог",
    title: "TIOR — Каталог кирпича, заборов, ворот и стройматериалов в Минске",
    description:
      "Кирпич, заборы, ворота и строительные материалы. Цены в BYN, наличие на складе, калькулятор сметы.",
    url: "https://catalog.tior.by",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" className={jetbrainsMono.variable}>
      <body className="font-sans antialiased">
        <CartProvider>
          <QuickViewProvider>
            {children}
            <FooterMount />
            <ScrollToTopButton />
          </QuickViewProvider>
        </CartProvider>
      </body>
    </html>
  );
}
