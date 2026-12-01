"use client";

import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { useLocale, useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { CURRENT_DAY } from "@/modules/competition/constants";
import type { EventRow, ExplorerModel } from "@/modules/competition/explorerModel";
import { EmptyState } from "@/shared/components/EmptyState";
import { LoadingVeil } from "@/shared/components/LoadingVeil";
import { buildDayStrip } from "@/shared/components/competition/buildDayStrip";
import type { DayStripItem } from "@/shared/components/competition/DayStrip";
import { DayCell, DayLeaf, explorerHref, GRID_TOTAL, MiniDays, MiniLine, TotalCell } from "./explorerParts";

// Alto del header ya compacto: la fila de días se encoge cuando queda pegada bajo él.
const COMPACT_HEADER = 72;

/** `true` cuando la fila de días quedó bajo el header. `level` re-engancha el observador al cambiar de nivel. */
const useStuck = (row: RefObject<HTMLElement | null>, level: number) => {
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setStuck(!entry.isIntersecting && entry.boundingClientRect.top < COMPACT_HEADER),
      { rootMargin: `-${COMPACT_HEADER}px 0px 0px 0px` },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [row, level]);
  return stuck;
};

/** Medallas de una fila: las finales con medalla de sus seis días. */
const finalsOf = (cells: { finals: number }[]) => cells.reduce((sum, cell) => sum + cell.finals, 0);

export const ROW_LINK = "transition-colors hover:bg-surface-soft focus-visible:bg-surface-soft";

/** Días de competencia con la franja de finales, tal como los pinta el encabezado de la grilla. */
export const useExplorerDays = (model: ExplorerModel): DayStripItem[] => {
  const t = useT();
  const locale = useLocale();
  return buildDayStrip(t, locale, 0, () => "", () => 1, (day) => model.dayFinals[day - 1] ?? 0)
    .filter((day) => !day.disabled);
};

interface ExplorerGridProps {
  model: ExplorerModel;
  /** Estado vacío del cuerpo; el encabezado de días se conserva. */
  empty?: ReactNode;
  /** Velo parcial mientras se aplica un filtro. */
  updating?: boolean;
}

