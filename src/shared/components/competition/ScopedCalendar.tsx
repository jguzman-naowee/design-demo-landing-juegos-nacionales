"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useLocale, useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { buildScopedModel } from "@/modules/competition/calendarModel";
import { type CompetitionData, createCompetitionQueries } from "@/modules/competition/core";
import { diaDeEtapa } from "@/modules/competition/etapa";
import { type Scope, toSearchParams } from "@/modules/competition/selectors";
import { useEtapa } from "@/modules/competition/useEtapa";
import { dataAtEtapa } from "@/shared/components/competition/dataAtEtapa";
import { EmptyState } from "@/shared/components/EmptyState";
import { buildDayStrip, longDayLabel } from "@/shared/components/competition/buildDayStrip";
import { DayStrip } from "@/shared/components/competition/DayStrip";
import { MedalChips } from "@/shared/components/competition/MedalChips";
import { SessionItem } from "@/shared/components/competition/SessionItem";

// Sesiones visibles por debajo de `lg` antes de «Ver las N restantes»: una delegación llega a 138.
const COLLAPSED = 6;

/**
 * Calendario y resultados de una ficha (deporte, delegación o escenario). Sin
 * servidor que filtre (copia estática), la URL se lee aquí. Va dentro de `<Suspense>`.
 */
export const ScopedCalendar = ({
  scope,
  data,
  basePath,
  title,
  emptyMessage,
  showSport = false,
  porEtapa = false,
}: {
  scope: Scope;
  data: CompetitionData;
  basePath: string;
  title: string;
  /** Cuando la ficha no tiene ninguna prueba programada. */
  emptyMessage: string;
  /** Antepone el deporte a la prueba: sin deporte fijo, «100 m» es ambiguo. */
  showSport?: boolean;
  /** `data` es el torneo terminado (`competitionSnapshot(scope, "despues")`) y aquí se recorta a la etapa. */
  porEtapa?: boolean;
}) => {
  const t = useT();
  const locale = useLocale();
  const params = useSearchParams();
  // Se abre por jornada: al cambiar de día vuelve a recogerse.
  const [openedDay, setOpenedDay] = useState<number | null>(null);

  const etapa = useEtapa();
  const model = buildScopedModel(
    createCompetitionQueries(porEtapa ? dataAtEtapa(data, etapa) : data),
    scope,
    Object.fromEntries(params),
    porEtapa ? etapa : undefined,
  );
  const { query, rows, medals } = model;
  const href = (day: number) => `${basePath}?${toSearchParams({ ...query, day }, scope)}#calendario`;

  const empty = () => {
    // Conserva el título y cambia solo el cuerpo: «sin programación» no es «sin resultados para el filtro».
    if (model.totalEvents === 0) return <EmptyState message={emptyMessage} className="py-4 sm:py-12" />;
    if (model.filtered && model.dayTotal > 0)
      return (
        <EmptyState
          message={t("calendar.emptyFiltered")}
          action={
            <Link
              href={`${basePath}?dia=${query.day}#calendario`}
              scroll={false}
              className="inline-flex min-h-11 items-center rounded-full border border-border-field px-4 text-sm font-bold text-ink-soft hover:border-brand-primary hover:text-brand-primary"
            >
              {t("competition.clearFilters")}
            </Link>
          }
        />
      );
    return <EmptyState message={t("calendar.empty")} className="py-4 sm:py-12" />;
  };

  const expanded = openedDay === query.day;
  const block = "px-5 py-4 md:px-6";
  return (
    <section id="calendario" aria-labelledby="calendario-title" className="flex scroll-mt-24 flex-col gap-3">
      <h2 id="calendario-title" className="pl-1 text-xl leading-7 font-extrabold text-ink">
        {title}
      </h2>

      {/* Cada bloque con su divisor y su propio aire: días, título del día y filas. */}
      <div className="divide-y divide-border overflow-hidden rounded-[22px] bg-surface shadow-[0_2px_10px_rgba(24,30,71,0.06)]">
        {model.totalEvents > 0 && (
          <div className={cn(block, "border-b-0 py-5")}>
            <DayStrip
              items={buildDayStrip(t, locale, query.day, href, (day) => model.dayCounts[day - 1] ?? 0, (day) => model.finalDays[day - 1] ?? 0, true, porEtapa ? diaDeEtapa(etapa) : undefined)}
              label={t("competition.days")}
              prevLabel={t("competition.prevDays")}
              nextLabel={t("competition.nextDays")}
            />
          </div>
        )}

        <div className={cn(block, "flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center")}>
          <h3 className="text-base font-semibold text-ink">
            {t("sportPage.dayHeading", { day: longDayLabel(locale, query.day).toLocaleLowerCase(locale) })}
          </h3>
          <span className="flex flex-wrap items-center justify-center gap-2">
            {(medals.gold > 0 || medals.silver > 0 || medals.bronze > 0) && <MedalChips count={medals} />}
          </span>
        </div>

        <div className="pt-6">
          {rows.length ? (
            <>
              <div className="divide-y divide-border [&>*:nth-child(even)]:bg-surface-soft">
                {rows.map((session, index) => (
                  <div key={session.id} className={index >= COLLAPSED && !expanded ? "max-lg:hidden" : undefined}>
                    <SessionItem session={session} showSport={showSport} />
                  </div>
                ))}
              </div>
              {!expanded && rows.length > COLLAPSED + 1 && (
                <div className="border-t border-border p-4 lg:hidden">
                  <button
                    type="button"
                    onClick={() => setOpenedDay(query.day)}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border-field px-4 text-sm font-bold text-ink-soft hover:border-brand-primary hover:text-brand-primary"
                  >
                    {t("calendar.showRest", { n: rows.length - COLLAPSED })}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="p-4">{empty()}</div>
          )}
        </div>
      </div>
    </section>
  );
};
