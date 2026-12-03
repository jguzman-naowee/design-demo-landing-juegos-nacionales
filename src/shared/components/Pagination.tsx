import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  buildPageRange,
  hasNextPage,
  hasPreviousPage,
  type PaginationState,
} from "../types/pagination.types";
import { getT } from "@/i18n/server";

interface PaginationProps {
  state: PaginationState;
  /**
   * Construye el href de cada página. Mantiene la paginación navegable y
   * cacheable (son enlaces reales, no estado de cliente).
   */
  buildHref: (page: number) => string;
  className?: string;
}

/**
 * Server Component a propósito: no tiene estado ni eventos, solo enlaces. Si
 * llevara "use client", la prop `buildHref` no podría cruzar la frontera —
 * las funciones no son serializables.
 */

const itemClass = cn(
  "inline-flex h-11 min-w-11 items-center justify-center rounded-full px-3",
  "text-sm font-semibold transition-colors",
);

export const Pagination = async ({
  state,
  buildHref,
  className,
}: PaginationProps) => {
  const t = await getT();
  if (state.totalPages <= 1) return null;

  const pages = buildPageRange(state.page, state.totalPages);

  return (
    <nav
      aria-label={t("pagination.label")}
      className={cn("flex items-center justify-center gap-1", className)}
    >
      {hasPreviousPage(state) && (
        <Link
          href={buildHref(state.page - 1)}
          rel="prev"
          className={cn(itemClass, "text-ink-soft hover:bg-surface-alt")}
        >
          Anterior
        </Link>
      )}

      {pages.map((page, index) =>
        page === "…" ? (
          <span
            key={`gap-${index}`}
            aria-hidden
            className={cn(itemClass, "text-ink-muted")}
          >
            …
          </span>
        ) : (
          <Link
            key={page}
            href={buildHref(page)}
            aria-current={page === state.page ? "page" : undefined}
            className={cn(
              itemClass,
              page === state.page
                ? "bg-brand-primary text-white"
                : "text-ink-soft hover:bg-surface-alt",
            )}
          >
            {page}
          </Link>
        ),
      )}

      {hasNextPage(state) && (
        <Link
          href={buildHref(state.page + 1)}
          rel="next"
          className={cn(itemClass, "text-ink-soft hover:bg-surface-alt")}
        >
          Siguiente
        </Link>
      )}
    </nav>
  );
};
