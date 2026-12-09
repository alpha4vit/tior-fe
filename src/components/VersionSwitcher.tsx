import Link from "next/link";

type Variant = "light" | "dark" | "azure";

const ITEMS: { href: string; label: string; key: Variant }[] = [
  { href: "/", label: "Основная · Монолит", key: "dark" },
  { href: "/v1", label: "V1 · Бетон", key: "light" },
  { href: "/v3", label: "V3 · Лазурь", key: "azure" },
];

const STYLES: Record<
  Variant,
  { shell: string; active: string; idle: string; divider: string }
> = {
  light: {
    shell: "border-border-subtle bg-white/90",
    active: "bg-[#141416] text-white",
    idle: "text-text-secondary hover:text-text-primary",
    divider: "bg-border-subtle",
  },
  dark: {
    shell: "border-white/10 bg-[#1A1A1C]/90",
    active: "bg-[#E07A22] text-[#111113]",
    idle: "text-white/60 hover:text-white",
    divider: "bg-white/15",
  },
  azure: {
    shell: "border-slate-200 bg-white/85 shadow-sm",
    active: "bg-[#0E7490] text-white",
    idle: "text-slate-500 hover:text-[#0F172A]",
    divider: "bg-slate-200",
  },
};

export function VersionSwitcher({ variant = "light" }: { variant?: Variant }) {
  const s = STYLES[variant];
  const base =
    "rounded-full px-3 py-1.5 font-mono text-[12px] tabular-nums transition-spec";

  return (
    <nav
      aria-label="Версия макета"
      className={`fixed bottom-4 right-4 z-50 flex items-center gap-1 rounded-full border p-1 shadow-lg backdrop-blur-md ${s.shell}`}
    >
      {ITEMS.map((item, i) => (
        <span key={item.href} className="flex items-center gap-1">
          {i > 0 && (
            <span aria-hidden="true" className={`h-3 w-px ${s.divider}`} />
          )}
          <Link
            href={item.href}
            aria-current={item.key === variant ? "page" : undefined}
            className={`${base} ${item.key === variant ? s.active : s.idle}`}
          >
            {item.label}
          </Link>
        </span>
      ))}
    </nav>
  );
}
