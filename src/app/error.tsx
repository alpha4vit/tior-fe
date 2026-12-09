"use client";

import { useEffect } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { ConstructionBlueprintSvg } from "@/components/errors/ConstructionBlueprintSvg";

const blueprintGrid = {
  backgroundImage:
    "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
  backgroundSize: "32px 32px",
};

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#111113] text-white" style={blueprintGrid}>
      <SiteHeader variant="dark" />

      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg flex-col items-center justify-center px-4 py-12 text-center sm:py-20">
        <div className="w-full">
          <ConstructionBlueprintSvg />

          <p className="mt-6 font-mono text-[12px] uppercase tracking-widest tabular-nums text-[#E07A22]">
            Ошибка 502 // Технические работы на линии
          </p>
          <h1 className="mt-3 text-2xl font-bold leading-tight tracking-[-0.02em] text-white sm:text-3xl">
            Временный сбой связи с сервером
          </h1>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-white/60">
            Идут регламентные работы. Попробуйте обновить страницу через
            несколько секунд или свяжитесь с нами напрямую.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={reset}
              className="flex w-full items-center justify-center rounded-lg bg-[#E07A22] px-5 py-2.5 text-[14px] font-semibold text-[#111113] transition-spec hover:bg-[#F08A32] sm:w-auto"
            >
              Повторить попытку
            </button>
            <a
              href="tel:+375291234567"
              className="font-mono text-[14px] tabular-nums text-white/70 transition-spec hover:text-[#E07A22]"
            >
              +375 (29) 123-45-67
            </a>
          </div>
          <p className="mt-4">
            <Link
              href="/"
              className="font-mono text-[12px] tabular-nums text-white/40 transition-spec hover:text-white"
            >
              ← На главную
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