/** Grilla deportes × días (nivel 1) o pruebas × días (nivel 2), con la fila de días pegada al hacer scroll. */
export const ExplorerGrid = ({ model, empty, updating = false }: ExplorerGridProps) => {
  const t = useT();
  const { query, level, sport, sports, events } = model;
  const dayRow = useRef<HTMLDivElement>(null);
  const stuck = useStuck(dayRow, level);
  const days = useExplorerDays(model);
  const plural = (base: "explorer.events" | "explorer.finals" | "explorer.rounds", count: number) =>
    t(`${base}.${count === 1 ? "one" : "other"}`, { count });

  const eventMeta = (event: EventRow) =>
    [
      plural("explorer.rounds", event.rounds),
      event.leader && (event.status === "finished" ? t("explorer.won", { name: event.leader }) : t("explorer.leads", { name: event.leader })),
    ].filter(Boolean).join(" · ");

  const roundsLabel = (cell: EventRow["cells"][number]) =>
    cell.rounds.join(" · ") + (cell.count > cell.rounds.length ? ` · ${t(`explorer.sessions.${cell.count === 1 ? "one" : "other"}`, { count: cell.count })}` : "");

  const rows = level === 1 ? sports.length : events.length;
  const emptyBody = empty ?? (rows ? null : <EmptyState message={t("explorer.empty")} />);
  const colLabel = level === 1 ? t("explorer.col.sport") : t("explorer.col.event");
  const grandTotal = model.dayFinals.reduce((sum, n) => sum + n, 0);

  return (
    <>
      {/* Escritorio: grilla con la fila de días pegada al hacer scroll. */}
      <div className="hidden lg:block">
        <div ref={dayRow} className={cn(GRID_TOTAL, "border-b border-border-soft bg-surface-muted", !sport && "rounded-t-container")}>
          <span className="flex items-end px-5 py-3 text-2xs font-extrabold tracking-eyebrow text-neutral-600 uppercase">
            {colLabel}
          </span>
          {days.map((day) => (
            <DayLeaf key={day.day} day={day} compact={false} tag={day.finalsLabel} />
          ))}
          <span className="flex items-end justify-center border-l border-border-soft px-2 py-3 text-2xs font-extrabold tracking-eyebrow text-neutral-600 uppercase">
            {t("explorer.col.total")}
          </span>
        </div>

        {/* La versión compacta no ocupa alto (`h-0`): si encogiera la fila, el scroll
            se reajustaría y la fila volvería a crecer, en bucle. */}
        <div className="sticky top-header z-20 h-0">
          <div
            aria-hidden
            className={cn(
              GRID_TOTAL,
              "absolute inset-x-0 top-0 border-y border-border-soft bg-surface-muted shadow-md transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none",
              stuck ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
            )}
          >
            <span className="flex items-center px-5 text-2xs font-extrabold tracking-eyebrow text-neutral-600 uppercase">
              {colLabel}
            </span>
            {days.map((day) => (
              <DayLeaf key={day.day} day={day} compact tag={day.finalsLabel} />
            ))}
            <span className="flex items-center justify-center border-l border-border-soft px-2 text-2xs font-extrabold tracking-eyebrow text-neutral-600 uppercase">
              {t("explorer.col.total")}
            </span>
          </div>
        </div>

        <div className="relative">
          {level === 1
            ? sports.map((row) => (
                <Link
                  key={row.sportId}
                  href={explorerHref(query, { sportId: row.sportId })}
                  scroll={false}
                  className={cn(GRID_TOTAL, ROW_LINK, "min-h-19 border-b border-border-soft last:border-b-0")}
                >
                  <span className="flex items-center gap-3 px-5 py-3">
                    {row.pictogram && <Image src={row.pictogram} alt="" width={96} height={96} className="size-11 shrink-0 object-contain" />}
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm leading-4 font-bold text-ink">{row.name}</span>
                      <span className="block text-xs text-ink-muted">
                        {plural("explorer.events", row.events)}
                        {row.finals > 0 && ` · ${plural("explorer.finals", row.finals)}`}
                      </span>
                    </span>
                    <ChevronRight aria-hidden className="size-4 shrink-0 text-brand-primary" />
                  </span>
                  {row.cells.map((cell) => (
                    <DayCell key={cell.day} cell={cell} today={cell.day === CURRENT_DAY} label={plural("explorer.events", cell.count)} />
                  ))}
                  <TotalCell n={finalsOf(row.cells)} />
                </Link>
              ))
            : events.map((row) => (
                <Link
                  key={row.eventId}
                  href={explorerHref(query, { eventId: row.eventId, day: 0 })}
                  scroll={false}
                  className={cn(GRID_TOTAL, ROW_LINK, "min-h-19 border-b border-border-soft last:border-b-0")}
                >
                  <span className="flex items-center gap-3 px-5 py-3">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm leading-4 font-bold text-ink">{row.name}</span>
                      <span className="mt-1 flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-2xs font-bold text-ink-soft">{row.gender}</span>
                        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-2xs font-bold text-ink-soft">{row.category}</span>
                      </span>
                    </span>
                    <ChevronRight aria-hidden className="size-4 shrink-0 text-brand-primary" />
                  </span>
                  {row.cells.map((cell) => (
                    <DayCell key={cell.day} cell={cell} today={cell.day === CURRENT_DAY} label={roundsLabel(cell)} />
                  ))}
                  <TotalCell n={finalsOf(row.cells)} />
                </Link>
              ))}
          {!emptyBody && rows > 0 && (
            <div className={cn(GRID_TOTAL, "min-h-12 overflow-hidden rounded-b-container border-t border-border-soft bg-surface-muted")}>
              <span className="flex items-center px-5 text-2xs font-extrabold tracking-eyebrow text-neutral-600 uppercase">
                {t("explorer.totalMedals")}
              </span>
              {days.map((day) => (
                <TotalCell key={day.day} n={model.dayFinals[day.day - 1] ?? 0} />
              ))}
              <TotalCell n={grandTotal} strong />
            </div>
          )}
          {emptyBody}
          <LoadingVeil on={updating} />
        </div>
      </div>

      {/* Móvil: tarjetas con una línea de seis días bajo la misma fila de días. */}
      <div className="lg:hidden">
        <div className="sticky top-header z-20 rounded-t-container border-b border-border-soft bg-surface px-6 pt-3 pb-2">
          <MiniDays days={days} />
        </div>
        <div className="relative">
          {/* Las seis celdas de cada tarjeta son los seis días de arriba: la leyenda dice qué significa el color. */}
          <ul aria-label={t("explorer.legend.label")} className="flex list-none flex-wrap gap-x-4 gap-y-1 px-4 pt-3 text-xs text-ink-soft">
            {(
              [
                ["bg-medal-gold-soft", "explorer.legend.medals"],
                ["bg-green-50 ring-2 ring-accent-green-strong ring-inset", "explorer.legend.live"],
                ["bg-green-50", "explorer.legend.some"],
                ["bg-surface-alt", "explorer.legend.none"],
              ] as const
            ).map(([swatch, key]) => (
              <li key={key} className="inline-flex items-center gap-1.5">
                <span aria-hidden className={cn("h-3 w-4 rounded-sm border border-border-soft", swatch)} />
                {t(key)}
              </li>
            ))}
          </ul>
          <ul className="flex flex-col gap-2 p-3 md:grid md:grid-cols-2 md:gap-3">
            {(level === 1 ? sports : events).map((row) => {
              const isSport = "sportId" in row;
              return (
                <li key={isSport ? row.sportId : row.eventId}>
                  <Link
                    href={isSport ? explorerHref(query, { sportId: row.sportId }) : explorerHref(query, { eventId: row.eventId, day: 0 })}
                    scroll={false}
                    className={cn(ROW_LINK, "flex flex-col gap-2.5 rounded-control border border-border-soft p-3")}
                  >
                    <span className="flex items-center gap-2.5">
                      {isSport && row.pictogram && <Image src={row.pictogram} alt="" width={96} height={96} className="size-9 shrink-0 object-contain" />}
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm leading-4 font-bold text-ink">{row.name}</span>
                        <span className="block text-xs text-ink-muted">
                          {isSport
                            ? [plural("explorer.events", row.events), row.finals > 0 && plural("explorer.finals", row.finals)].filter(Boolean).join(" · ")
                            : `${row.gender} · ${row.category} · ${eventMeta(row)}`}
                        </span>
                      </span>
                      <ChevronRight aria-hidden className="size-4 shrink-0 text-brand-primary" />
                    </span>
                    <MiniLine cells={row.cells} />
                  </Link>
                </li>
              );
            })}
          </ul>
          {emptyBody}
          <LoadingVeil on={updating} />
        </div>
      </div>
    </>
  );
};
