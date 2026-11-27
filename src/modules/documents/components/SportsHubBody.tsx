"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { withSportIcons } from "@/shared/components/competition/sportOptions";
import { Container } from "@/components/UX-UI/Container";
import { TABLE_HEAD_CELL } from "@/components/UX-UI/table";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/shared/components/EmptyState";
import { filterSportEntries, parseSportsQuery, type SportEntry, sportsHref, type SportsQuery } from "../sportsQuery";
import { SportsFilters } from "./SportsFilters";

export interface SportsHubData {
  /** Deportes con foto o pictograma oficial (DC-036). */
  sports: SportEntry[];
  /** Fila de cada deporte, pintada en el servidor y elegida aquí por clave. */
  rows: Record<string, ReactNode>;
  /** Tarjeta de cada deporte, para pantallas por debajo de `lg`. */
  cards: Record<string, ReactNode>;
  paralympic: boolean;
  /** Opciones del filtro de delegación. */
  delegations: { value: string; label: string }[];
}

/**
 * Cuerpo de `/deportes`: filtros arriba y la tabla de deportes debajo.
 * Filtra con la consulta que le llega: del servidor o, en la copia estática, de la URL.
 */
export const SportsHubBody = ({ query, data }: { query: SportsQuery; data: SportsHubData }) => {
  const t = useT();
  const pool = data.sports;
  const shown = filterSportEntries(pool, query);
  const empty =
    pool.length === 0 ? (
      <EmptyState message={t("sportsHub.empty")} />
    ) : (
      <EmptyState
        message={t("state.emptyFiltered")}
        action={
          <Link
            href={sportsHref(query, { q: "", tipo: undefined, delegacion: undefined, programacion: false, paralimpico: false })}
            scroll={false}
            className="inline-flex min-h-11 items-center rounded-full border border-border-field px-4 text-sm font-bold text-ink-soft hover:border-brand-primary hover:text-brand-primary"
          >
            {t("sportsHub.clearFilters")}
          </Link>
        }
      />
    );

  return (
    <Container className="mt-10 flex flex-col gap-6 pb-0 md:mt-14">
      <Suspense fallback={null}>
        <SportsFilters paralympic={data.paralympic} delegations={data.delegations} sportNames={withSportIcons(pool.map((entry) => ({ value: entry.competitionId ?? entry.key, label: entry.name })))} />
      </Suspense>

      <div className="min-w-0">
        {shown.length === 0 ? (
          <div className="mt-6">{empty}</div>
        ) : (
          <>
            {/* Por debajo de `lg` la tabla no cabe: cada deporte es una tarjeta. */}
            <ul aria-label={t("sportsHub.tableCaption")} className="flex list-none flex-col gap-3 lg:hidden">
              {shown.map((entry) => data.cards[entry.key])}
            </ul>

            {/* Misma piel que la tabla de /calendario-resultados, sin la franja de días.
                `relative`: sin él los `sr-only` absolutos ensanchan la página entera. */}
            <div
              role="region"
              tabIndex={0}
              aria-label={t("sportsHub.tableCaption")}
              className="relative hidden overflow-x-auto rounded-container border border-border-soft lg:block"
            >
              <table className="w-full border-collapse">
                <caption className="sr-only">{t("sportsHub.tableCaption")}</caption>
                <thead>
                  <tr>
                    {(["sport", "type", "documents", "schedule"] as const).map((col) => (
                      <th
                        key={col}
                        scope="col"
                        className={cn(
                          TABLE_HEAD_CELL,
                          "px-4 xl:px-6",
                          col === "sport" && "w-[34%]",
                          col === "schedule" && "text-right",
                        )}
                      >
                        {t(`sportsHub.col.${col}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="[&>tr:last-child>*]:border-b-0">
                  {shown.map((entry) => data.rows[entry.key])}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </Container>
  );
};

/** Copia estática: lee la consulta de la URL en el navegador. Va dentro de `<Suspense>`. */
export const SportsHubFromUrl = ({ data }: { data: SportsHubData }) => {
  const params = useSearchParams();
  return <SportsHubBody query={parseSportsQuery(Object.fromEntries(params))} data={data} />;
};
