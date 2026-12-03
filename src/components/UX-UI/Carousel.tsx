"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/LocaleProvider";

interface CarouselProps {
  /** Una entrada por diapositiva. El ancho lo fija cada diapositiva. */
  slides: ReactNode[];
  /** Nombre del carrusel para lectores de pantalla. */
  label: string;
  className?: string;
  /** Primera y última foto alineadas con el contenido del sitio; el carril sigue a sangre. */
  aligned?: boolean;
}

/** Tamaño del punto según su distancia a la diapositiva activa. La zona de toque es el botón. */
const dotSize = (distance: number) => {
  if (distance === 0) return "h-2 w-6 bg-neutral-900";
  if (distance === 1) return "size-2 bg-glass-default";
  if (distance === 2) return "size-1.5 bg-glass-default";
  return "size-1 bg-glass-default";
};

/**
 * Estado medido del carril.
 *
 * `positions` NO es el número de diapositivas: es cuántas posiciones de scroll
 * distintas se pueden alcanzar. En una pantalla ancha caben varias diapositivas a
 * la vez, así que el carril se queda sin recorrido antes de llegar a la última.
 * Pintar un punto por diapositiva prometía posiciones a las que no se puede ir —el
 * indicador anunciaba más contenido del que hay— y dejaba puntos que no se
 * encendían nunca.
 */
interface Metrics {
  active: number;
  positions: number;
}

/**
 * Carrusel horizontal con scroll nativo.
 *
 * El desplazamiento es `overflow-x` con `scroll-snap`, no un `transform`
 * controlado por estado: así funciona con gesto táctil, rueda del ratón, barra
 * de scroll y teclado sin escribir nada de eso a mano, y sigue funcionando si el
 * JS no llega a cargar. Los botones y los puntos son ayudas encima de ese
 * scroll, no la mecánica.
 *
 * Las medidas se leen del propio carril, no de `slides.length`: el ancho de una
 * diapositiva y el hueco entre dos los decide quien la pinta, y el recorrido
 * disponible depende del ancho de la ventana.
 */
