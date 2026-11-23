"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useLocale, useT } from "@/i18n/LocaleProvider";
import { buildSportModel, type SportModel } from "@/modules/competition/calendarModel";
import { type CompetitionData, createCompetitionQueries } from "@/modules/competition/core";
import { STATUSES, toSearchParams } from "@/modules/competition/selectors";
import { EmptyState } from "@/shared/components/EmptyState";
import { buildDayStrip, longDayLabel } from "@/shared/components/competition/buildDayStrip";
import { CompetitionFilters } from "@/shared/components/competition/CompetitionFilters";
import { CompetitionLayout } from "@/shared/components/competition/CompetitionLayout";
import { ExpandableList } from "@/shared/components/competition/ExpandableList";
import { MedalChips } from "@/shared/components/competition/MedalChips";
import { SessionItem } from "@/shared/components/competition/SessionItem";

interface SportBodyProps {
  sportId: string;
  hero: ReactNode;
  /** Pictograma y manuales: piezas del servidor, no dependen de los filtros. */
  header: ReactNode;
}

/** Programación de un deporte con el mismo layout del calendario: días, filtros y filas. */
export const SportBody = ({ sportId, hero, header, model }: SportBodyProps & { model: SportModel }) => {
  const t = useT();
  const locale = useLocale();
  const { query, rows, medals, options } = model;
  const base = `/calendario/${sportId}`;
  const href = (day: number) => `${base}?${toSearchParams({ ...query, day }, sportId)}`;
  const plural = (key: string, count: number) =>
    t(`${key}.${count === 1 ? "one" : "other"}` as Parameters<typeof t>[0], { count });

  const empty = () => {
    if (model.totalEvents === 0) return <EmptyState message={t("sports.noEvents")} />;
    if (model.filtered && model.dayTotal > 0)
      return (
        <EmptyState
          message={t("state.emptyFiltered")}
          action={
            <Link
              href={`${base}?dia=${query.day}`}
              scroll={false}
              className="rounded-full border border-border-field px-4 py-2 text-sm font-bold text-ink-soft hover:border-brand-primary hover:text-brand-primary"
            >
              {t("competition.clearFilters")}
            </Link>
          }
        />
      );
    return <EmptyState message={t("calendar.empty")} />;
  };

  return (
    <CompetitionLayout
      hero={hero}
      header={header}
      days={buildDayStrip(t, locale, query.day, href, (day) => model.dayCounts[day - 1] ?? 0, (day) => model.finalDays[day - 1] ?? false)}
      filters={
        <CompetitionFilters
          fields={[
            {
              param: "prueba", label: t("competition.label.event"), ariaLabel: t("competition.filterEvent"),
              placeholder: t("competition.allEvents"), options: options.events,
            },
            {
              param: "genero", label: t("competition.label.gender"), ariaLabel: t("competition.filterGender"),
              placeholder: t("competition.allGenders"),
              options: (["femenino", "masculino"] as const).map((g) => ({ value: g, label: t(`competition.gender.${g}`) })),
            },
            {
              param: "ronda", label: t("competition.label.round"), ariaLabel: t("competition.filterRound"),
              placeholder: t("competition.allRounds"), options: options.rounds,
            },
            {
              param: "estado", label: t("competition.label.status"), ariaLabel: t("competition.filterStatus"),
              placeholder: t("competition.allStatuses"),
              options: STATUSES.map((s) => ({ value: s, label: t(`competition.status.${s}`) })),
            },
          ]}
        />
      }
    >
      <ExpandableList
        key={toSearchParams(query, sportId).toString()}
        heading={longDayLabel(locale, query.day)}
        summary={rows.length ? plural("competition.activities", rows.length) : undefined}
        expandLabel={t("competition.expandAll")}
        collapseLabel={t("competition.collapseAll")}
        canExpand={rows.some((s) => s.status !== "scheduled")}
      >
        {rows.length ? (
          <>
            {(medals.gold > 0 || medals.silver > 0 || medals.bronze > 0) && (
              <div className="flex flex-wrap gap-1.5">
                <MedalChips count={medals} />
              </div>
            )}
            <div className="divide-y divide-border overflow-hidden rounded-container border border-border bg-surface">
              {rows.map((session) => (
                <SessionItem key={session.id} session={session} />
              ))}
            </div>
          </>
        ) : (
          empty()
        )}
      </ExpandableList>
    </CompetitionLayout>
  );
};

/** Copia estática: lee la URL en el navegador y filtra el recorte de este deporte. Va dentro de `<Suspense>`. */
export const SportFromUrl = ({ data, ...props }: SportBodyProps & { data: CompetitionData }) => {
  const params = useSearchParams();
  const model = buildSportModel(createCompetitionQueries(data), props.sportId, Object.fromEntries(params));
  return <SportBody {...props} model={model} />;
};
