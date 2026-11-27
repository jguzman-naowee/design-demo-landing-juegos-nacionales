"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Container } from "@/components/UX-UI/Container";
import { cn } from "@/lib/utils";
import { Medal } from "./Medal";

export interface DayStripItem {
  day: number;
  href: string;
  /** «vie», «sáb». */
  weekday: string;
  /** «12». */
  dayNum: string;
  /** «nov». */
  month: string;
  /** Nombre accesible: «Lunes 15 de noviembre (Hoy), 12 pruebas». */
  label: string;
  active: boolean;
  /** Sin pruebas, la ficha se atenúa. */
  hasData?: boolean;
  /** Relleno fuera de la final: se ve apagado y no se puede abrir. */
  disabled?: boolean;
  /** Con un deporte elegido, la jornada tiene pruebas suyas: fondo verde claro. */
  inSport?: boolean;
  /** Finales con medalla de la jornada: franja al pie de la ficha. */
  finalsCount?: number;
  /** Texto de la franja: «2 finales». */
  finalsLabel?: string;
  /** «Hoy», si es el día en curso. */
  todayLabel?: string;
}

interface StripProps {
  items: DayStripItem[];
  label: string;
  prevLabel: string;
  nextLabel: string;
  compact?: boolean;
}

const ARROW =
  "flex shrink-0 items-center justify-center rounded-full border border-border bg-surface text-brand-primary transition-colors hover:border-brand-primary disabled:cursor-default disabled:border-border disabled:text-neutral-300";

const tone = (day: DayStripItem) =>
  day.active
    ? "border-green-500 bg-green-500 text-white"
    : cn(
        day.inSport ? "bg-green-50" : "bg-surface-soft",
        day.hasData ? "text-ink" : "text-ink-muted",
        // Hoy conserva el borde verde, al doble de grueso, aunque no esté seleccionado (DC-024, DC-088).
        day.todayLabel ? "border-2 border-green-500" : day.inSport ? "border-green-400" : "border-border hover:border-border-field",
      );

// Corto: con fichas enteras, un degradado largo apagaría la última visible.
const FADE = 16;
const GAP = 8;
// Ancho mínimo y máximo de una ficha: entre los dos se reparte para que quepa un número entero.
const SLOT = { compact: [44, 56], regular: [68, 112] } as const;

const fadeStyle = ({ prev, next }: { prev: boolean; next: boolean }) => {
  const mask = `linear-gradient(to right, ${prev ? "transparent" : "#000"}, #000 ${FADE}px, #000 calc(100% - ${FADE}px), ${next ? "transparent" : "#000"})`;
  return { maskImage: mask, WebkitMaskImage: mask };
};

