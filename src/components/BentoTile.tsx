import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

export interface SubcategoryLink {
  label: string;
  href: string;
}

export interface BentoImage {
  src: string;
  alt: string;
}

interface BentoTileProps {
  href: string;
  title: string;
  description: string;
  pills?: SubcategoryLink[];
  dark?: boolean;
  accent?: boolean;
  obsidian?: boolean;
  azure?: boolean;
  image?: BentoImage;
  className?: string;
  /** Short title rendered only below the sm breakpoint. */
  mobileTitle?: string;
  /** Number of pills visible on mobile; the rest appear from sm up. */
  mobilePillLimit?: number;
  children?: ReactNode;
}

export function BentoTile({
  href,
  title,
  description,
  pills = [],
  dark = false,
  accent = false,
  obsidian = false,
  azure = false,
  image,
  className = "",
  mobileTitle,
  mobilePillLimit,
  children,
}: BentoTileProps) {
  const hasImage = Boolean(image);
  const effectiveDark = dark || hasImage || obsidian || azure;

  const tone = azure
    ? accent
      ? {
          card: "border-white/20 bg-gradient-to-br from-[#0E7490] to-[#0284C7] text-white",
          title: "text-white",
          desc: "text-white/80",
          pill: "border border-white/30 bg-white/20 text-white backdrop-blur-md hover:bg-white/30 hover:border-white/50",
          arrow: "text-white/80 group-hover:text-white",
          bg: "",
        }
      : {
          card: "border-slate-900/10 bg-gradient-to-br from-[#EDF6F8] to-[#DCECEF] text-[#0F172A]",
          title: "text-[#0F172A]",
          desc: "text-[#334155]",
          pill: "border border-white/80 bg-white/15 font-semibold text-[#0F172A] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_2px_6px_rgba(15,23,42,0.08)] backdrop-blur-md backdrop-saturate-150 hover:bg-white/35 hover:border-[#0E7490]/60 hover:shadow-[inset_0_1px_1px_rgba(255,255,255,1),0_4px_12px_rgba(14,116,144,0.12)]",
          arrow: "text-[#0F172A] group-hover:text-[#0E7490]",
          bg: "",
        }
    : obsidian
    ? accent
      ? {
          card: "border-white/10 bg-gradient-to-br from-[#D96B27] to-[#B54918] text-white",
          title: "text-white",
          desc: "text-white/80",
          pill: "border border-white/25 bg-white/10 text-white backdrop-blur-md hover:bg-white/20 hover:border-white/50",
          arrow: "text-white/80 group-hover:text-white",
          bg: "",
        }
      : {
          card: "border-white/10 bg-[#16161A] text-white",
          title: "text-white",
          desc: "text-white/70",
          pill: "border border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20 hover:border-white/50",
          arrow: "text-white/70 group-hover:text-[#E07A22]",
          bg: "",
        }
    : accent
    ? {
        card: "border-transparent bg-accent text-white",
        title: "text-white",
        desc: "text-white/75",
        pill: "border-white/30 bg-white/10 text-white backdrop-blur-md hover:bg-white hover:text-accent",
        arrow: "text-white/80 group-hover:text-white",
        bg: "",
      }
    : effectiveDark
    ? {
        card: "border-transparent text-white",
        title: "text-white",
        desc: "text-white/80",
        pill: "border border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20 hover:border-white/50",
        arrow: "text-white/80 group-hover:text-white",
        bg: hasImage
          ? ""
          : "bg-gradient-to-br from-[#2B2B30] via-[#1E1E20] to-[#121214]",
      }
    : {
        card: "border-border-subtle bg-surface text-text-primary",
        title: "text-text-primary",
        desc: "text-text-secondary",
        pill: "border-border-subtle bg-surface text-text-secondary hover:border-accent hover:text-text-primary",
        arrow: "text-text-secondary group-hover:text-accent",
        bg: "",
      };

  return (
    <article
      className={`group relative flex min-h-[190px] flex-col overflow-hidden rounded-2xl border p-3.5 transition-spec duration-150 sm:min-h-[280px] sm:p-5 lg:p-6 ${tone.card} ${
        obsidian
          ? "transition-colors hover:border-[#E07A22]/60"
          : azure
            ? "transition-colors hover:border-[#0E7490]/50"
            : ""
      } ${className}`}
    >
      {hasImage && image && (
        <>
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={`object-cover object-right-bottom transition-transform duration-500 group-hover:scale-105 ${
              azure ? "brightness-110 contrast-95" : ""
            }`}
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 ${
              azure
                ? "bg-gradient-to-b from-[#EDF6F8]/90 via-[#EDF6F8]/35 to-transparent"
                : "bg-gradient-to-b from-[#141416]/85 via-[#141416]/45 to-[#141416]/85"
            }`}
          />
        </>
      )}
      {effectiveDark && !hasImage && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 -z-0 ${tone.bg} transition-transform duration-500 group-hover:scale-105`}
        />
      )}
      {!effectiveDark && (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-0 bg-surface-muted/40 opacity-0 transition-spec duration-150 group-hover:opacity-100"
        />
      )}

      {accent ? (
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
      ) : null}

      <Link
        href={href}
        aria-label={title}
        className="absolute inset-0 z-10 rounded-2xl"
      >
        <span className="sr-only">{title}</span>
      </Link>

      <div className="pointer-events-none relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3
            className={`text-base font-semibold leading-tight tracking-[-0.01em] sm:text-[20px] sm:leading-[1.25] ${tone.title}`}
          >
            {mobileTitle ? (
              <>
                <span className="sm:hidden">{mobileTitle}</span>
                <span className="hidden sm:inline">{title}</span>
              </>
            ) : (
              title
            )}
          </h3>
          <p className={`mt-1 hidden text-[15px] leading-normal sm:block ${tone.desc}`}>
            {description}
          </p>
        </div>
        <ArrowUpRight
          size={22}
          strokeWidth={1.5}
          aria-hidden="true"
          className={`mt-0.5 h-[18px] w-[18px] shrink-0 transition-spec duration-150 sm:h-[22px] sm:w-[22px] ${tone.arrow}`}
        />
      </div>

      {pills.length > 0 && (
        <nav aria-label={`Подразделы: ${title}`} className="pointer-events-none relative mt-4 sm:mt-5">
          <ul className="flex flex-wrap gap-1.5 sm:gap-2">
            {pills.map((pill, i) => (
              <li
                key={`${pill.href}-${pill.label}`}
                className={
                  mobilePillLimit !== undefined && i >= mobilePillLimit
                    ? "hidden sm:block"
                    : ""
                }
              >
                <Link
                  href={pill.href}
                  className={`pointer-events-auto relative z-20 inline-block rounded-lg border px-2 py-1 font-mono text-[11px] tabular-nums transition-spec duration-150 sm:px-3 sm:py-1.5 sm:text-[13px] ${tone.pill}`}
                >
                  {pill.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {children && <div className="pointer-events-none relative mt-auto pt-4">{children}</div>}
    </article>
  );
}
