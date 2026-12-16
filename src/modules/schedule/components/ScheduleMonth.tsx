"use client";

import { MOSTRAR } from "@/config/pendientes";
import { ChevronLeft, ChevronRight, LoaderCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useRef, useState } from "react";
import type { TranslationKey } from "@/i18n/dictionary";
import { useLocale, useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/shared/components/EmptyState";
import {
  addMonths,
  daysInMonth,
  type GamesSchedule,
  monthOf,
  type ScheduleEventKind,
  weekdayMon0,
} from "../gamesSchedule";
import { PHASE_COLOR, type PhaseBand, phaseBands } from "../phaseColors";
import { dayMonth, longDate, monthTitle, rangeParts } from "../scheduleFormat";
import { LoadingVeil, veilMs } from "@/shared/components/LoadingVeil";
import { ScrollRegion } from "@/shared/components/competition/ScrollRegion";
import { LegendDisclosure } from "./LegendDisclosure";

const MAX_CHIPS = 3;

const CHIP: Record<ScheduleEventKind, string> = {
  deadline: "bg-brand-primary text-white",
  notice: "border border-brand-accent-dark bg-warning-50 text-medal-gold-ink",
  ceremony: "border border-brand-accent-dark bg-warning-50 text-medal-gold-ink",
  session: "border border-neutral-300 bg-surface-muted text-ink",
  final: "border-l-4 border-l-brand-accent bg-brand-primary-dark text-white",
  congresillo:
    "border border-dashed border-neutral-600 bg-surface text-ink-soft",
};

// Punto de la celda en móvil, donde el rótulo del evento no cabe.
const DOT: Record<ScheduleEventKind, string> = {
  deadline: "bg-brand-primary",
  notice: "bg-brand-accent",
  ceremony: "bg-brand-accent",
  session: "bg-neutral-400",
  final: "bg-brand-primary-dark",
  congresillo: "bg-neutral-600",
};

const LEGEND: { key: TranslationKey; swatch: string }[] = [
  { key: "schedule.cal.legend.close", swatch: CHIP.deadline },
  { key: "schedule.cal.legend.session", swatch: CHIP.session },
  { key: "schedule.cal.legend.final", swatch: CHIP.final },
  { key: "schedule.cal.legend.notice", swatch: CHIP.notice },
  { key: "schedule.cal.legend.congresillo", swatch: CHIP.congresillo },
];

const WEEKDAYS: TranslationKey[] = [
  "schedule.wd.mon",
  "schedule.wd.tue",
  "schedule.wd.wed",
  "schedule.wd.thu",
  "schedule.wd.fri",
  "schedule.wd.sat",
  "schedule.wd.sun",
];

const NAV_BUTTON =
  "inline-flex size-11 items-center justify-center rounded-control border border-neutral-300 bg-surface text-ink disabled:cursor-not-allowed disabled:text-neutral-300";

interface ScheduleMonthProps {
  schedule: GamesSchedule;
  today: string;
  /** Selector Línea de tiempo/Mes, en línea con los controles. */
  switcher?: ReactNode;
}

/** Vista mensual lun–dom: chips por día, detalle del día elegido y fases en curso. */
export const ScheduleMonth = ({
  schedule,
  today,
  switcher,
}: ScheduleMonthProps) => {
  const t = useT();
  const locale = useLocale();
  const { phases, events } = schedule;

  // `null` = el mes de hoy: así sigue a «hoy» si el día cambia con la pestaña abierta.
  const [monthPick, setMonth] = useState<string | null>(null);
  const [dayPick, setDay] = useState<string | null>(null);
  // Día tocado que aún "carga": da la señal de que el detalle está cambiando.
  const [loadingDay, setLoadingDay] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pickDay = (iso: string) => {
    clearTimeout(timer.current);
    setLoadingDay(iso);
    timer.current = setTimeout(() => {
      setDay(iso);
      setLoadingDay(null);
    }, 400);
  };

  // Un mes antes y un mes después del rango completo del evento.
  const todayMonth = monthOf(today);
  const dates = [
    ...events.map((e) => e.date),
    ...phases.flatMap((p) => [p.start, p.end]),
  ].sort();
  const first = addMonths(monthOf(dates[0] ?? today), -1);
  const last = addMonths(monthOf(dates.at(-1) ?? today), 1);
  const pick = monthPick ?? todayMonth;
  const month = pick < first ? first : pick > last ? last : pick;

  const mStart = `${month}-01`;
  const nDays = daysInMonth(month);
  const mEnd = `${month}-${String(nDays).padStart(2, "0")}`;
  const lead = weekdayMon0(mStart);
  const total = Math.ceil((lead + nDays) / 7) * 7;

  const monthEvents = events.filter((e) => e.date >= mStart && e.date <= mEnd);
  const eventsOn = (iso: string) =>
    monthEvents
      .filter((e) => e.date === iso)
      .sort((a, b) => Number(b.kind === "final") - Number(a.kind === "final"));

  const bands = phaseBands(schedule, {
    national: t("schedule.tl.national"),
    para: t("schedule.tl.para"),
  });
  const inMonth = (m: { start: string; end: string }) =>
    m.start <= mEnd && m.end >= mStart;
  const monthBands = bands.filter((b) => b.members.some(inMonth));
  const running = phases.filter(inMonth);
  const runningGames = monthBands.filter((b) => b.competition);
  const openOn = (iso: string) =>
    bands
      .map((band) => ({
        band,
        open: band.members.filter((m) => iso >= m.start && iso <= m.end),
      }))
      .filter((o) => o.open.length > 0);
  // «Lista larga · N y P» mientras las dos ramas sigan abiertas; solo «· P» cuando cierra la otra.
  const bandLabel = (band: PhaseBand, open: PhaseBand["members"]) => {
    const tracks = open.flatMap((m) => m.trackShort ?? []);
    return tracks.length
      ? `${band.name} · ${tracks.join(` ${t("schedule.and")} `)}`
      : band.name;
  };
  const selected =
    dayPick && dayPick >= mStart && dayPick <= mEnd ? dayPick : null;
  const focus = selected ?? monthEvents[0]?.date ?? null;
  const dayEvents = focus
    ? events
        .filter((e) => e.date === focus)
        .sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""))
    : [];
  const monthEmpty =
    running.length === 0 &&
    runningGames.length === 0 &&
    monthEvents.length === 0;

  // Al cambiar de mes cambia todo el calendario: velo completo.
  const [monthVeil, setMonthVeil] = useState(false);
  const veilTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const flashMonth = () => {
    clearTimeout(veilTimer.current);
    setMonthVeil(true);
    veilTimer.current = setTimeout(() => setMonthVeil(false), veilMs.full);
  };

  const goToday = () => {
    flashMonth();
    clearTimeout(timer.current);
    setLoadingDay(null);
    setMonth(null);
    setDay(null);
  };
  const go = (n: number) => {
    flashMonth();
    clearTimeout(timer.current);
    setLoadingDay(null);
    setMonth(addMonths(month, n));
    setDay(null);
  };
  const countLabel = (n: number) =>
    n === 0
      ? t("schedule.cal.count.none")
      : n === 1
        ? t("schedule.cal.count.one")
        : t("schedule.cal.count.many", { n });

  const runningSub = (p: (typeof phases)[number]) => {
    const end = longDate(p.end, locale);
    if (p.end < today) return t("schedule.cal.running.closed", { end });
    if (p.start > today) {
      const start = longDate(p.start, locale);
      return p.startTbc
        ? t("schedule.cal.running.opensTbc", { start, end })
        : t("schedule.cal.running.opens", { start, end });
    }
    return t("schedule.cal.running.closes", { end });
  };

  return (
    <section aria-labelledby="month-title" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {switcher}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={month <= first}
            aria-label={t("schedule.cal.prev")}
            className={NAV_BUTTON}
          >
            <ChevronLeft aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            onClick={goToday}
            className="min-h-11 rounded-control border border-neutral-300 bg-surface px-4 text-sm font-bold text-ink hover:bg-surface-muted"
          >
            {t("schedule.cal.today")}
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={month >= last}
            aria-label={t("schedule.cal.next")}
            className={NAV_BUTTON}
          >
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </div>
      </div>

      <h2
        id="month-title"
        aria-live="polite"
        className="-mb-2 text-2xl font-bold text-ink"
      >
        {monthTitle(month, locale)}
      </h2>

      {monthEmpty && (
        <EmptyState
          message={t("schedule.cal.empty")}
          className="rounded-container border border-dashed border-neutral-400 bg-surface-muted py-6"
          action={
            <button
              type="button"
              onClick={goToday}
              className="min-h-11 rounded-control bg-brand-primary px-4 text-sm font-bold text-white"
            >
              {t("schedule.cal.backToday")}
            </button>
          }
        />
      )}

      <div className="relative">
        <div className="flex flex-wrap items-start gap-6">
          <aside className="flex min-w-0 flex-[1_1_18.75rem] flex-col gap-5">
            <section
              aria-labelledby="day-title"
              aria-busy={loadingDay !== null}
              className={cn(
                "flex flex-col gap-2.5 rounded-container border border-border-soft p-4 transition-shadow duration-300",
                loadingDay &&
                  "animate-pulse shadow-[0_8px_24px_-6px_rgba(22,24,29,0.28)] motion-reduce:animate-none",
              )}
            >
              <h3 id="day-title" className="text-lg font-bold text-ink">
                {(loadingDay ?? focus)
                  ? dayMonth((loadingDay ?? focus)!, locale)
                  : t("schedule.cal.pickDay")}
              </h3>
              {loadingDay ? (
                <div
                  role="status"
                  className="flex min-h-12 items-center gap-2.5 text-sm text-ink-soft"
                >
                  <LoaderCircle
                    aria-hidden
                    className="size-5 animate-spin text-brand-primary motion-reduce:animate-none"
                  />
                  {t("schedule.cal.loading")}
                </div>
              ) : dayEvents.length ? (
                <div
                  role="region"
                  aria-label={t("schedule.cal.dayRegion")}
                  tabIndex={0}
                  className="max-h-96 overflow-y-auto"
                >
                  <ul className="flex flex-col gap-2">
                    {dayEvents.map((e) => (
                      <li key={e.id} className="flex items-start gap-2.5">
                        {/* Sin horas (DC-319): a la izquierda va la bandera de la sede (DC-322). */}
                        {e.sede && (
                          <span className="relative mt-0.5 flex h-5 w-7.5 flex-none items-center justify-center overflow-hidden rounded-[3px] bg-surface-muted text-[10px] font-bold text-ink-soft ring-1 ring-border-soft">
                            {MOSTRAR.venueInitials && e.sede.initials}
                            {e.sede.hasFlag !== false && (
                              <Image src={`/images/sedes/${e.sede.slug}.png`} alt="" width={60} height={40} className="absolute inset-0 size-full object-cover" />
                            )}
                          </span>
                        )}
                        <span className="flex min-w-0 flex-col gap-0.5">
                          {e.sportHref ? (
                            <Link href={e.sportHref} className="text-sm font-bold text-ink hover:text-brand-primary hover:underline">
                              {e.title}
                            </Link>
                          ) : (
                            <span className="text-sm font-bold text-ink">{e.title}</span>
                          )}
                          {e.sede ? (
                            <span className="text-xs text-neutral-600">
                              <Link href={`/sedes/${e.sede.slug}`} className="hover:text-brand-primary hover:underline">{e.sede.name}</Link>
                              {(e.rounds ?? []).map((r) => (
                                <span key={r.label}>
                                  {" · "}
                                  <Link href={r.href} className="hover:text-brand-primary hover:underline">{r.label}</Link>
                                </span>
                              ))}
                              {e.medals && ` · ${t("schedule.ev.medals")}`}
                            </span>
                          ) : (
                            <span className="text-xs text-neutral-600">{e.meta}</span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-sm text-neutral-600">
                  {t("schedule.cal.dayEmpty")}
                </p>
              )}
            </section>

            <section
              aria-labelledby="running-title"
              className="flex flex-col gap-2.5"
            >
              <h3 id="running-title" className="text-lg font-bold text-ink">
                {t("schedule.cal.running.title")}
              </h3>
              {running.length || runningGames.length ? (
                <ul className="flex flex-col gap-2">
                  {running.map((p) => (
                    <RunningItem
                      key={p.id}
                      family={p.family}
                      title={p.track ? `${p.title} · ${p.track}` : p.title}
                      sub={runningSub(p)}
                      active={p.start <= today && p.end >= today}
                      activeLabel={t("schedule.cal.activeToday")}
                    />
                  ))}
                  {runningGames.map((b) => {
                    const { start, end } = b.members[0];
                    return (
                      <RunningItem
                        key={b.id}
                        family={b.family}
                        title={`${b.name} · ${t("schedule.range", rangeParts(start, end, locale))}`}
                        sub={
                          schedule.example
                            ? t("schedule.cal.exampleDates")
                            : t("schedule.cal.compPeriod")
                        }
                        active={start <= today && end >= today}
                        activeLabel={t("schedule.cal.activeToday")}
                      />
                    );
                  })}
                </ul>
              ) : (
                <p className="rounded-control border border-dashed border-neutral-400 px-3.5 py-3 text-sm text-neutral-600">
                  {t("schedule.cal.running.empty")}
                </p>
              )}
            </section>
          </aside>

          <ScrollRegion
            label={t("schedule.cal.region")}
            className="min-w-0 flex-[999_1_40rem] rounded-container border border-border-soft"
            scrollerClassName="md:no-scrollbar"
          >
            {/* En móvil la grilla cabe en el ancho (celdas con puntos); el ancho mínimo vuelve desde `md`. */}
            <div className="md:min-w-160">
              <div
                aria-hidden
                className="grid grid-cols-7 border-b border-border-soft bg-surface-muted"
              >
                {WEEKDAYS.map((w) => (
                  <div
                    key={w}
                    className="px-1 py-2.5 text-center text-xs font-bold tracking-label text-neutral-600 uppercase md:px-3 md:text-left"
                  >
                    {t(w)}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {Array.from({ length: total }, (_, i) => {
                  const n = i - lead + 1;
                  if (n < 1 || n > nDays) {
                    return (
                      <div
                        key={`out-${i}`}
                        className={cn(
                          "min-h-14 border-t border-border-soft bg-surface-alt md:min-h-28",
                          i % 7 !== 0 && "border-l",
                        )}
                      />
                    );
                  }
                  const iso = `${month}-${String(n).padStart(2, "0")}`;
                  const list = eventsOn(iso);
                  const open = openOn(iso);
                  const games = open.find((o) => o.band.competition)?.band;
                  const isSel = selected === iso;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => pickDay(iso)}
                      aria-pressed={isSel}
                      aria-label={`${dayMonth(iso, locale)}, ${countLabel(list.length)}`}
                      className={cn(
                        "relative flex min-h-14 min-w-0 flex-col items-stretch border-t border-border-soft p-1 text-left md:min-h-28 md:p-2",
                        i % 7 !== 0 && "border-l",
                        games
                          ? PHASE_COLOR[games.family].soft
                          : "bg-surface hover:bg-surface-muted",
                        isSel && "shadow-[inset_0_0_0_2px_var(--color-ink)]",
                      )}
                    >
                      {open.map(({ band, open: members }) => {
                        // Rótulo el día que abre, cada lunes y el día 1; el resto, solo la franja.
                        const labelled =
                          n === 1 ||
                          i % 7 === 0 ||
                          members.some((m) => m.start === iso);
                        return (
                          <span
                            key={band.id}
                            aria-hidden
                            className="mb-1 flex flex-col"
                          >
                            <span
                              className={cn(
                                "h-1 rounded-full",
                                PHASE_COLOR[band.family].solid,
                              )}
                            />
                            {labelled && (
                              <span
                                className={cn(
                                  "max-md:hidden truncate text-xs leading-tight font-bold",
                                  PHASE_COLOR[band.family].text,
                                )}
                              >
                                {bandLabel(band, members)}
                              </span>
                            )}
                          </span>
                        );
                      })}
                      {loadingDay === iso && (
                        <LoaderCircle
                          aria-hidden
                          className="absolute right-2 bottom-2 size-4 animate-spin text-ink-soft motion-reduce:animate-none"
                        />
                      )}
                      <span
                        className={cn(
                          "inline-flex h-7 min-w-7 items-center justify-center self-start rounded-full text-sm font-bold",
                          iso === today ? "bg-ink text-white" : "text-ink-soft",
                        )}
                      >
                        {n}
                      </span>
                      {list.length > 0 && (
                        <span aria-hidden className="mt-1 flex gap-0.5 md:hidden">
                          {list.slice(0, 3).map((e) => (
                            <span key={e.id} className={cn("size-1.5 rounded-full", DOT[e.kind])} />
                          ))}
                        </span>
                      )}
                      {list.slice(0, MAX_CHIPS).map((e) => (
                        <span
                          key={e.id}
                          aria-hidden
                          className={cn(
                            "mt-1 block max-md:hidden max-w-full truncate rounded-md px-1.5 py-0.5 text-xs font-bold",
                            CHIP[e.kind],
                          )}
                        >
                          {e.short}
                        </span>
                      ))}
                      {list.length > MAX_CHIPS && (
                        <span
                          aria-hidden
                          className="mt-1 block max-md:hidden text-xs font-bold text-brand-primary-dark"
                        >
                          {t("schedule.cal.more", {
                            n: list.length - MAX_CHIPS,
                          })}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </ScrollRegion>
        </div>
        <LoadingVeil on={monthVeil} />
      </div>

      <LegendDisclosure label={t("schedule.legend.title")}>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-ink-soft">
          {LEGEND.map((l) => (
            <li key={l.key} className="inline-flex items-center gap-2">
              <span
                aria-hidden
                className={cn("h-3 w-4.5 rounded-[3px]", l.swatch)}
              />
              {t(l.key)}
            </li>
          ))}
          {monthBands.map((b) => (
            <li key={b.id} className="inline-flex items-center gap-2">
              <span
                aria-hidden
                className={cn(
                  "h-1 w-4.5 rounded-full",
                  PHASE_COLOR[b.family].solid,
                )}
              />
              {b.name}
            </li>
          ))}
          {runningGames.map((b) => (
            <li key={`${b.id}-days`} className="inline-flex items-center gap-2">
              <span
                aria-hidden
                className={cn(
                  "h-3 w-4.5 rounded-[3px] border",
                  PHASE_COLOR[b.family].soft,
                  PHASE_COLOR[b.family].border,
                )}
              />
              {t("schedule.cal.legend.compDays", { name: b.name })}
            </li>
          ))}
        </ul>
      </LegendDisclosure>
    </section>
  );
};

interface RunningItemProps {
  family: PhaseBand["family"];
  title: string;
  sub: string;
  active: boolean;
  activeLabel: string;
}

/** Fase del mes en su color; la activa hoy lleva además la marca. */
const RunningItem = ({
  family,
  title,
  sub,
  active,
  activeLabel,
}: RunningItemProps) => (
  <li
    className={cn(
      "flex flex-col gap-0.5 rounded-control border-l-4 px-3.5 py-3 text-ink",
      PHASE_COLOR[family].soft,
      PHASE_COLOR[family].border,
    )}
  >
    {active && (
      <span
        className={cn(
          "mb-1 self-start rounded-full px-2 py-0.5 text-xs font-bold tracking-label text-white uppercase",
          PHASE_COLOR[family].solid,
        )}
      >
        {activeLabel}
      </span>
    )}
    <strong className="text-sm">{title}</strong>
    <span className="text-sm text-ink-soft">{sub}</span>
  </li>
);
