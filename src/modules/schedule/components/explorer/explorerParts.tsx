"use client";

import { cn } from "@/lib/utils";
import type { ExplorerCell } from "@/modules/competition/explorerModel";
import { type ExplorerQuery, explorerParams } from "@/modules/competition/explorerModel";
import { Medal } from "@/shared/components/competition/Medal";
import type { DayStripItem } from "@/shared/components/competition/DayStrip";

export const BASE = "/calendario-resultados";

/** Enlace a otro nivel conservando los filtros. */
export const explorerHref = (query: ExplorerQuery, patch: Partial<ExplorerQuery>) => {
  const params = explorerParams({ ...query, ...patch });
  const search = params.toString();
  return search ? `${BASE}?${search}` : BASE;
};

/** Sin tildes ni mayúsculas, para el buscador. */
export const normalize = (value: string) =>
  value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Etiqueta + seis días + el total de medallas de cada fila. */
export const GRID_TOTAL = "grid grid-cols-[15rem_repeat(6,minmax(0,1fr))_5rem]";

/** Total de medallas: al final de cada fila (por deporte o prueba) y de la fila de totales (por día). */
export const TotalCell = ({ n, strong = false }: { n: number; strong?: boolean }) => (
  <span
    className={cn(
      "flex items-center justify-center gap-1.5 border-l border-border-soft px-2 text-sm font-extrabold tabular-nums",
      n > 0 ? "text-medal-gold-ink" : "text-ink-muted",
      strong && "bg-medal-gold-soft",
    )}
  >
    {n > 0 && <Medal type="gold" size={16} label="" />}
    {n}
  </span>
);

/** Hoja de calendario del encabezado: la misma que la tira de días de la landing. */
export const DayLeaf = ({ day, compact, tag }: { day: DayStripItem; compact: boolean; tag?: string }) => {
  const today = !!day.todayLabel;
  if (compact) {
    return (
      <span
        className={cn(
          "flex flex-col border-l leading-none",
          today ? "border-green-500-dark bg-green-500 text-white" : "border-border-soft text-ink",
        )}
      >
        <span className="flex flex-1 items-baseline justify-center gap-1.5 px-2 py-3">
          <span className={cn("text-sm", today ? "font-extrabold uppercase" : "font-semibold text-neutral-600 capitalize")}>
            {day.todayLabel ?? day.weekday}
          </span>
          <span className="text-xl font-bold tabular-nums">{day.dayNum}</span>
          {!!day.finalsCount && (
            <span
              className={cn(
                "ml-1 inline-flex items-center gap-1 self-center rounded-full py-0.5 pr-2 pl-1 text-sm font-extrabold tabular-nums",
                // Mismo par que la franja del encabezado grande, en hoy y en el resto.
                today ? "bg-brand-primary-dark text-medal-gold-soft" : "bg-medal-gold-soft text-medal-gold-ink",
              )}
            >
              <Medal type="gold" size={15} label="" />
              {day.finalsCount}
            </span>
          )}
        </span>
      </span>
    );
  }
  // La celda es el día: sin card adentro y la franja de medallas a sangre, siempre
  // con el mismo alto para que las fechas no salten entre columnas.
  return (
    <span
      className={cn(
        "flex flex-col border-l leading-none",
        today ? "border-green-500-dark bg-green-500 text-white" : "border-border-soft text-ink",
      )}
    >
      <span className="flex flex-col items-center gap-0.5 px-2 pt-2 pb-3">
        <span className={cn("text-sm", today ? "font-extrabold tracking-wide uppercase" : "font-semibold text-neutral-600 capitalize")}>
          {day.todayLabel ?? day.weekday}
        </span>
        <span className="text-2xl leading-6 font-bold tabular-nums">{day.dayNum}</span>
        <span className={cn("text-sm font-semibold capitalize", today ? "text-green-50" : "text-neutral-600")}>{day.month}</span>
      </span>
      <span
        className={cn(
          "flex h-8 items-center justify-center gap-1.5 text-xs font-extrabold tabular-nums",
          tag && (today ? "bg-brand-primary-dark text-medal-gold-soft" : "bg-medal-gold-soft text-medal-gold-ink"),
        )}
      >
        {tag && (
          <>
            <Medal type="gold" size={14} label="" />
            {tag}
          </>
        )}
      </span>
    </span>
  );
};

