"use client";

import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import NextImage from "next/image";
import { useRef, useState } from "react";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import {
  KIND_META,
  MILESTONE_IMAGES,
  type Milestone,
  MILESTONES,
} from "../data";

/**
 * Línea del tiempo — Riel + carrusel.
 *
 * Arriba, una barra de «estaciones» de año. Abajo, un carrusel que muestra una
 * tarjeta por vista, con anclaje de scroll. Cada tarjeta lleva el texto a la
 * izquierda (titular, año, lugar y cuerpo) y la imagen a la derecha con el borde
 * diagonal; las cifras se montan sobre la fotografía.
 *
 * Client Component porque navega con estado. El riel y las flechas desplazan el
 * carrusel; al arrastrarlo, la estación activa se sincroniza con la tarjeta que
 * quede alineada a la izquierda.
 */
export const TimelineRail = () => {
  const t = useT();
  const [active, setActive] = useState(0);
  const railRef = useRef<HTMLOListElement>(null);
  const railViewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  /**
   * Alinea a la izquierda la tarjeta del índice dado dentro del carrusel.
   *
   * `scrollTo` sobre el propio track (y no `scrollIntoView`) para que solo se
   * mueva el carrusel en horizontal y nunca la página en vertical.
   */
  const scrollToCard = (index: number) => {
    const track = trackRef.current;
    const card = track?.children[index] as HTMLElement | undefined;
    if (!track || !card) return;
    const left =
      card.getBoundingClientRect().left -
      track.getBoundingClientRect().left +
      track.scrollLeft;
    track.scrollTo({ left, behavior: "smooth" });
  };

  /**
   * Centra la estación del índice dado dentro del riel.
   *
   * `scrollTo` sobre el contenedor del riel, por el mismo motivo que en
   * `scrollToCard`: `scrollIntoView` propaga el desplazamiento a todos los
   * ancestros —el documento incluido— y corría la página entera en horizontal al
   * elegir los años del final del riel.
   */
  const centerStation = (index: number) => {
    const viewport = railViewportRef.current;
    // Por `li`, no por `children`: el primer hijo del `ol` es el `span`
    // decorativo de la línea, así que `children[index]` apuntaba a la estación
    // equivocada (y en el índice 0, a la línea, que ocupa todo el ancho).
    const station = railRef.current?.querySelectorAll("li")[index];
    if (!viewport || !station) return;
    const stationRect = station.getBoundingClientRect();
    const viewportRect = viewport.getBoundingClientRect();
    const left =
      viewport.scrollLeft +
      (stationRect.left - viewportRect.left) -
      (viewportRect.width - stationRect.width) / 2;
    viewport.scrollTo({ left, behavior: "smooth" });
  };

  /** Elegir desde el riel: marca activo y trae su tarjeta y su estación a la vista. */
  const select = (index: number) => {
    setActive(index);
    scrollToCard(index);
    centerStation(index);
  };

  const go = (delta: number) => {
    const next = Math.min(Math.max(active + delta, 0), MILESTONES.length - 1);
    select(next);
  };

  /** Acento del hito vigente: tiñe el tramo ya recorrido de la línea. */
  const activeMeta = KIND_META[MILESTONES[active].kind];

  /** Al desplazar el carrusel, la estación activa sigue a la tarjeta alineada. */
  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const trackLeft = track.getBoundingClientRect().left;
    let best = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    Array.from(track.children).forEach((card, index) => {
      const distance = Math.abs(card.getBoundingClientRect().left - trackLeft);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    if (best !== active) setActive(best);
  };

  return (
    <div className="flex flex-col gap-8">
      {/* ── Riel de estaciones ───────────────────────────────────────────── */}
      {/*
        Va arriba del carrusel: la línea del tiempo es lo primero que se ve y
        sirve de índice para ir a un año. En cada estación el año va encima y el
        punto abajo, sobre la línea. Los años que no están activos quedan en
        gris claro para que el vigente sea el único que pesa.
      */}
      <div className="flex items-center gap-2">
      <RailArrow dir={-1} disabled={active === 0} onClick={() => go(-1)} label="Hito anterior" />
      <div
        ref={railViewportRef}
        className="min-w-0 flex-1 overflow-x-auto px-1 pt-1"
        role="region"
        aria-label={t("historia.timeline.years")}
        tabIndex={0}
      >
        {/* `justify-between`: el sobrante se reparte entre las estaciones, así el
            primer y el último punto caen justo en los bordes de la tarjeta (antes
            se apilaban a la izquierda y el último quedaba corto). Cuando el riel
            desborda —móvil— no hay sobrante y el reparto no aplica. */}
        <ol
          ref={railRef}
          className="relative flex min-w-max justify-between gap-1 pb-1"
        >
          {/* La línea va de centro a centro de las estaciones extremas (`left-14`
              y `right-14`, media estación de `w-28`). Encima, el tramo ya
              recorrido se pinta con el acento del hito vigente y se anima al
              cambiar de año: de ahí en adelante la línea queda tenue. */}
          <span
            aria-hidden
            className="absolute right-14 bottom-3.5 left-14 h-0.5 bg-border-soft"
          />
          <span
            aria-hidden
            className={cn(
              "absolute bottom-3.5 left-14 h-0.5 transition-all duration-500 ease-out motion-reduce:transition-none",
              activeMeta.dot,
            )}
            style={{
              width: `calc((100% - 7rem) * ${active / (MILESTONES.length - 1)})`,
            }}
          />
          {MILESTONES.map((item, index) => {
            const itemMeta = KIND_META[item.kind];
            const isActive = index === active;
            return (
              <li key={item.id} className="snap-center">
                <button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => select(index)}
                  className="group flex w-28 cursor-pointer flex-col items-center gap-2.5 rounded-control px-1 py-1 text-center focus-visible:outline-none"
                >
                  <span
                    className={cn(
                      "font-display text-sm font-bold transition-colors duration-200",
                      isActive
                        ? itemMeta.text
                        : "text-neutral-300 group-hover:text-neutral-600",
                    )}
                  >
                    {item.year}
                  </span>
                  {/* `scale` y no `size`: el punto conserva su centro, así todos
                      quedan clavados sobre la línea sin importar su tamaño. */}
                  <span
                    className={cn(
                      "relative z-10 size-5 rounded-full ring-4 ring-surface transition-all duration-200",
                      isActive
                        ? cn(itemMeta.dot, "scale-125")
                        : "scale-50 bg-neutral-300 group-hover:scale-75 group-hover:bg-neutral-400",
                    )}
                  />
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <RailArrow dir={1} disabled={active === MILESTONES.length - 1} onClick={() => go(1)} label="Hito siguiente" />
      </div>

      {/* ── Carrusel de tarjetas (una por vista) ─────────────────────────── */}
      {/*
        `px-14` desde `md` reserva la calle donde viven las flechas: quedan
        fuera de la tarjeta, no encima. En móvil no hay calle que reservar —la
        tarjeta ocupa el ancho completo— así que en móvil van en una fila bajo ella,
        y el riel sirve de índice.
      */}
      <div className="relative md:px-14">
        {/* `snap-x` con `snap-start` alinea cada tarjeta a la izquierda; la barra
            de scroll se oculta (se navega con riel/flechas). */}
        <div
          ref={trackRef}
          onScroll={onScroll}
          role="region"
          aria-label={t("historia.timeline.cards")}
          tabIndex={0}
          className={cn(
            "flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth py-3",
            "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          )}
        >
          {MILESTONES.map((item) => (
            <TimelineCard key={item.id} milestone={item} />
          ))}
        </div>

        {/* Flechas: a los costados en escritorio, en fila bajo la tarjeta en móvil. */}
        <div className="mt-4 flex justify-between md:contents">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={active === 0}
          aria-label="Hito anterior"
          className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-border-soft bg-surface text-neutral-600 shadow-md transition-colors duration-150 hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-40 md:absolute md:top-1/2 md:left-0 md:z-20 md:-translate-y-1/2"
        >
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={active === MILESTONES.length - 1}
          aria-label="Hito siguiente"
          className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-border-soft bg-surface text-neutral-600 shadow-md transition-colors duration-150 hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-40 md:absolute md:top-1/2 md:right-0 md:z-20 md:-translate-y-1/2"
        >
          <ChevronRight aria-hidden className="size-5" />
        </button>
        </div>
      </div>

    </div>
  );
};

/** Flecha del riel: mueve la estación activa de a una, de lado a lado. */
const RailArrow = ({ dir, disabled, onClick, label }: { dir: 1 | -1; disabled: boolean; onClick: () => void; label: string }) => {
  const Icon = dir === 1 ? ChevronRight : ChevronLeft;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex size-10 flex-none cursor-pointer items-center justify-center rounded-full border border-border-soft bg-surface text-neutral-600 transition-colors duration-150 hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Icon aria-hidden className="size-5" />
    </button>
  );
};

/** Una tarjeta del carrusel: ocupa la vista completa, de a una. */
const TimelineCard = ({ milestone }: { milestone: Milestone }) => {
  const meta = KIND_META[milestone.kind];
  const image = MILESTONE_IMAGES[milestone.id];

  return (
    <article className="w-full shrink-0 snap-start">
      <div className="grid h-full items-stretch overflow-hidden rounded-container border border-border-soft bg-surface shadow-sm md:grid-cols-2">
        {/* Texto. Todo el bloque —incluida la etiqueta— se ancla al pie de la
            tarjeta (`mt-auto`). Como en el carrusel todas las tarjetas igualan la
            altura de la más alta, el contenido de las cortas queda alineado desde
            abajo y el hueco sobrante sube arriba. La etiqueta de tipo solo se pinta
            en los hitos institucionales (`kind === "hito"`). */}
        {/* `min-w-0`: sin él la celda del grid crece hasta el contenido más ancho
            (`min-width: auto`) y la placa de cifras se salía de la tarjeta en
            móvil, donde `max-w-full` no llegaba a limitarla. */}
        <div className="relative z-10 flex min-w-0 flex-col p-7 md:p-10">
          <div className="mt-auto">
            {milestone.kind === "hito" && (
              <div className="mb-4">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-label uppercase",
                    meta.soft,
                  )}
                >
                  {meta.label}
                </span>
              </div>
            )}
            <h3 className="font-display text-xl font-bold text-balance text-neutral-900 md:text-2xl">
              {milestone.title}
            </h3>
            <span
              className={cn(
                "mt-1 block font-display text-5xl font-bold md:text-6xl",
                meta.text,
              )}
            >
              {milestone.year}
            </span>
            {milestone.place && (
              <span className="mt-2 inline-flex items-center gap-1.5 text-base font-semibold text-neutral-600">
                <MapPin aria-hidden className="size-4" />
                {milestone.place}
              </span>
            )}

            <p className="mt-5 text-base leading-7 text-neutral-600">
              {milestone.body}
            </p>

            {milestone.facts && (
              /* Móvil: tres columnas iguales; desde md, una fila que mide lo que miden sus cifras. */
              <dl className="relative z-10 mt-6 grid w-full grid-cols-3 gap-x-4 rounded-control bg-surface-alt px-6 py-4 shadow-sm md:flex md:w-max md:gap-x-10">
                {milestone.facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex flex-col items-center text-center"
                  >
                    <dt className="sr-only">{fact.label}</dt>
                    <dd
                      className={cn(
                        "font-display text-3xl font-bold",
                        meta.text,
                      )}
                    >
                      {fact.value}
                    </dd>
                    <span className="text-sm text-neutral-600">
                      {fact.label}
                    </span>
                  </div>
                ))}
              </dl>
            )}

            {milestone.note && (
              <p className="mt-5 text-base font-semibold text-pretty text-blue-900">
                {milestone.note}
              </p>
            )}
          </div>
        </div>

        {/* Imagen (slot). Recta y a sangre, como la noticia destacada del home
            (`NewsFeature`): el contenedor de la tarjeta ya redondea la esquina
            exterior. Todas las piezas —fotografías, afiches, logotipos, estampillas—
            llenan el recuadro (`cover`), sin importar el tamaño ni la proporción del
            archivo original: se escalan y se recortan por el centro hasta cubrirlo.

            `loading="eager"` a propósito: con carga diferida, las tarjetas que
            quedan fuera de la vista *horizontal* no se traen hasta que se navega
            hasta ellas, y el panel se veía vacío —un cuadro blanco— justo al
            avanzar por el riel. Son diez piezas, así que se cargan todas de una vez. */}
        <div className="relative order-first min-h-55 md:order-last md:min-h-full">
          {image?.ready ? (
            <NextImage
              src={image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              loading="eager"
              className="object-cover"
            />
          ) : (
            <ImageSlot src={image?.src} />
          )}
        </div>
      </div>
    </article>
  );
};

/**
 * Marcador del slot de imagen mientras el negocio no entrega el archivo. Muestra
 * el nombre esperado para que se sepa qué pieza va en cada hito.
 */
const ImageSlot = ({ src }: { src?: string }) => (
  <div className="flex h-full min-h-55 flex-col items-center justify-center gap-1.5 bg-surface-muted text-neutral-400">
    <span className="text-xs font-semibold tracking-label uppercase">
      Imagen
    </span>
    <span className="rounded-full bg-surface px-3 py-1 font-mono text-xs text-neutral-600">
      {src ? src.split("/").pop() : "por definir"}
    </span>
  </div>
);
