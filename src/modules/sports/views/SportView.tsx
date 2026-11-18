import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { getLocale, getT } from "@/i18n/server";
import { CURRENT_DAY } from "@/modules/competition/fixtures";
import { listEvents, listSessions } from "@/modules/competition/queries";
import {
  countDay, eventOptions, filterSessions, hasFilters, medalsOfSessions, parseQuery, type RawParams,
  roundOptions, STATUSES, toSearchParams,
} from "@/modules/competition/selectors";
import type { Sport } from "@/modules/competition/types";
import { EmptyState } from "@/shared/components/EmptyState";
import { buildDayStrip, longDayLabel } from "@/shared/components/competition/buildDayStrip";
import { CompetitionFilters } from "@/shared/components/competition/CompetitionFilters";
import { CompetitionLayout } from "@/shared/components/competition/CompetitionLayout";
import { ExpandableList } from "@/shared/components/competition/ExpandableList";
import { MedalChips } from "@/shared/components/competition/MedalChips";
import { SessionItem } from "@/shared/components/competition/SessionItem";

/** Programación de un deporte con el mismo layout del calendario: días, filtros y filas. */
export const SportView = async ({ sport, params }: { sport: Sport; params: RawParams }) => {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const query = parseQuery(params, sport.id, CURRENT_DAY);
  const base = `/calendario/${sport.id}`;
  const href = (day: number) => `${base}?${toSearchParams({ ...query, day }, sport.id)}`;
  const total = listEvents({ sportId: sport.id }).length;
  const sessions = filterSessions(query);
  const all = listSessions({ sportId: sport.id });
  const done = all.filter((s) => s.status === "finished").length;
  const plural = (key: string, count: number) =>
    t(`${key}.${count === 1 ? "one" : "other"}` as Parameters<typeof t>[0], { count });
  const medals = medalsOfSessions(sessions);

  const empty = () => {
    if (total === 0) return <EmptyState message={t("sports.noEvents")} />;
    if (hasFilters(query, sport.id) && countDay(query.day, sport.id) > 0)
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
      header={
        <>
          <Link href="/calendario" className="inline-flex items-center gap-1 text-sm font-bold text-brand-primary hover:underline">
            <ChevronLeft aria-hidden className="size-4" />
            {t("sports.all")}
          </Link>
          <div className="mt-4 flex items-center gap-5">
            <span className="flex size-20 shrink-0 items-center justify-center sm:size-24">
              <SportPictogram sportId={sport.id} name={sport.name} size={96} className="size-18 text-ink-soft sm:size-22" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-extrabold tracking-eyebrow text-brand-primary uppercase">
                {t(sport.kind === "team" ? "sports.team" : "sports.individual")}
                {sport.paralympic && ` · ${t("sports.paralympic")}`}
              </p>
              <h1 className="mt-1 text-display-xs text-neutral-900">{sport.name}</h1>
              {total > 0 && (
                <p className="mt-1 text-sm text-neutral-600">
                  {plural("competition.events", total)} · {t("sports.progress", { done, total: all.length })}
                </p>
              )}
            </div>
          </div>
        </>
      }
      days={buildDayStrip(t, locale, query.day, href, (day) => filterSessions(query, day).length)}
      filters={
        <CompetitionFilters
          fields={[
            {
              param: "prueba", label: t("competition.label.event"), ariaLabel: t("competition.filterEvent"),
              placeholder: t("competition.allEvents"), options: eventOptions(sport.id),
            },
            {
              param: "genero", label: t("competition.label.gender"), ariaLabel: t("competition.filterGender"),
              placeholder: t("competition.allGenders"),
              options: (["femenino", "masculino"] as const).map((g) => ({ value: g, label: t(`competition.gender.${g}`) })),
            },
            {
              param: "ronda", label: t("competition.label.round"), ariaLabel: t("competition.filterRound"),
              placeholder: t("competition.allRounds"), options: roundOptions(sport.id),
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
        key={toSearchParams(query, sport.id).toString()}
        heading={longDayLabel(locale, query.day)}
        summary={sessions.length ? plural("competition.activities", sessions.length) : undefined}
        expandLabel={t("competition.expandAll")}
        collapseLabel={t("competition.collapseAll")}
        canExpand={sessions.some((s) => s.status !== "scheduled")}
      >
        {sessions.length ? (
          <>
            {(medals.gold > 0 || medals.silver > 0 || medals.bronze > 0) && (
              <div className="flex flex-wrap gap-1.5">
                <MedalChips count={medals} />
              </div>
            )}
            <div className="divide-y divide-border overflow-hidden rounded-container border border-border bg-surface">
              {sessions.map((session) => (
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
