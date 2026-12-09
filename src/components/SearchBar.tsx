"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";

export function SearchBar({
  tone = "light",
}: {
  tone?: "light" | "dark" | "azure";
}) {
  const dark = tone === "dark";
  const azure = tone === "azure";
  const [isDesktop, setIsDesktop] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const placeholder = dark
    ? isDesktop
      ? "Поиск по названию, артикулу или коду RAL..."
      : "Поиск..."
    : "Поиск по названию, артикулу или коду RAL...";

  return (
    <div className="relative w-full">
      <Search
        className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${
          dark ? "text-white/45" : azure ? "text-slate-400" : "text-text-secondary"
        }`}
        size={16}
        strokeWidth={1.5}
        aria-hidden="true"
      />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        aria-label="Поиск по каталогу"
        className={`w-full rounded-lg border py-2 pl-9 text-[14px] transition-spec focus:outline-none ${
          query ? "pr-9 md:pr-12" : "pr-3 md:pr-10"
        } ${
          dark
            ? "h-10 border-white/15 bg-[#1A1A1D] text-white placeholder:text-white/45 focus:border-[#E07A22]"
            : azure
              ? "border-slate-200 bg-white text-[#0F172A] placeholder:text-slate-400 focus:border-[#0E7490]"
              : "border-[var(--border-subtle)] bg-white/80 text-text-primary placeholder:text-text-secondary focus:border-[#141416] focus:bg-white"
        }`}
      />
      {query && (
        <button
          type="button"
          aria-label="Очистить поиск"
          onClick={() => setQuery("")}
          className={`absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors ${
            dark
              ? "text-white/50 hover:text-[#E07A22]"
              : azure
                ? "text-slate-400 hover:text-[#0E7490]"
                : "text-text-secondary hover:text-accent"
          }`}
        >
          <X size={14} strokeWidth={1.5} aria-hidden="true" />
        </button>
      )}
      {!query && (
        <kbd
          className={`pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border px-1.5 py-0.5 font-mono text-[11px] tabular-nums sm:inline-flex ${
            dark
              ? "border-white/15 bg-[#1A1A1D] text-white/40"
              : azure
                ? "border-slate-200 bg-slate-50 text-slate-400"
                : "border-[var(--border-subtle)] bg-surface text-text-secondary"
          }`}
        >
          /
        </kbd>
      )}
    </div>
  );
}
