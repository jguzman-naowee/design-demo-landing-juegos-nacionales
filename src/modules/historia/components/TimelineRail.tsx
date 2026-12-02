"use client";

import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import NextImage from "next/image";
import {
  type KeyboardEvent,
  type TouchEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { useT } from "@/i18n/LocaleProvider";
import { Title } from "@/components/UX-UI/Title";
import { cn } from "@/lib/utils";
import {
  KIND_META,
  MILESTONE_IMAGES,
  type Milestone,
  type MilestoneKind,
  MILESTONES,
} from "../data";

const LAST = MILESTONES.length - 1;

/** Posición de una estación en el riel: 0% la primera, 100% la última. */
const stationLeft = (index: number) => `${(index / LAST) * 100}%`;

/** Año con el que arranca el hito («1935 – 1941» → 1935), para la cuenta animada. */
const startYear = (milestone: Milestone) => Number.parseInt(milestone.year, 10);

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Margen del ancla: el salto se calcula con el header grande y, mientras baja, la
 * fila del header se compacta y sube el contenido. Así la sección cae justo debajo.
 */
const ANCHOR_OFFSET =
  "scroll-mt-[calc(var(--spacing-header-main)-var(--spacing-header))] [html[data-header-compact]_&]:scroll-mt-0";

/**
 * Línea del tiempo a pantalla completa: riel de años arriba y una tarjeta por
 * vista debajo. Las transiciones viven en `globals.css` (`.tl-*`); aquí solo se
 * marca qué tarjeta está antes, en y después de la vigente.
 */
export const TimelineRail = ({ title }: { title: string }) => {
  const t = useT();
  const [active, setActive] = useState(0);
  const [counting, setCounting] = useState<number | null>(null);
  const activeRef = useRef(0);
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  /** El año grande cuenta del hito anterior al nuevo mientras la tarjeta entra. */
  const countYear = (from: number, to: number) => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCounting(null);
      return;
    }
    let start: number | null = null;
    const step = (now: number) => {
      start ??= now;
      const progress = Math.min(1, (now - start) / 900);
      const eased = 1 - (1 - progress) ** 4;
      setCounting(progress < 1 ? Math.round(from + (to - from) * eased) : null);
      frameRef.current = progress < 1 ? requestAnimationFrame(step) : null;
    };
    frameRef.current = requestAnimationFrame(step);
  };

  /** Centra la estación en el riel. `scrollTo` y no `scrollIntoView`, que movería la página. */
  const centerStation = (index: number) => {
    const rail = railRef.current;
    const station = rail?.querySelectorAll("li")[index];
    if (!rail || !station || rail.scrollWidth <= rail.clientWidth) return;
    const stationRect = station.getBoundingClientRect();
    const railRect = rail.getBoundingClientRect();
    rail.scrollTo({
      left:
        rail.scrollLeft +
        (stationRect.left - railRect.left) -
        (railRect.width - stationRect.width) / 2,
      behavior: "smooth",
    });
  };

  // Lee el vigente de una ref: el oyente del hero se registra una sola vez.
  const select = (index: number) => {
    const from = activeRef.current;
    const to = Math.min(Math.max(index, 0), LAST);
    if (to === from) return;
    activeRef.current = to;
    setActive(to);
    countYear(startYear(MILESTONES[from]), startYear(MILESTONES[to]));
    centerStation(to);
  };

  /**
   * Remate del salto a 2027: si al terminar el scroll la sección no quedó pegada al
   * header (salto instantáneo, carga con el ancla), se corrige la diferencia.
   */
  const alignAfterScroll = () => {
    let done = false;
    const align = () => {
      if (done) return;
      done = true;
      window.removeEventListener("scrollend", align);
      const section = sectionRef.current;
      if (!section) return;
      const header = Number.parseFloat(
        getComputedStyle(document.documentElement).scrollPaddingTop,
      );
      const offset = section.getBoundingClientRect().top - header;
      if (Math.abs(offset) > 1)
        window.scrollBy({ top: offset, behavior: "smooth" });
    };
    window.addEventListener("scrollend", align);
    window.setTimeout(align, 1200);
  };

  // El botón «Edición 2027» del hero avisa por evento y el riel salta a la última estación.
  useEffect(() => {
    const jump = () => {
      select(LAST);
      alignAfterScroll();
    };
    window.addEventListener("historia:ir-a-ultimo", jump);
    if (window.location.hash === "#linea-del-tiempo-2027") jump();
    return () => {
      window.removeEventListener("historia:ir-a-ultimo", jump);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target: Record<string, number> = {
      ArrowLeft: activeRef.current - 1,
      ArrowRight: activeRef.current + 1,
      Home: 0,
      End: LAST,
    };
    if (!(event.key in target)) return;
    event.preventDefault();
    select(target[event.key]);
  };

  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    touchRef.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  };

  /** Deslizar en horizontal cambia de hito; un gesto vertical se deja al scroll de la página. */
  const onTouchEnd = (event: TouchEvent) => {
    const start = touchRef.current;
    const touch = event.changedTouches[0];
    touchRef.current = null;
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      select(activeRef.current + (dx < 0 ? 1 : -1));
    }
  };

  const current = MILESTONES[active];

  return (
    <section
      ref={sectionRef}
      id="linea-del-tiempo"
      aria-labelledby="linea-del-tiempo-titulo"
      onKeyDown={onKeyDown}
      className={cn(
        // Alto visible bajo el header compacto; el mínimo evita que se aplaste en pantallas bajas.
        "tl-snap relative flex h-[calc(100svh-var(--spacing-header-compact))] min-h-[36rem] snap-start flex-col gap-4 overflow-hidden bg-brand-primary-50 pt-6 pb-4 md:gap-6 md:pt-8 md:pb-6 short:gap-3 short:pt-4 short:pb-3",
        ANCHOR_OFFSET,
      )}
    >
      {/* Destino del botón «Edición 2027» del hero. */}
      <span
        id="linea-del-tiempo-2027"
        className={cn("absolute top-0", ANCHOR_OFFSET)}
      />

      <header className="flex flex-col items-center gap-1.5 px-5 text-center">
        <p className="text-2xs font-semibold tracking-eyebrow text-brand-primary-dark uppercase short:hidden">
          {MILESTONES[0].year} – {MILESTONES[LAST].year}
        </p>
        <Title
          as="h2"
          id="linea-del-tiempo-titulo"
          className="text-balance short:md:text-3xl"
        >
          {title}
        </Title>
      </header>

      {/* ── Riel de años ─────────────────────────────────────────────────── */}
      <div
        ref={railRef}
        role="region"
        aria-label={t("historia.timeline.years")}
        className="no-scrollbar flex-none overflow-x-auto px-5 md:px-8"
      >
        {/* En móvil el riel desborda y se desplaza: el mínimo deja aire entre años. */}
        <div className="relative mx-auto h-16 max-w-[71.5rem] min-w-[55rem]">
          {/* Margen lateral para que los años de los extremos no se corten. */}
          <div className="absolute inset-y-0 right-8 left-8">
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-3.5 h-0.5 rounded-full bg-brand-primary/20"
            />
            <span
              aria-hidden
              className={cn(
                "absolute bottom-3.5 left-0 h-0.5 rounded-full bg-brand-primary transition-[width] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
              )}
              style={{ width: stationLeft(active) }}
            />
            <ol className="absolute inset-0">
              {MILESTONES.map((item, index) => {
                const isActive = index === active;
                return (
                  <li
                    key={item.id}
                    className="absolute bottom-0 -translate-x-1/2"
                    style={{ left: stationLeft(index) }}
                  >
                    <button
                      type="button"
                      aria-pressed={isActive}
                      aria-label={`${item.year}: ${item.title}`}
                      onClick={() => select(index)}
                      className="group flex h-16 min-w-16 cursor-pointer flex-col items-center justify-end gap-2.5 rounded-control px-1 pb-2.5"
                    >
                      <span
                        className={cn(
                          "font-display font-bold whitespace-nowrap transition-colors duration-300",
                          isActive
                            ? "text-base text-brand-primary-dark"
                            : "text-sm text-ink-soft group-hover:text-brand-primary-dark",
                        )}
                      >
                        {item.year}
                      </span>
                      <span
                        className={cn(
                          "size-2.5 rounded-full transition-colors duration-500",
                          index <= active ? "bg-brand-primary" : "bg-brand-primary/25",
                        )}
                      />
                    </button>
                  </li>
                );
              })}
            </ol>
            {/* Punto vigente: se desliza hasta el año elegido y late. */}
            <span
              aria-hidden
              className={cn(
                "tl-pulse pointer-events-none absolute bottom-2 -ml-2 size-4 rounded-full bg-brand-accent ring-4 ring-white transition-[left] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
              )}
              style={{ left: stationLeft(active) }}
            />
          </div>
        </div>
      </div>

      {/* ── Escenario: una tarjeta por vista ─────────────────────────────── */}
      <div
        className="flex min-h-0 flex-1 items-center justify-center gap-4 px-5 md:px-8"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <NavArrow
          dir={-1}
          disabled={active === 0}
          onClick={() => select(active - 1)}
          className="hidden md:flex"
        />
        <div
          role="region"
          aria-roledescription="carrusel"
          aria-label={t("historia.timeline.cards")}
          className="relative h-full max-w-site min-w-0 flex-1 lg:h-4/5"
        >
          {MILESTONES.map((item, index) => (
            <TimelineCard
              key={item.id}
              milestone={item}
              index={index}
              position={
                index === active
                  ? "active"
                  : index < active
                    ? "before"
                    : "after"
              }
              year={
                index === active && counting !== null
                  ? String(counting)
                  : item.year
              }
            />
          ))}
        </div>
        <NavArrow
          dir={1}
          disabled={active === LAST}
          onClick={() => select(active + 1)}
          className="hidden md:flex"
        />
      </div>

      {/* ── Pie: flechas en móvil ───────────────────────────── */}
      <div className="flex flex-none items-center justify-center gap-4 px-5">
        <NavArrow
          dir={-1}
          disabled={active === 0}
          onClick={() => select(active - 1)}
          className="flex md:hidden"
        />
        <p aria-live="polite" className="sr-only">
          Hito {active + 1} de {MILESTONES.length} · {current.title}
        </p>
        <NavArrow
          dir={1}
          disabled={active === LAST}
          onClick={() => select(active + 1)}
          className="flex md:hidden"
        />
      </div>
    </section>
  );
};

