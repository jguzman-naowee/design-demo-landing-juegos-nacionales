"use client";

import { useLocale, useT } from "@/i18n/LocaleProvider";
import { EmptyState } from "@/shared/components/EmptyState";
import { daysBetween, type GamesSchedule } from "../gamesSchedule";
import { monthYearShort } from "../scheduleFormat";

const AGENDA_MAX = 8;

interface ScheduleAgendaProps {
  schedule: GamesSchedule;
  today: string;
}

/** «Próximas fechas» con cuenta regresiva y la bandeja «Por confirmar». */
export const ScheduleAgenda = ({ schedule, today }: ScheduleAgendaProps) => {
  const t = useT();
  const locale = useLocale();
  const gamesStart = schedule.competitions.map((c) => c.start).sort()[0];

  const items = [
    ...schedule.events
      .filter((e) => e.agenda)
      .map((e) => ({ id: e.id, date: e.date, title: e.title, sub: e.meta })),
    ...(gamesStart
      ? [
          {
            id: "games-start",
            date: gamesStart,
            title: t("schedule.ev.gamesStart"),
            sub: "",
          },
        ]
      : []),
  ]
    .filter((a) => a.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, AGENDA_MAX);

  const inDays = (iso: string) => {
    const n = daysBetween(today, iso);
    return n === 0
      ? t("schedule.in.today")
      : n === 1
        ? t("schedule.in.one")
        : t("schedule.in.many", { n });
  };

  return (
    <section
      aria-labelledby="agenda-title"
      className="mt-16 flex min-w-0 flex-col gap-3.5"
    >
      <h2 id="agenda-title" className="text-2xl font-bold text-ink">
        {t("schedule.agenda.title")}
      </h2>
      {items.length ? (
        <ol className="overflow-hidden rounded-container border border-border-soft">
          {items.map((a, i) => (
            <li
              key={a.id}
              className={
                i
                  ? "flex items-center gap-3 border-t border-border-soft px-4 py-3.5 sm:gap-4 sm:px-4.5"
                  : "flex items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-4.5"
              }
            >
              <time
                dateTime={a.date}
                className="flex w-14 flex-none flex-col rounded-lg sm:w-16 bg-brand-primary-50 py-1.5 text-center text-brand-primary-dark"
              >
                <span className="text-2xl leading-tight font-extrabold">
                  {Number(a.date.slice(8))}
                </span>
                <span className="text-xs font-bold uppercase">
                  {monthYearShort(a.date, locale)}
                </span>
              </time>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-bold text-ink">{a.title}</span>
                {a.sub && (
                  <span className="text-sm text-neutral-600">{a.sub}</span>
                )}
                {/* Debajo de sm la píldora baja al título: en la fila le quitaba el ancho al texto. */}
                <span className="mt-1 w-fit rounded-full bg-surface-muted px-2.5 py-1 text-xs font-bold text-ink-soft sm:hidden">
                  {inDays(a.date)}
                </span>
              </div>
              <span className="hidden flex-none rounded-full bg-surface-muted px-2.5 py-1 text-xs font-bold text-ink-soft sm:inline">
                {inDays(a.date)}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState
          message={t("schedule.agenda.empty")}
          className="rounded-container border border-border-soft"
        />
      )}
    </section>
  );
};
