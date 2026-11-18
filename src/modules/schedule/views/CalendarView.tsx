import Link from "next/link";
import { getLocale, getT } from "@/i18n/server";
import { CURRENT_DAY } from "@/modules/competition/fixtures";
import { groupBySport } from "@/modules/competition/grouping";
import { listDelegations, listSports } from "@/modules/competition/queries";
import {
  countDay, eventOptions, filterSessions, hasFilters, medalsOfSessions, parseQuery, type RawParams,
  roundOptions, STATUSES, toSearchParams,
} from "@/modules/competition/selectors";
import { EmptyState } from "@/shared/components/EmptyState";
import { buildDayStrip, longDayLabel } from "@/shared/components/competition/buildDayStrip";
import { CompetitionFilters } from "@/shared/components/competition/CompetitionFilters";
import { CompetitionLayout } from "@/shared/components/competition/CompetitionLayout";
import { ExpandableList } from "@/shared/components/competition/ExpandableList";
import { MedalChips } from "@/shared/components/competition/MedalChips";
import { SessionItem } from "@/shared/components/competition/SessionItem";
import { SessionStatusPill } from "@/shared/components/competition/SessionStatusPill";
import { SportGroup } from "@/shared/components/competition/SportGroup";

/**
 * Calendario y resultados en una sola vista, con la organización de Ciclo
 * Olímpico. El estado de cada fila decide si es programación o resultado.
 */
export const CalendarView = async ({ params }: { params: RawParams }) => {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const query = parseQuery(params, undefined, CURRENT_DAY);
  const filtered = hasFilters(query);
  const href = (day: number) => `/calendario-resultados?${toSearchParams({ ...query, day })}`;

  const sessions = filterSessions(query);
  const live = (rows: { session: { status: string } }[]) => rows.some((r) => r.session.status === "live");
  const groups = groupBySport(sessions.map((session) => ({ session }))).sort(
    (a, b) => Number(live(b.rows)) - Number(live(a.rows)),
  );
  const plural = (base: string, count: number) =>
    t(`${base}.${count === 1 ? "one" : "other"}` as Parameters<typeof t>[0], { count });

  return (
    <CompetitionLayout
      header={
        <>
          <p className="text-xs font-extrabold tracking-eyebrow text-brand-primary uppercase">{t("calendar.eyebrow")}</p>
          <h1 className="mt-3 text-display-xs text-neutral-900">{t("calendar.title")}</h1>
        </>
      }
      days={buildDayStrip(t, locale, query.day, href, (day) => filterSessions(query, day).length)}
      filters={
        <CompetitionFilters
          fields={[
            {
              param: "deporte", label: t("competition.label.sport"), ariaLabel: t("competition.filterSport"),
              placeholder: t("competition.allSports"), resets: ["prueba", "ronda"],
              options: listSports().map((s) => ({ value: s.id, label: s.name })),
            },
            {
              param: "prueba", label: t("competition.label.event"), ariaLabel: t("competition.filterEvent"),
              placeholder: t("competition.allEvents"), options: eventOptions(query.sportId),
            },
            {
              param: "genero", label: t("competition.label.gender"), ariaLabel: t("competition.filterGender"),
              placeholder: t("competition.allGenders"),
              options: (["femenino", "masculino"] as const).map((g) => ({ value: g, label: t(`competition.gender.${g}`) })),
            },
            {
              param: "ronda", label: t("competition.label.round"), ariaLabel: t("competition.filterRound"),
              placeholder: t("competition.allRounds"), options: roundOptions(query.sportId),
            },
            {
              param: "delegacion", label: t("competition.label.delegation"), ariaLabel: t("competition.filterDelegation"),
              placeholder: t("competition.allDelegations"),
              options: listDelegations().map((d) => ({ value: d.id, label: d.name })),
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
            ? `${plural("competition.events", sessions.length)} · ${plural("competition.sportsCount", groups.length)}`
            : undefined
        }
        expandLabel={t("competition.expandAll")}
        collapseLabel={t("competition.collapseAll")}
        canExpand={groups.length > 0}
      >
        {groups.length ? (
          groups.map((group) => {
            const rows = group.rows.map((r) => r.session);
            const done = rows.filter((s) => s.status === "finished").length;
            return (
              <SportGroup
                key={group.sportId}
                sportId={group.sportId}
                sport={group.name}
                count={`${plural("competition.activities", rows.length)} · ${plural("competition.finished", done)}`}
                badges={
                  <>
                    {live(group.rows) && <SessionStatusPill status="live" />}
                    <MedalChips count={medalsOfSessions(rows, query.delegationId)} />
                  </>
                }
              >
                {rows.map((session) => (
                  <SessionItem key={session.id} session={session} />
                ))}
              </SportGroup>
            );
          })
        ) : filtered && countDay(query.day) > 0 ? (
          <EmptyState
            message={t("state.emptyFiltered")}
            action={
              <Link
                href={`/calendario-resultados?dia=${query.day}`}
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