/** Flecha anterior/siguiente: a los lados de la tarjeta en escritorio, en el pie en móvil. */
const NavArrow = ({
  dir,
  disabled,
  onClick,
  className,
}: {
  dir: 1 | -1;
  disabled: boolean;
  onClick: () => void;
  className?: string;
}) => {
  const Icon = dir === 1 ? ChevronRight : ChevronLeft;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === 1 ? "Hito siguiente" : "Hito anterior"}
      className={cn(
        "size-11 flex-none cursor-pointer items-center justify-center rounded-full border border-border-soft bg-surface text-neutral-600 shadow-md transition duration-150 hover:bg-surface-alt active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 md:size-12",
        className,
      )}
    >
      <Icon aria-hidden className="size-5" />
    </button>
  );
};

/** Marca de tipo en la etiqueta: punto, anillo o rombo, para no depender solo del color. */
const KindMark = ({ kind }: { kind: MilestoneKind }) => {
  const meta = KIND_META[kind];
  if (kind === "paranacionales") {
    return (
      <span
        aria-hidden
        className={cn("size-2.5 rounded-full border-2", meta.border)}
      />
    );
  }
  if (kind === "hito") {
    return (
      <span
        aria-hidden
        className={cn("size-2 rotate-45 rounded-[1px]", meta.dot)}
      />
    );
  }
  return <span aria-hidden className={cn("size-2 rounded-full", meta.dot)} />;
};

