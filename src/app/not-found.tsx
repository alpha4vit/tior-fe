import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { ConstructionBlueprintSvg } from "@/components/errors/ConstructionBlueprintSvg";

const blueprintGrid = {
  backgroundImage:
    "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
  backgroundSize: "32px 32px",
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#111113] text-white" style={blueprintGrid}>
      <SiteHeader variant="dark" />

      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg flex-col items-center justify-center px-4 py-12 text-center sm:py-20">
        <div className="w-full">
          <ConstructionBlueprintSvg />

          <p className="mt-6 font-mono text-[12px] uppercase tracking-widest tabular-nums text-[#E07A22]">
            Ошибка 404 // Объект не найден
          </p>
          <h1 className="mt-3 text-2xl font-bold leading-tight tracking-[-0.02em] text-white sm:text-3xl">
            Эта страница ещё на стадии стройки
          </h1>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-white/60">
            Раздел пока возводится или был перенесён. Выберите нужные материалы
            в основном каталоге.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="flex w-full items-center justify-center rounded-lg bg-[#E07A22] px-5 py-2.5 text-[14px] font-semibold text-[#111113] transition-spec hover:bg-[#F08A32] sm:w-auto"
            >
              На главную →
            </Link>
            <Link
              href="/catalog/kirpich-i-bloki"
              className="flex w-full items-center justify-center rounded-lg border border-white/20 bg-white/5 px-5 py-2.5 text-[14px] font-medium text-white/80 backdrop-blur-md transition-spec hover:border-white/40 hover:text-white sm:w-auto"
            >
              В каталог материалов
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
