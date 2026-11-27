"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useLocale, useT } from "@/i18n/LocaleProvider";
import { buildCalendarModel, type CalendarModel } from "@/modules/competition/calendarModel";
import { type CompetitionData, createCompetitionQueries } from "@/modules/competition/core";
import { STATUSES, toSearchParams } from "@/modules/competition/selectors";
import { EmptyState } from "@/shared/components/EmptyState";
import { buildDayStrip, longDayLabel } from "@/shared/components/competition/buildDayStrip";
import { CompetitionFilters } from "@/shared/components/competition/CompetitionFilters";
import { CompetitionLayout } from "@/shared/components/competition/CompetitionLayout";
import { ExpandableList } from "@/shared/components/competition/ExpandableList";
import { MedalChips } from "@/shared/components/competition/MedalChips";
import { SessionItem } from "@/shared/components/competition/SessionItem";
import { SessionStatusPill } from "@/shared/components/competition/SessionStatusPill";
import { SportGroup } from "@/shared/components/competition/SportGroup";

const BASE = "/calendario-resultados";

/**
 * Calendario y resultados en una sola vista, con la organización de Ciclo
 * Olímpico. Pinta un modelo ya filtrado: lo arma el servidor o `CalendarFromUrl`.
 */
export const CalendarBody = ({ hero, model }: { hero: ReactNode; model: CalendarModel }) => {
  const t = useT();
  const locale = useLocale();
  const { query, groups, options } = model;
  const href = (day: number) => `${BASE}?${toSearchParams({ ...query, day })}`;
  const plural = (base: string, count: number) =>
    t(`${base}.${count === 1 ? "one" : "other"}` as Parameters<typeof t>[0], { count });

  return (
    <CompetitionLayout
      hero={hero}
      days={buildDayStrip(t, locale, query.day, href, (day) => model.dayCounts[day - 1] ?? 0, (day) => model.finalDays[day - 1] ?? 0, !!query.sportId)}
      filters={
        <CompetitionFilters
          fields={[
            {
              param: "deporte", label: t("competition.label.sport"), ariaLabel: t("competition.filterSport"),
              placeholder: t("competition.allSports"), resets: ["prueba", "ronda"], options: options.sports,
            },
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
              param: "delegacion", label: t("competition.label.delegation"), ariaLabel: t("competition.filterDelegation"),
              placeholder: t("competition.allDelegations"), options: options.delegations,
            },
            {
              param: "sede", label: t("competition.label.venue"), ariaLabel: t("competition.filterVenue"),
              placeholder: t("competition.allVenues"), options: options.sedes,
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
        // La clave reinicia los <details> al cambiar de día o de filtros.
        key={toSearchParams(query).toString()}
        heading={longDayLabel(locale, query.day)}
        summary={
          groups.length
            ? `${plural("competition.events", model.sessionCount)} · ${plural("competition.sportsCount", groups.length)}`
            : undefined
        }
        expandLabel={t("competition.expandAll")}
        collapseLabel={t("competition.collapseAll")}
        canExpand={groups.length > 0}
      >
        {groups.length ? (
          groups.map((group) => (
            <SportGroup
              key={group.sportId}
              sportId={group.sportId}
              sport={group.name}
              count={`${plural("competition.activities", group.rows.length)} · ${plural("competition.finished", group.done)}`}
              badges={
                <>
                  {group.live && <SessionStatusPill status="live" />}
                  <MedalChips count={group.medals} />
                </>
              }
            >
              {group.rows.map((session) => (
                <SessionItem key={session.id} session={session} />
              ))}
            </SportGroup>
          ))
        ) : model.filtered && model.dayTotal > 0 ? (
          <EmptyState
            message={t("calendar.emptyFiltered")}
            action={
              <Link
                href={`${BASE}?dia=${query.day}`}
                scroll={false}
                className="rounded-full border border-border-field px-4 py-2 text-sm font-bold text-ink-soft hover:border-brand-primary hover:text-brand-primary"
              >
                {t("competition.clearFilters")}
              </Link>
            }
          />
        ) : (
          <EmptyState message={t("calendar.empty")} />
        )}
      </ExpandableList>
    </CompetitionLayout>
  );
};

/**
 * Copia estática: sin servidor, la URL se lee aquí y el modelo se arma con el
 * recorte de datos y los mismos selectores. Va dentro de `<Suspense>`.
 */
export const CalendarFromUrl = ({ hero, data }: { hero: ReactNode; data: CompetitionData }) => {
  const params = useSearchParams();
  const model = buildCalendarModel(createCompetitionQueries(data), Object.fromEntries(params));
  return <CalendarBody hero={hero} model={model} />;
};
