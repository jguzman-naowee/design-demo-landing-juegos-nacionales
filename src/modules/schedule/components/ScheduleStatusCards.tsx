"use client";

import { useLocale, useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { DateTbcInfo } from "@/shared/components/DateTbcInfo";
import { daysBetween, type GamesSchedule, phaseStatuses } from "../gamesSchedule";
import { shortDate } from "../scheduleFormat";

interface ScheduleStatusCardsProps {
  schedule: GamesSchedule;
  today: string;
  /** En columna (una tarjeta por fila) para ir junto a otro bloque. */
  stacked?: boolean;
}

const CARD = "flex flex-col gap-1 rounded-container bg-surface-muted px-5.5 py-5";
const EYEBROW = "text-xs font-bold tracking-label text-neutral-600 uppercase";
const TITLE = "text-xl font-bold text-ink";

/** «1 al 6 nov 2027»: el rango en una línea corta. */
const compactRange = (from: string, to: string, locale: string) => {
  const start = from.slice(0, 7) === to.slice(0, 7) ? String(Number(from.slice(8))) : shortDate(from, locale);
  return `${start} al ${shortDate(to, locale)} ${to.slice(0, 4)}`;
};

/** Cuenta de días en un cuadro; el texto accesible lo da la línea de la tarjeta. */
const DaysTile = ({ n, label, unit }: { n: number; label: string; unit: string }) => (
  <span aria-hidden className="flex size-16 flex-none flex-col items-center justify-center rounded-xl bg-surface text-ink">
    <span className="text-xs leading-none font-bold text-neutral-600 uppercase">{label}</span>
    <span className="mt-1 text-2xl leading-none font-extrabold tabular-nums">{n}</span>
    <span className="mt-1 text-xs leading-none font-bold uppercase">{unit}</span>
  </span>
);

/** «En curso», «Lo que sigue después» y «Los Juegos», calculados contra hoy. */
export const ScheduleStatusCards = ({ schedule, today, stacked }: ScheduleStatusCardsProps) => {
  const t = useT();
  const locale = useLocale();
  const { phases, competitions } = schedule;
  const statuses = phaseStatuses(phases, today);
  const active = phases.find((p, i) => p.family !== "volunteers" && statuses[i] === "active");
  const next = phases.find((_, i) => statuses[i] === "next");
  const name = (p: (typeof phases)[number]) => (p.track ? `${p.title} · ${p.track}` : p.title);

  const left = (iso: string) => {
    const n = daysBetween(today, iso);
    return n === 0 ? t("schedule.left.zero") : n === 1 ? t("schedule.left.one") : t("schedule.left.many", { n });
  };

  const gamesStart = competitions.map((c) => c.start).sort()[0];
  const gamesEnd = competitions.map((c) => c.end).sort().at(-1);
  const gamesSub = () => {
    if (!gamesStart || !gamesEnd) return t("schedule.now.gamesTbcSub");
    if (today > gamesEnd) return t("schedule.now.gamesDone");
    if (today >= gamesStart) return t("schedule.now.gamesLive");
    const n = daysBetween(today, gamesStart);
    return n === 1 ? t("schedule.now.gamesTomorrow") : t("schedule.now.gamesIn", { n });
  };

  // Con dos o más días, el número va en un cuadro; hoy y mañana siguen siendo texto.
  const activeDays = active ? daysBetween(today, active.end) : 0;
  const gamesDays = gamesStart ? daysBetween(today, gamesStart) : 0;
  // Sin fecha de apertura oficial solo hay cierre: la cuenta va hacia el cierre, no hacia un inicio.
  const nextDays = next ? daysBetween(today, next.startTbc ? next.end : next.start) : 0;
  const nextTile =
    next && nextDays >= 2 ? { n: nextDays, label: t(next.startTbc ? "schedule.now.tileLeft" : "schedule.now.tileUntil") } : null;
  const showGamesTile = Boolean(gamesStart && gamesEnd && today < gamesStart && gamesDays >= 2);

  return (
    <section aria-label={t("schedule.now.label")} className={cn("grid grid-cols-1 gap-4", stacked ? "lg:grid-rows-3" : "lg:grid-cols-3")}>
      <div className={cn(CARD, "flex-row items-center justify-between gap-4")}>
        <div className="flex min-w-0 flex-col gap-1">
          <span className={EYEBROW}>{t("schedule.now.active")}</span>
          <strong className={TITLE}>{active ? name(active) : t("schedule.now.noneActive")}</strong>
          <span className="text-sm text-ink-soft">
            {active
              ? activeDays >= 2
                ? <>{t("schedule.now.closesOn", { date: shortDate(active.end, locale) })}<span className="sr-only"> · {left(active.end)}</span></>
                : t("schedule.now.activeSub", { date: shortDate(active.end, locale), left: left(active.end) })
              : t("schedule.now.noneActiveSub")}
          </span>
        </div>
        {active && activeDays >= 2 && <DaysTile n={activeDays} label={t("schedule.now.tileLeft")} unit={t("schedule.now.daysUnit")} />}
      </div>

      <div className={cn(CARD, "flex-row items-center justify-between gap-4")}>
        <div className="flex min-w-0 flex-col gap-1">
          <span className={EYEBROW}>{t("schedule.now.next")}</span>
          <strong className={TITLE}>{next ? name(next) : t("schedule.now.noneNext")}</strong>
          <span className="text-sm text-ink-soft">
            {next
              ? next.startTbc
                ? t("schedule.now.nextSubTbc", { date: shortDate(next.end, locale) })
                : t("schedule.now.nextSub", { start: shortDate(next.start, locale), end: shortDate(next.end, locale) })
              : t("schedule.now.noneNextSub")}
          </span>
          {nextTile && (
            <span className="sr-only">
              {nextTile.label} {nextTile.n} {t("schedule.now.daysUnit")}
            </span>
          )}
        </div>
        {nextTile && <DaysTile n={nextTile.n} label={nextTile.label} unit={t("schedule.now.daysUnit")} />}
      </div>

      <div className={cn(CARD, "flex-row items-center justify-between gap-4")}>
        <div className="flex min-w-0 flex-col gap-1">
          <span className={EYEBROW}>{t("schedule.now.games")}</span>
          <strong className={TITLE}>
            {gamesStart && gamesEnd ? t("schedule.now.gamesName") : t("schedule.now.gamesTbcTitle")}
          </strong>
          <span className="flex items-center text-sm text-ink-soft">
            {gamesStart && gamesEnd ? compactRange(gamesStart, gamesEnd, locale) : gamesSub()}
            {gamesStart && gamesEnd && today < gamesStart && <DateTbcInfo kind="games" className="-my-3 ml-1" />}
          </span>
          {showGamesTile ? <span className="sr-only">{gamesSub()}</span> : gamesStart && gamesEnd && <span className="text-sm text-ink-soft">{gamesSub()}</span>}
        </div>
        {showGamesTile && <DaysTile n={gamesDays} label={t("schedule.now.tileUntil")} unit={t("schedule.now.daysUnit")} />}
      </div>
    </section>
  );
};
