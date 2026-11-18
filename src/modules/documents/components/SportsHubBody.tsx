"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { Container } from "@/components/UX-UI/Container";
import { SegmentedControl } from "@/components/UX-UI/SegmentedControl";
import { StickyBar } from "@/components/UX-UI/StickyBar";
import { useT } from "@/i18n/LocaleProvider";
import { EmptyState } from "@/shared/components/EmptyState";
import { filterSportEntries, parseSportsQuery, type SportEntry, sportsHref, type SportsQuery } from "../sportsQuery";
import { SportsFilters } from "./SportsFilters";

export interface SportsHubData {
  /** Tarjetas con foto o pictograma oficial (DC-036). */
  sports: SportEntry[];
  /** Deportes con manual, para la pestaña Manuales. */
  manuals: SportEntry[];
  /** Tarjeta y fila de cada deporte, pintadas en el servidor y elegidas aquí por clave. */
  cards: Record<string, ReactNode>;
  rows: Record<string, ReactNode>;
  paralympic: boolean;
}

/**
 * Cuerpo de `/deportes`: filtros a la izquierda y tarjetas o manuales a la derecha.
 * Filtra con la consulta que le llega: del servidor o, en la copia estática, de la URL.
 */
export const SportsHubBody = ({ query, data }: { query: SportsQuery; data: SportsHubData }) => {
  const t = useT();
  const isManuals = query.vista === "manuales";
  const pool = isManuals ? data.manuals : data.sports;
  const shown = filterSportEntries(pool, query);
  const countKey = isManuals ? "sportsHub.manualsCount" : "sportsHub.count";
  const count = t(`${countKey}.${pool.length === 1 ? "one" : "other"}` as const, {
    shown: shown.length,
    total: pool.length,
  });

  const empty =
    pool.length === 0 ? (
      <EmptyState message={t(isManuals ? "sportsHub.emptyManuals" : "sportsHub.empty")} />
    ) : (
      <EmptyState
        message={t("state.emptyFiltered")}
        action={
          <Link
            href={sportsHref(query, { q: "", tipo: undefined, programacion: false, paralimpico: false })}
            scroll={false}
            className="rounded-full border border-border-field px-4 py-2 text-sm font-bold text-ink-soft hover:border-brand-primary hover:text-brand-primary"
          >
            {t("sportsHub.clearFilters")}
          </Link>
        }
      />
    );

  return (
    <Container className="mt-10 grid items-start gap-6 pb-24 md:mt-14 md:pb-32 lg:grid-cols-[var(--spacing-filters)_minmax(0,1fr)] lg:gap-8">
      <aside className="lg:sticky lg:top-[calc(var(--spacing-header)+1.5rem)]">
        <Suspense fallback={null}>
          <SportsFilters paralympic={data.paralympic} />
        </Suspense>
      </aside>

      <div className="min-w-0">
        {/* Barra pegada bajo el header: la vista y el conteo siguen a mano al bajar por 50 tarjetas. */}
        <StickyBar className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface py-3">
          <SegmentedControl
            label={t("sportsHub.view")}
            items={[
              { label: t("sportsHub.view.sports"), href: sportsHref(query, { vista: "deportes" }), active: !isManuals },
              { label: t("sportsHub.view.manuals"), href: sportsHref(query, { vista: "manuales" }), active: isManuals },
            ]}
          />
          <p aria-live="polite" className="text-sm text-neutral-600 tabular-nums">
            {count}
          </p>
        </StickyBar>

        {shown.length === 0 ? (
          <div className="mt-6">{empty}</div>
        ) : isManuals ? (
          <ul className="mt-2 divide-y divide-border">
            {shown.map((entry) => (
              <li key={entry.key}>{data.rows[entry.key]}</li>
            ))}
          </ul>
        ) : (
          <ul className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {shown.map((entry) => (
              <li key={entry.key}>{data.cards[entry.key]}</li>
            ))}
          </ul>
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