export const Carousel = ({
  slides,
  label,
  className,
  aligned,
}: CarouselProps) => {
  const t = useT();
  const track = useRef<HTMLUListElement>(null);
  // Se parte de una posición por diapositiva y la medición lo corrige al montar.
  // No se parte de 1: en el servidor no hay anchos que medir, y arrancar sin
  // posiciones dejaba la primera pintura sin flechas ni indicador —que entraban al
  // hidratar, moviendo la página— y sin ningún control si el JS no llega.
  const [{ active, positions }, setMetrics] = useState<Metrics>({
    active: 0,
    positions: slides.length,
  });

  useEffect(() => {
    const node = track.current;
    if (!node) return;

    const measure = () => {
      const step = stepOf(node);
      if (!step) return;

      // Recorrido que queda por delante, y las posiciones que hacen falta para
      // cubrirlo. Se redondea hacia arriba: el último tramo casi nunca mide un paso
      // entero —lo normal es que sobre un trozo de diapositiva— y con `floor` ese
      // resto no contaba como posición. Con seis fotos y una asomando, el carrusel
      // se declaraba sin recorrido y escondía sus propios controles.
      const travel = node.scrollWidth - node.clientWidth;
      const reachable = travel <= 1 ? 1 : Math.ceil(travel / step) + 1;

      // Al final del recorrido no se compara por paso: la última posición es el
      // tope del carril, que no cae en un múltiplo del paso.
      const atEnd = node.scrollLeft >= travel - 1;

      setMetrics({
        active: atEnd
          ? reachable - 1
          : Math.min(Math.round(node.scrollLeft / step), reachable - 1),
        positions: reachable,
      });
    };

    measure();
    node.addEventListener("scroll", measure, { passive: true });

    // El recorrido depende del ancho visible: al redimensionar cambia cuántas
    // diapositivas caben y, con ello, cuántas posiciones hay.
    const observer = new ResizeObserver(measure);
    observer.observe(node);

    return () => {
      node.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, []);

  const scrollBySlide = (direction: -1 | 1) => {
    const node = track.current;
    const step = node && stepOf(node);
    if (!node || !step) return;
    node.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const scrollToPosition = (index: number) => {
    const node = track.current;
    const step = node && stepOf(node);
    if (!node || !step) return;
    node.scrollTo({ left: index * step, behavior: "smooth" });
  };

  /* Sin recorrido no hay nada que controlar: las flechas y el indicador se van en
     vez de quedarse como adornos inertes. */
  const scrollable = positions > 1;

  return (
    <div
      role="group"
      aria-roledescription="carrusel"
      aria-label={label}
      className={cn("flex flex-col items-center gap-3", className)}
    >
      <div className="relative w-full">
        <ul
          ref={track}
          // px/scroll-px de 40px: el margen sigue al contenido, así el borde derecho solo se ve al llegar a la última.
          // Foco y nombre: sin ellos quien navega con teclado no puede desplazar el carril.
          tabIndex={0}
          aria-label={t("carousel.track", { label })}
          className={cn(
            "flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            // Con `aligned` el margen es el del contenido del sitio (Container): px-5 / md:px-8 más lo que sobra a cada lado.
            aligned
              ? "[--g:1.25rem] md:[--g:2rem] px-[max(var(--g),calc((100%-var(--container-site))/2+var(--g)))] scroll-px-[max(var(--g),calc((100%-var(--container-site))/2+var(--g)))]"
              : "px-10 scroll-px-10",
          )}
        >
          {slides.map((slide, index) => (
            <li
              // El orden es la identidad: son posiciones de un carrusel, no
              // registros con id propio.
              key={index}
              // La última ancla por su borde derecho, no por el izquierdo. Con
              // `snap-mandatory` el carril tiene que descansar sobre un anclaje, y
              // los de `snap-start` caen en múltiplos del paso: el tope del carril
              // —donde asoma el resto de la última diapositiva— no era ninguno, así
              // que el navegador devolvía el scroll al anclaje anterior y ese trozo
              // no había forma de verlo.
              className="shrink-0 snap-start last:snap-end"
              aria-label={t("carousel.slide", {
                index: index + 1,
                total: slides.length,
              })}
            >
              {slide}
            </li>
          ))}
        </ul>

        {scrollable && (
          <>
            <CarouselControl
              direction="prev"
              onClick={() => scrollBySlide(-1)}
              disabled={active === 0}
              className="left-2"
            />
            <CarouselControl
              direction="next"
              onClick={() => scrollBySlide(1)}
              disabled={active >= positions - 1}
              className="right-2"
            />
          </>
        )}
      </div>

      {/* Un control por posición alcanzable, no por diapositiva. */}
      {scrollable && (
        <div className="flex items-center rounded-full border border-white/30 bg-white/40 px-1 py-0.5 backdrop-blur-[8px]">
          {Array.from({ length: positions }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => scrollToPosition(index)}
              aria-label={t("carousel.goTo", {
                index: index + 1,
                total: positions,
              })}
              aria-current={index === active || undefined}
              // 44 × 44 de toque (resp-obj-tactiles-deporte) sin ensanchar la pastilla: el ::after se solapa con el vecino.
              className="relative flex h-11 min-w-6 cursor-pointer items-center justify-center after:absolute after:inset-y-0 after:-inset-x-2.5 after:content-['']"
            >
              <span
                aria-hidden
                className={cn(
                  "rounded-full transition-all duration-200",
                  dotSize(Math.abs(index - active)),
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/** Paso del carril: ancho de una diapositiva más el hueco hasta la siguiente. */
const stepOf = (track: HTMLElement) => {
  const slide = track.firstElementChild as HTMLElement | null;
  if (!slide) return 0;
  return slide.offsetWidth + gapOf(track);
};

/** Hueco real entre diapositivas, leído del estilo aplicado. */
const gapOf = (track: HTMLElement) =>
  Number.parseFloat(getComputedStyle(track).columnGap) || 0;

interface CarouselControlProps {
  direction: "prev" | "next";
  onClick: () => void;
  /** En el extremo del recorrido. Sigue visible: si desaparece, la otra flecha
   *  cambia de sitio y el par deja de ser un punto de referencia estable. */
  disabled?: boolean;
  className?: string;
}

const CarouselControl = ({
  direction,
  onClick,
  disabled,
  className,
}: CarouselControlProps) => {
  const t = useT();
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={t(
        direction === "prev" ? "carousel.previous" : "carousel.next",
      )}
      className={cn(
        "absolute top-1/2 flex size-11 -translate-y-1/2 items-center justify-center",
        "rounded-lg bg-surface text-neutral-900 shadow-[0_1px_4px_rgba(40,40,52,0.2)]",
        "transition-[background-color,opacity] duration-150",
        "not-disabled:cursor-pointer not-disabled:hover:bg-surface-alt",
        // Más tenue pero legible: a 40% se perdía contra la foto.
        "disabled:opacity-60",
        className,
      )}
    >
      <Icon aria-hidden className="size-5" />
    </button>
  );
};
