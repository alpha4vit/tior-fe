import Link from "next/link";
import { Fragment } from "react";
import { ChevronRight } from "lucide-react";

export interface Crumb {
  label: string;
  href?: string;
}

/**
 * Single-line breadcrumb trail. The current (last) item truncates with an
 * ellipsis; on <480px viewports middle levels collapse into «…» when there
 * are 3+ crumbs, so the page title always keeps breathing room.
 */
export function Breadcrumbs({
  items,
  className = "",
}: {
  items: Crumb[];
  className?: string;
}) {
  const last = items.length - 1;
  const collapsible = items.length > 2;

  return (
    <nav aria-label="Хлебные крошки" className={className}>
      <ol className="flex min-w-0 items-center gap-1 font-mono text-[11px] tabular-nums text-white/40">
        {items.map((crumb, i) => {
          const isLast = i === last;
          const isMiddle = i > 0 && !isLast;
          // Middle levels collapse into «…» below 480px when collapsible.
          const hiddenOnTiny = collapsible && isMiddle;
          return (
            <Fragment key={i}>
              {collapsible && isLast && (
                <li className="flex items-center gap-1 min-[480px]:hidden">
                  <ChevronRight
                    size={11}
                    aria-hidden="true"
                    className="shrink-0 text-white/25"
                  />
                  <span className="shrink-0 text-white/50">…</span>
                </li>
              )}
              <li
                className={`flex min-w-0 items-center gap-1 ${
                  hiddenOnTiny ? "hidden min-[480px]:flex" : ""
                }`}
              >
                {i > 0 && (
                  <ChevronRight
                    size={11}
                    aria-hidden="true"
                    className="shrink-0 text-white/25"
                  />
                )}
                {crumb.href && !isLast ? (
                  <Link
                    href={crumb.href}
                    className={`transition-colors hover:text-white/80 ${
                      i === 0
                        ? "shrink-0"
                        : "max-w-[9rem] truncate min-[480px]:max-w-[14rem]"
                    }`}
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className={`min-w-0 ${
                      isLast
                        ? "flex-1 truncate text-white/70"
                        : "shrink-0 text-white/70"
                    }`}
                    aria-current={isLast ? "page" : undefined}
                  >
                    {crumb.label}
                  </span>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
