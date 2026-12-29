import Link from "next/link";
import { SearchBar } from "@/components/SearchBar";
import { MobileCatalogDrawer } from "@/components/MobileCatalogDrawer";
import { CartButton } from "@/components/cart/CartButton";

export function SiteHeader({
  variant = "light",
  overlay = false,
}: {
  variant?: "light" | "dark" | "azure";
  /** Borderless transparent bar floating over a full-bleed hero (no sticky bar). */
  overlay?: boolean;
}) {
  const dark = variant === "dark";
  const azure = variant === "azure";

  const headerCls = overlay
    ? "absolute inset-x-0 top-0 z-50 h-16"
    : `sticky top-0 z-50 h-16 border-b backdrop-blur-md ${
        dark
          ? "border-white/10 bg-[#111113]/90"
          : azure
            ? "border-slate-200/80 bg-[#F8FAFC]/90"
            : "border-border-subtle bg-[#F5F4F0]/95"
      }`;

  const logoCls = dark ? "text-white" : azure ? "text-[#0F172A]" : "";
  const logoSubCls = dark
    ? "text-white/50"
    : azure
      ? "text-slate-500"
      : "text-text-secondary";
  const badgeCls = dark ? "text-white/50" : azure ? "text-slate-500" : "text-text-secondary";
  const dotCls = dark ? "text-[#E07A22]" : azure ? "text-slate-400" : "text-instock";
  const phoneCls = dark
    ? "text-white hover:text-[#E07A22]"
    : azure
      ? "text-[#0F172A] hover:text-[#0E7490]"
      : "text-text-primary hover:text-accent";
  return (
    <header className={headerCls}>
      <div className="mx-auto flex h-full max-w-container items-center gap-4 px-4 lg:px-6">
        <Link
          href="/"
          className={`flex shrink-0 items-center gap-2 text-[15px] font-bold tracking-tight ${logoCls}`}
        >
          TIOR
          <span
            className={`hidden font-mono text-[13px] font-normal tabular-nums sm:inline ${logoSubCls}`}
          >
            {"// CATALOG"}
          </span>
        </Link>
        <span
          className={`hidden items-center gap-1.5 font-mono text-[12px] tabular-nums sm:flex ${badgeCls}`}
        >
          <span aria-hidden="true" className={`text-[9px] leading-none ${dotCls}`}>
            ●
          </span>
          Минск и РБ
        </span>
        <div className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-xl">
            <SearchBar tone={variant} />
          </div>
        </div>
        <a
          href="tel:+375291234567"
          className={`ml-auto hidden shrink-0 font-mono text-[14px] tabular-nums transition-spec lg:block ${phoneCls}`}
        >
          +375 (29) 123-45-67
        </a>
        <MobileCatalogDrawer variant={variant} />
        <CartButton variant={variant} />
      </div>
    </header>
  );
}
