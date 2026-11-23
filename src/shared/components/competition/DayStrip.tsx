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
  /** La jornada tiene finales con medalla: se marca con el icono. */
  hasFinals?: boolean;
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
        "bg-surface-soft",
        day.hasData ? "text-ink" : "text-ink-muted",
        // Hoy conserva el borde verde aunque no esté seleccionado (DC-024).
        day.todayLabel ? "border-green-500" : "border-border hover:border-border-field",
      );

const FADE = 40;

const fadeStyle = ({ prev, next }: { prev: boolean; next: boolean }) => {
  const mask = `linear-gradient(to right, ${prev ? "transparent" : "#000"}, #000 ${FADE}px, #000 calc(100% - ${FADE}px), ${next ? "transparent" : "#000"})`;
  return { maskImage: mask, WebkitMaskImage: mask };
};

/** Fichas con sus flechas. Centradas si caben; si no, las flechas desplazan. */
const Strip = ({ items, label, prevLabel, nextLabel, compact }: StripProps) => {
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ prev: false, next: false });
  const centered = useRef(false);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const active = el.querySelector<HTMLElement>("[aria-current]");
    // Sin scrollIntoView: movería también la página en vertical.
    if (active) {
      const offset =
        active.getBoundingClientRect().left -
        el.getBoundingClientRect().left +
        el.scrollLeft;
      // `scroll-smooth` animaba el primer centrado desde el día 8; solo animan los cambios.
      el.scrollTo({
        left: offset - (el.clientWidth - active.offsetWidth) / 2,
        behavior: centered.current ? "smooth" : "instant",
      });
      centered.current = true;
    }
    const update = () =>
      setEdges({
        prev: el.scrollLeft > 1,
        next: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [items]);

  const scrollBy = (direction: number) =>
    scroller.current?.scrollBy({
      left: direction * scroller.current.clientWidth * 0.6,
      behavior: "smooth",
    });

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
        className={cn(ARROW, compact ? "size-8" : "hidden size-9 sm:flex")}
      >
        <ChevronLeft aria-hidden className="size-4" />
      </button>

      {/* `w-max mx-auto` centra si caben y deja desplazar si no (justify-center cortaría el inicio). */}
      <div
        ref={scroller}
        className="no-scrollbar min-w-0 flex-1 overflow-x-auto scroll-smooth"
        // Las fichas se desvanecen hacia el borde con recorrido pendiente (DC-023).
        style={fadeStyle(edges)}
      >
        <ul onKeyDown={onKeyDown} className="mx-auto flex w-max gap-2 p-0.5">
          {items.map((day) => {
            const box = cn(
              "flex rounded-control border leading-none transition-[background-color,border-color,color,transform] duration-200",
              compact
                ? "w-12 flex-col items-center justify-center gap-0 py-1 sm:w-14"
                : "w-20 flex-col items-center justify-center gap-0 py-1.5 sm:w-24",
            );
            const content = (
              <>
                {/* Tres datos apilados; leading-none en cada uno porque text-* trae su interlineado. */}
                <span
                  className={cn(
                    compact ? "text-2xs leading-none font-bold" : "text-sm leading-none font-semibold",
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
                    compact ? "text-lg" : "text-4xl",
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
              </>
            );
            return (
              <li key={day.day} className="relative flex">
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
                    className={cn(
                      box,
                      "motion-safe:hover:-translate-y-0.5",
                      tone(day),
                    )}
                  >
                    {content}
                    {day.hasFinals && (
                      <Medal
                        type="gold"
                        size={compact ? 12 : 16}
                        label=""
                        className="absolute top-1 right-1"
                      />
                    )}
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
        className={cn(ARROW, compact ? "size-8" : "hidden size-9 sm:flex")}
      >
        <ChevronRight aria-hidden className="size-4" />
      </button>
    </nav>
  );
};

interface DayStripCardProps extends Omit<StripProps, "compact"> {
  /** Nombre de la versión pegada, distinto para no repetir el landmark. */
  stickyLabel: string;
}

// Mismo marco horizontal en reposo y pegada: las flechas caen en el mismo sitio.
const FRAME = "border border-transparent px-2 sm:px-3";

/**
 * Tira de días como en Ciclo Olímpico: tarjeta en su sitio y, al salir de
 * pantalla, una franja compacta pegada bajo el header. La franja no ocupa alto
 * en el flujo (`h-0`), así que aparecer no desplaza el contenido.
 */
export const DayStripCard = ({ stickyLabel, ...strip }: DayStripCardProps) => {
  const card = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    // Se mide el header real: si cambia de alto, el umbral lo sigue.
    const header =
      document.querySelector("body header")?.getBoundingClientRect().height ??
      0;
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
      <Container>
        <div
          ref={card}
          className={cn(
            FRAME,
            "rounded-container border-border bg-surface py-2 sm:py-3",
          )}
        >
          <Strip {...strip} />
        </div>
      </Container>

      <div className="sticky top-header z-30 h-0">
        <div
          aria-hidden={!stuck}
          className={cn(
            "absolute inset-x-0 top-0 flex h-day-strip items-center border-y border-border bg-surface py-4 shadow-sm transition-[opacity,transform,visibility] duration-200",
            stuck
              ? "visible translate-y-0 opacity-100"
              : "invisible -translate-y-2 opacity-0",
          )}
        >
          <Container>
            <div className={FRAME}>
              <Strip {...strip} label={stickyLabel} compact />
            </div>
          </Container>
        </div>
      </div>
    </>
  );
};