/** Celda de un día en la grilla: cuántas pruebas (nivel 1) o qué rondas (nivel 2). */
export const DayCell = ({ cell, label, today }: { cell: ExplorerCell; label: string; today: boolean }) => (
  <span className={cn("flex items-center border-l border-border-soft p-2", today && "bg-green-50/60")}>
    {cell.count > 0 && (
      <span
        className={cn(
          "flex min-h-11 flex-1 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs leading-tight font-extrabold",
          cell.finals ? "bg-medal-gold-soft/70 text-medal-gold-ink" : "bg-green-50 text-brand-primary",
          cell.live && "ring-2 ring-accent-green-strong ring-inset",
        )}
      >
        {cell.finals > 0 && <Medal type="gold" size={20} label="" className="shrink-0" />}
        <span className="min-w-0 flex-1">{label}</span>
        {cell.live && <span aria-hidden className="size-2.5 shrink-0 animate-pulse rounded-full bg-accent-green-strong motion-reduce:animate-none" />}
      </span>
    )}
  </span>
);

/** Línea de seis días en móvil: un bloque por día, con medalla o «en juego». */
export const MiniLine = ({ cells }: { cells: ExplorerCell[] }) => (
  <span aria-hidden className="grid grid-cols-6 gap-1">
    {cells.map((cell) => (
      <span
        key={cell.day}
        className={cn(
          "flex h-6 items-center justify-center gap-1 rounded-md",
          !cell.count ? "bg-surface-alt" : cell.finals ? "bg-medal-gold-soft" : "bg-green-50",
          cell.live && "ring-2 ring-accent-green-strong ring-inset",
        )}
      >
        {cell.finals > 0 && <Medal type="gold" size={12} label="" />}
        {cell.live && <span className="size-2 animate-pulse rounded-full bg-accent-green-strong motion-reduce:animate-none" />}
      </span>
    ))}
  </span>
);

/** Encabezado móvil de seis días, alineado con `MiniLine`. */
export const MiniDays = ({ days }: { days: DayStripItem[] }) => (
  // Misma regla que `DayLeaf`: celdas contiguas y franja a sangre de alto fijo.
  // Sin `gap`, el centro de cada columna se corre menos de 2px respecto a `MiniLine`.
  <span aria-hidden className="grid grid-cols-6 overflow-hidden rounded-lg border border-border-soft">
    {days.map((day, i) => {
      const today = !!day.todayLabel;
      return (
        <span
          key={day.day}
          className={cn(
            "flex flex-col leading-none",
            i > 0 && "border-l",
            today ? "border-green-500-dark bg-green-500 text-white" : "border-border-soft bg-surface-muted text-ink",
          )}
        >
          <span className="flex flex-1 flex-col items-center justify-center gap-0.5 pt-1.5 pb-1">
            <span className={cn("text-xs", today ? "font-extrabold uppercase" : "font-semibold text-neutral-600 lowercase")}>
              {day.todayLabel ?? day.weekday}
            </span>
            <span className="text-base font-bold tabular-nums">{day.dayNum}</span>
          </span>
          <span
            className={cn(
              "flex h-5 items-center justify-center gap-0.5 text-xs font-extrabold tabular-nums",
              !!day.finalsCount && (today ? "bg-brand-primary-dark text-medal-gold-soft" : "bg-medal-gold-soft text-medal-gold-ink"),
            )}
          >
            {!!day.finalsCount && (
              <>
                <Medal type="gold" size={10} label="" />
                {day.finalsCount}
              </>
            )}
          </span>
        </span>
      );
    })}
  </span>
);
