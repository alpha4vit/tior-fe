import type { Metadata } from "next";
import { FencesV2View } from "@/components/fences/FencesV2View";

export const metadata: Metadata = {
  title: "Заборы и ограждения — архитектурный индекс v2 | TIOR Каталог",
  description:
    "Шесть направлений заборов в одном интерактивном индексе: жалюзи, ранчо, металлический штакетник, 3D/2D-еврозабор, системы на кирпичных и блочных столбах и METAlita. Сравните конструкции и рассчитайте периметр.",
  alternates: { canonical: "/catalog/zabory/v2" },
  robots: { index: false, follow: true },
};

export default function FencesV2Page() {
  return <FencesV2View />;
}