/** Fichas con sus flechas. Centradas si caben; si no, las flechas desplazan. */
export const DayStrip = ({ items, label, prevLabel, nextLabel, compact }: StripProps) => {
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ prev: false, next: false });
  const [slot, setSlot] = useState<number | null>(null);
  const centered = useRef(false);

  // Ancho de ficha para que el borde corte entre fichas y no a mitad de una.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const [min, max] = SLOT[compact ? "compact" : "regular"];
    const update = () => {
      const width = el.clientWidth;
      const fits = items.length * max + (items.length - 1) * GAP + 4 <= width;
      const count = Math.max(1, Math.floor((width - 4 + GAP) / (min + GAP)));
      setSlot(fits ? max : Math.floor(((width - 4 - GAP * (count - 1)) / count) * 10) / 10);
      setEdges({
        prev: el.scrollLeft > 1,
        next: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
      });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [items, compact]);

  useEffect(() => {
    const el = scroller.current;
    const active = el?.querySelector<HTMLElement>("[aria-current]");
    // Sin ficha medida aún no se centra: el ancho cambiaría y el desplazamiento quedaría torcido.
    if (!el || !active || slot === null) return;
    // Sin scrollIntoView: movería también la página en vertical.
    const offset = active.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // `scroll-smooth` animaba el primer centrado desde el día 8; solo animan los cambios.
    el.scrollTo({
      left: offset - (el.clientWidth - active.offsetWidth) / 2,
      behavior: centered.current && !calm ? "smooth" : "instant",
    });
    centered.current = true;
  }, [items, slot]);

  // Salta por fichas enteras (deja una de contexto) para que el snap caiga en un borde limpio.
  const scrollBy = (direction: number) => {
    const el = scroller.current;
    if (!el || slot === null) return;
    const step = slot + GAP;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: direction * step * Math.max(1, Math.floor(el.clientWidth / step) - 1),
      behavior: calm ? "instant" : "smooth",
    });
  };

  // Flechas del teclado entre fichas, como en una barra de pestañas.
  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const links = [
      ...(scroller.current?.querySelectorAll<HTMLAnchorElement>("a[href]") ??
        []),
    ];
    const index = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (index < 0) return;
    const next = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: links.length - 1,
    }[event.key];
    if (next === undefined || !links[next]) return;
    event.preventDefault();
    links[next].focus();
  };

  return (
    <nav aria-label={label} className="flex items-center gap-2 sm:gap-3">
      <button
        type="button"
        onClick={() => scrollBy(-1)}
        disabled={!edges.prev}
        aria-label={prevLabel}
        className={cn(ARROW, "hidden size-11 sm:flex")}
      >
        <ChevronLeft aria-hidden className="size-4" />
      </button>

      {/* `w-max mx-auto` centra si caben y deja desplazar si no (justify-center cortaría el inicio). */}
      <div
        ref={scroller}
        className="no-scrollbar min-w-0 flex-1 snap-x snap-mandatory scroll-px-0.5 overflow-x-auto scroll-smooth motion-reduce:scroll-auto"
        // Las fichas se desvanecen hacia el borde con recorrido pendiente (DC-023).
        style={fadeStyle(edges)}
      >
        <ul onKeyDown={onKeyDown} className="mx-auto flex w-max items-start gap-2 p-0.5">
          {items.map((day) => {
            // Ficha cuadrada igual para todos los días; las finales cuelgan debajo como una etiqueta.
            const box = cn(
              "relative z-10 flex flex-col rounded-control border leading-none transition-[background-color,border-color,color,transform] duration-200",
              // Hasta medir, el ancho de siempre; luego lo fija `slot`.
              slot === null ? (compact ? "w-12 sm:w-14" : "w-20 sm:w-28") : "w-full",
            );
            const content = (
              <div
                className={cn(
                  "flex flex-1 flex-col items-center justify-center gap-0",
                  // El borde de hoy es 1px más grueso por lado: se resta del relleno para no crecer.
                  compact ? (day.todayLabel ? "py-[3px]" : "py-1") : day.todayLabel ? "py-[7px]" : "py-2",
                )}
              >
                {/* Tres datos apilados; leading-none en cada uno porque text-* trae su interlineado. */}
                <span
                  className={cn(
                    compact ? "text-xs leading-none font-bold" : "text-sm leading-none font-semibold",
                    day.todayLabel ? "uppercase" : "lowercase",
                    !day.active &&
                      (day.todayLabel
                        ? "text-accent-red-strong"
                        : "text-neutral-600"),
                  )}
                >
                  {day.todayLabel ?? day.weekday}
                </span>
                <span
                  className={cn(
                    "leading-none font-extrabold tabular-nums",
                    compact ? "text-lg" : "text-2xl",
                  )}
                >
                  {day.dayNum}
                </span>
                {!compact && (
                  <span
                    className={cn(
                      "text-sm leading-none font-semibold lowercase",
                      !day.active && "text-neutral-600",
                    )}
                  >
                    {day.month}
                  </span>
                )}
              </div>
            );
            const tag = !!day.finalsCount && (
              <span
                className={cn(
                  "relative z-0 -mt-1.5 flex items-center justify-center rounded-b-lg bg-linear-to-b from-medal-gold-soft to-medal-gold-light/70 font-extrabold text-medal-gold-ink tabular-nums",
                  compact ? "w-[calc(100%-0.25rem)] pt-2 pb-0.5 text-xs" : "w-[calc(100%-1rem)] pt-2 pb-0.5 text-xs",
                )}
              >
                {/* Solo ícono y cifra: «5 medallas» no cabía en la ficha. La palabra la lleva el `aria-label` del enlace. */}
                <span aria-hidden className="inline-flex items-center gap-1">
                  <Medal type="gold" size={compact ? 12 : 14} label="" />
                  {day.finalsCount}
                </span>
              </span>
            );
            return (
              <li key={day.day} className="relative flex snap-start" style={slot === null ? undefined : { width: slot }}>
                {day.disabled ? (
                  <span
                    aria-hidden
                    className={cn(
                      box,
                      "pointer-events-none border-border bg-surface-alt text-ink-muted opacity-40",
                    )}
                  >
                    {content}
                  </span>
                ) : (
                  <Link
                    href={day.href}
                    scroll={false}
                    aria-current={day.active ? "date" : undefined}
                    aria-label={day.label}
                    className="flex w-full flex-col items-center motion-safe:hover:-translate-y-0.5 transition-transform"
                  >
                    <span className={cn(box, tone(day))}>{content}</span>
                    {tag}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <button
        type="button"
        onClick={() => scrollBy(1)}
        disabled={!edges.next}
        aria-label={nextLabel}
        className={cn(ARROW, "hidden size-11 sm:flex")}
      >
        <ChevronRight aria-hidden className="size-4" />
      </button>
    </nav>
  );
};

interface DayStripCardProps extends Omit<StripProps, "compact"> {
  /** Nombre de la versión pegada, distinto para no repetir el landmark. */
  stickyLabel: string;
  /** Dentro de otra tarjeta: la tira va sin `Container` y con aire abajo para las franjas. */
  bare?: boolean;
}

// Alto del header ya compacto (4.5rem): la franja pegada aparece cuando la tira real queda bajo él.
const COMPACT_HEADER = 72;

/**
 * Tira de días como en Ciclo Olímpico: tarjeta en su sitio y, al salir de
 * pantalla, una franja compacta pegada bajo el header. La franja no ocupa alto
 * en el flujo (`h-0`), así que aparecer no desplaza el contenido.
 */
export const DayStripCard = ({ stickyLabel, bare, ...strip }: DayStripCardProps) => {
  const card = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const header = COMPACT_HEADER;
    const root = document.documentElement;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const next =
          !entry.isIntersecting && entry.boundingClientRect.top < header;
        setStuck(next);
        // El header lo lee para quitarse la sombra: la franja pegada ya la lleva.
        root.toggleAttribute("data-strip-stuck", next);
      },
      { rootMargin: `-${Math.round(header)}px 0px 0px 0px` },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.removeAttribute("data-strip-stuck");
    };
  }, []);

  return (
    <>
      {bare ? (
        <div ref={card} className="pb-6">
          <DayStrip {...strip} />
        </div>
      ) : (
        <Container>
          <div ref={card} className="rounded-container bg-surface">
            <DayStrip {...strip} />
          </div>
        </Container>
      )}

      <div className="sticky top-header z-30 h-0">
        <div
          aria-hidden={!stuck}
          className={cn(
            "absolute inset-x-0 top-0 flex h-day-strip items-center border-y border-border bg-surface py-3 shadow-sm transition-[opacity,transform,visibility] duration-200",
            stuck
              ? "visible translate-y-0 opacity-100"
              : "invisible -translate-y-2 opacity-0",
          )}
        >
          <Container>
            <DayStrip {...strip} label={stickyLabel} compact />
          </Container>
        </div>
      </div>
    </>
  );
};
