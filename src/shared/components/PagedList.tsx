"use client";

import { type ReactNode, useState } from "react";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

const BUTTON =
  "inline-flex size-11 min-w-11 cursor-pointer items-center justify-center rounded-xl border text-sm font-extrabold disabled:cursor-default disabled:opacity-40";

/** Lista de elementos ya pintados, de a `perPage` por página, con paginador horizontal debajo. */
export const PagedList = ({
  items,
  perPage = 12,
  className,
  label,
}: {
  items: ReactNode[];
  perPage?: number;
  className?: string;
  /** Nombre accesible del paginador. */
  label: string;
}) => {
  const t = useT();
  const [page, setPage] = useState(0);
  const pages = Math.ceil(items.length / perPage);

  return (
    <div className="flex flex-col gap-4">
      <ul className={className}>{items.slice(page * perPage, (page + 1) * perPage)}</ul>
      {pages > 1 && (
        <nav aria-label={label} className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage(page - 1)}
            disabled={page === 0}
            aria-label={t("sedes.pagePrev")}
            className={cn(BUTTON, "border-border-soft bg-surface text-neutral-900")}
          >
            ‹
          </button>
          {Array.from({ length: pages }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setPage(index)}
              aria-label={t("sedes.page", { n: index + 1 })}
              aria-current={index === page ? "page" : undefined}
              className={cn(
                BUTTON,
                index === page ? "border-green-500 bg-green-500 text-white" : "border-border-soft bg-surface text-neutral-900",
              )}
            >
              {index + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPage(page + 1)}
            disabled={page === pages - 1}
            aria-label={t("sedes.pageNext")}
            className={cn(BUTTON, "border-border-soft bg-surface text-neutral-900")}
          >
            ›
          </button>
        </nav>
      )}
    </div>
  );
};
