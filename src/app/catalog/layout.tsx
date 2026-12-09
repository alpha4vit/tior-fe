import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { CATALOG_TREE } from "@/data/catalog-tree";

const blueprintGrid = {
  backgroundImage:
    "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
  backgroundSize: "32px 32px",
};

export default function CatalogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#111113] text-white" style={blueprintGrid}>
      <SiteHeader variant="dark" />

      <div className="border-b border-white/10">
        <nav
          aria-label="Категории каталога"
          className="mx-auto hidden max-w-container px-4 md:block lg:px-6"
        >
          <ol className="flex flex-wrap items-center gap-y-2 py-2.5 font-mono text-[13px] tabular-nums text-white/60">
            <li>
              <Link href="/" className="transition-colors hover:text-white">
                Все категории
              </Link>
            </li>
            {CATALOG_TREE.map((cat) => (
              <li key={cat.href} className="flex items-center gap-6">
                <span aria-hidden="true" className="h-3 w-[1px] bg-white/15" />
                <Link
                  href={cat.href}
                  className="transition-colors hover:text-white"
                >
                  {cat.title}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {children}

      <footer className="border-t border-white/10 py-6">
        <div className="mx-auto flex max-w-container flex-wrap items-center justify-between gap-2 px-4 font-mono text-[13px] tabular-nums text-white/40 lg:px-6">
          <span>© 2026 TIOR · Минск, Беларусь</span>
          <span>Цены в BYN · Наличие обновлено сегодня</span>
        </div>
      </footer>
    </div>
  );
}
