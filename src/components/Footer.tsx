"use client";

import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#0D0D0F]">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          {/* Brand */}
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="text-[18px] font-bold tracking-tight text-white">
                TIOR
              </span>
              <span className="font-mono text-[12px] tabular-nums text-white/40">
                {"// CATALOG"}
              </span>
            </Link>
            <p className="mt-2.5 text-[13px] leading-relaxed text-white/50">
              Ограждения, ворота и стеновые материалы под ключ в Минске и по
              всей Беларуси
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-[#E07A22]/30 bg-[#E07A22]/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#E07A22]">
              Монтаж под ключ
            </p>
          </div>

          {/* Contacts */}
          <div className="grid grid-cols-1 gap-x-8 gap-y-2.5 sm:grid-cols-2">
            <a
              href="tel:+375291234567"
              className="inline-flex items-center gap-2 font-mono text-[13px] tabular-nums whitespace-nowrap text-white transition-spec hover:text-[#E07A22]"
            >
              <Phone size={13} strokeWidth={1.5} className="shrink-0 text-[#E07A22]" />
              +375 (29) 123-45-67
            </a>
            <a
              href="mailto:info@tior.by"
              className="inline-flex items-center gap-2 font-mono text-[12px] text-white/70 transition-spec hover:text-[#E07A22]"
            >
              <Mail size={13} strokeWidth={1.5} className="shrink-0 text-[#E07A22]" />
              info@tior.by
            </a>
            <span className="inline-flex items-center gap-2 text-[13px] text-white/55">
              <MapPin size={13} strokeWidth={1.5} className="shrink-0 text-[#E07A22]" />
              г. Минск, доставка по всей РБ
            </span>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] tabular-nums text-white/40">
              <Phone size={13} strokeWidth={1.5} className="shrink-0 text-[#E07A22] opacity-40" />
              Пн–Сб: 09:00 – 19:00
            </span>
          </div>
        </div>

        {/* Legal bar */}
        <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="font-mono text-[11px] tabular-nums text-white/35">
            <p>© 2026 TIOR. Все права защищены.</p>
            <p className="mt-0.5">УНП 190000000 · г. Минск, Республика Беларусь</p>
          </div>
          <Link
            href="/privacy"
            className="text-[12px] text-white/50 transition-spec hover:text-[#E07A22]"
          >
            Политика обработки персональных данных (Закон РБ № 99-З)
          </Link>
        </div>
      </div>
    </footer>
  );
}