/** Una tarjeta del escenario. Todas están montadas; solo la vigente se ve y es interactiva. */
const TimelineCard = ({
  milestone,
  index,
  position,
  year,
}: {
  milestone: Milestone;
  index: number;
  position: "before" | "active" | "after";
  year: string;
}) => {
  const meta = KIND_META[milestone.kind];
  const image = MILESTONE_IMAGES[milestone.id];

  return (
    <article
      data-pos={position}
      inert={position !== "active"}
      aria-roledescription="diapositiva"
      aria-label={`${index + 1} de ${MILESTONES.length}: ${milestone.year}, ${milestone.title}`}
      className="tl-card absolute inset-0 grid grid-rows-[minmax(0,30%)_minmax(0,1fr)] overflow-hidden rounded-container border border-border-soft bg-surface shadow-xl shadow-brand-primary-dark/10 short:max-lg:grid-rows-[minmax(0,24%)_minmax(0,1fr)] lg:grid-cols-2 lg:grid-rows-1 short:lg:grid-cols-[3fr_2fr]"
    >
      {/* Texto: la etiqueta arriba y el resto anclado al pie (`mt-auto`). Si el
          texto crece con la barra de accesibilidad, la columna se desplaza. */}
      <div className="row-start-2 flex min-h-0 min-w-0 flex-col overflow-y-auto p-5 md:p-8 lg:row-start-1 lg:p-10 xl:px-12 short:lg:px-8 short:lg:py-6">
        <div className="tl-rise flex items-center justify-between gap-3 [--tl-i:0]">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-label uppercase",
              meta.soft,
            )}
          >
            <KindMark kind={milestone.kind} />
            {meta.label}
          </span>
          <span className="text-sm font-bold text-neutral-600 tabular-nums">
            {pad(index + 1)} / {pad(MILESTONES.length)}
          </span>
        </div>

        <div className="mt-auto flex flex-col pt-4 md:pt-6 short:pt-3">
          <h3 className="tl-rise font-display text-xl font-bold text-balance text-neutral-900 [--tl-i:1] md:text-[1.75rem] md:leading-[2.125rem] short:lg:text-2xl short:lg:leading-8">
            {milestone.title}
          </h3>
          <span
            className={cn(
              "tl-rise mt-1 block font-display text-4xl font-extrabold tracking-tight tabular-nums [--tl-i:2] md:text-6xl xl:text-7xl short:text-4xl short:lg:text-5xl",
              meta.text,
            )}
          >
            {year}
          </span>
          {milestone.place && (
            <span className="tl-rise mt-2 inline-flex items-center gap-1.5 text-base font-semibold text-neutral-600 [--tl-i:3]">
              <MapPin aria-hidden className="size-4" />
              {milestone.place}
            </span>
          )}

          <p className="tl-rise mt-3 max-w-[52ch] text-[0.9375rem] leading-6 text-neutral-600 [--tl-i:4] md:mt-5 md:text-[1.0625rem] md:leading-7 short:mt-3 short:text-[0.9375rem] short:leading-6">
            {milestone.body}
          </p>

          {milestone.facts && (
            <dl className="tl-rise mt-4 flex flex-wrap gap-x-6 gap-y-2 self-start rounded-control bg-surface-alt px-4 py-3 [--tl-i:5] md:mt-6 md:gap-x-10 md:px-6 md:py-4 short:mt-3 short:py-2">
              {milestone.facts.map((fact) => (
                <div
                  key={fact.label}
                  className="flex flex-col-reverse items-center text-center"
                >
                  <dt className="text-sm text-neutral-600">{fact.label}</dt>
                  <dd
                    className={cn(
                      "font-display text-2xl font-extrabold md:text-3xl short:text-2xl",
                      meta.text,
                    )}
                  >
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {milestone.note && (
            <p className="tl-rise mt-4 text-base font-bold text-pretty text-blue-900 [--tl-i:6] md:mt-5 short:mt-3 short:text-[0.9375rem]">
              {milestone.note}
            </p>
          )}
        </div>
      </div>

      {/* Imagen a sangre. `eager` a propósito: con carga diferida, las tarjetas
          apiladas fuera de vista no se traían y el panel entraba en blanco. */}
      <div
        className={cn(
          "tl-media relative row-start-1 min-h-0 lg:col-start-2",
          image?.backdrop
            ? "bg-brand-primary-dark"
            : image?.cutout
              ? meta.panel
              : "bg-surface-muted",
        )}
      >
        {image?.backdrop && (
          <>
            <NextImage
              src={image.backdrop}
              alt=""
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              loading="eager"
              className="object-cover"
            />
            {/* Velo de marca: la foto pasa a ser escenario y la figura se lee encima. */}
            <span
              aria-hidden
              className="absolute inset-0 bg-linear-to-t from-brand-primary-dark/90 via-brand-primary-dark/45 to-brand-primary-dark/10"
            />
          </>
        )}
        {image?.ready ? (
          <NextImage
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            loading="eager"
            className={
              image.cutout
                ? "object-contain object-bottom px-6 pt-6 md:px-10 md:pt-10"
                : "object-cover"
            }
          />
        ) : (
          <ImageSlot src={image?.src} />
        )}
      </div>
    </article>
  );
};

/**
 * Marcador del slot de imagen mientras el negocio no entrega el archivo. Muestra
 * el nombre esperado para que se sepa qué pieza va en cada hito.
 */
const ImageSlot = ({ src }: { src?: string }) => (
  <div className="flex h-full flex-col items-center justify-center gap-1.5 bg-surface-muted text-neutral-400">
    <span className="text-xs font-semibold tracking-label uppercase">
      Imagen
    </span>
    <span className="rounded-full bg-surface px-3 py-1 font-mono text-xs text-neutral-600">
      {src ? src.split("/").pop() : "por definir"}
    </span>
  </div>
);
