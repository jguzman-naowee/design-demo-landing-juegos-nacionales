"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import type { ResolvedResult } from "@/modules/competition/calendarModel";
import type { EventDetail } from "@/modules/competition/explorerModel";
import { EmptyState } from "@/shared/components/EmptyState";
import type { DayStripItem } from "@/shared/components/competition/DayStrip";
import { Flag } from "@/shared/components/competition/Flag";
import { Medal } from "@/shared/components/competition/Medal";
import { ResultDetail } from "@/shared/components/competition/ResultDetail";
import { SessionStatusPill } from "@/shared/components/competition/SessionStatusPill";

/** Partido en una línea: la tarjeta lista varios por ronda, no un marcador grande. */
const MatchRow = ({
  result,
}: {
  result: Extract<ResolvedResult, { kind: "match" }>;
}) => {
  const homeWins = result.home.score > result.away.score;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-4 py-3">
      <span
        className={cn(
          "flex items-center justify-end gap-2 text-right text-sm",
          homeWins ? "font-extrabold text-ink" : "text-ink-soft",
        )}
      >
        <span className="min-w-0 truncate">{result.home.name}</span>
        <Flag url={result.home.flagUrl} width={24} />
      </span>
      <span className="rounded-lg bg-surface-muted px-3 py-1 text-base font-black text-ink tabular-nums">
        {result.home.score} – {result.away.score}
      </span>
      <span
        className={cn(
          "flex items-center gap-2 text-sm",
          !homeWins ? "font-extrabold text-ink" : "text-ink-soft",
        )}
      >
        <Flag url={result.away.flagUrl} width={24} />
        <span className="min-w-0 truncate">{result.away.name}</span>
      </span>
    </div>
  );
};

interface Props {
  detail: EventDetail;
  days: DayStripItem[];
}

/** Resultados de la prueba abierta, ronda por ronda, sin salir del calendario. */
export const ExplorerDetail = ({ detail, days }: Props) => {
  const t = useT();
  const dayOf = (day: number) => days.find((d) => d.day === day);
  const href = `/resultados/${detail.eventId}`;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-2xs font-extrabold tracking-eyebrow text-neutral-600 uppercase">
            {t("explorer.results")}
          </p>
          <h3 className="mt-1 flex flex-wrap items-center gap-2 text-lg font-extrabold text-ink">
            <Link href={href} className="cursor-pointer hover:underline">
              {detail.name}
            </Link>
            <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-bold text-ink-soft">
              {detail.gender} · {detail.category}
            </span>
            <SessionStatusPill status={detail.status} />
          </h3>
        </div>
      </div>

      {detail.rounds.length === 0 ? (
        <EmptyState
          message={t("explorer.noRoundsDay")}
          className="rounded-container border border-dashed border-divider"
        />
      ) : (
        detail.rounds.map((round) => {
          const day = dayOf(round.day);
          return (
            <section
              key={round.sessionId}
              aria-label={round.round}
              className="overflow-hidden rounded-container border border-border-soft"
            >
              <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border-soft bg-surface-soft px-4 py-3">
                {round.final && <Medal type="gold" size={16} label="" />}
                <span className="text-base font-extrabold text-ink">
                  {round.round}
                </span>
                <span className="text-sm text-ink-muted">
                  {day ? `${day.weekday} ${day.dayNum}` : ""} · {round.time}
                  {round.venue ? ` · ${round.venue}` : ""}
                </span>
                <SessionStatusPill status={round.status} />
                <Link
                  href={`${href}#ronda-${round.sessionId}`}
                  className="group ml-auto inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-primary hover:underline"
                >
                  {t("explorer.roundDetail")}
                  <span className="flex size-6 items-center justify-center rounded-full bg-brand-primary-50 transition-colors group-hover:bg-brand-primary-100">
                    <ChevronRight aria-hidden className="size-4" />
                  </span>
                </Link>
              </header>
              {round.result ? (
                round.result.kind === "match" ? (
                  <MatchRow result={round.result} />
                ) : (
                  <div className="p-2 pt-4">
                    <ResultDetail
                      result={round.result}
                      medals={round.medals}
                      linkAthletes
                    />
                  </div>
                )
              ) : (
                <p className="px-4 py-4 text-sm text-ink-muted">
                  {round.status === "scheduled"
                    ? t("explorer.waiting")
                    : t("explorer.noResult")}
                </p>
              )}
            </section>
          );
        })
      )}
    </div>
  );
};
