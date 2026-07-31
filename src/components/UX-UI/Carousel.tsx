"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CarouselProps {
  /** Una entrada por diapositiva. El ancho lo fija cada diapositiva. */
  slides: ReactNode[];
  /** Nombre del carrusel para lectores de pantalla. */
  label: string;
  className?: string;
}

/** Tamaño del punto según su distancia a la diapositiva activa. */
const dotSize = (distance: number) => {
  if (distance === 0) return "h-2 w-6 bg-neutral-900";
  if (distance === 1) return "size-2 bg-glass-default";
  if (distance === 2) return "size-1.5 bg-glass-default";
  return "size-1 bg-glass-default";
};

/**
 * Carrusel horizontal con scroll nativo.
 *
 * El desplazamiento es `overflow-x` con `scroll-snap`, no un `transform`
 * controlado por estado: así funciona con gesto táctil, rueda del ratón, barra
 * de scroll y teclado sin escribir nada de eso a mano, y sigue funcionando si el
 * JS no llega a cargar. Los botones y los puntos son ayudas encima de ese
 * scroll, no la mecánica.
 *
 * El índice activo se lee del scroll (`scrollLeft` contra el ancho de una
 * diapositiva) solo para pintar los puntos.
 */
export const Carousel = ({ slides, label, className }: CarouselProps) => {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const node = track.current;
    if (!node) return;

    const onScroll = () => {
      const slide = node.firstElementChild as HTMLElement | null;
      if (!slide) return;
      // `offsetWidth` de una diapositiva + el hueco entre dos.
      const step = slide.offsetWidth + gapOf(node);
      setActive(Math.round(node.scrollLeft / step));
    };

    onScroll();
    node.addEventListener("scroll", onScroll, { passive: true });
    return () => node.removeEventListener("scroll", onScroll);
  }, []);

  const scrollBySlide = (direction: -1 | 1) => {
    const node = track.current;
    const slide = node?.firstElementChild as HTMLElement | null;
    if (!node || !slide) return;
    node.scrollBy({
      left: direction * (slide.offsetWidth + gapOf(node)),
      behavior: "smooth",
    });
  };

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
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((slide, index) => (
            <li
              // El orden es la identidad: son posiciones de un carrusel, no
              // registros con id propio.
              key={index}
              className="shrink-0 snap-start"
              aria-label={`${index + 1} de ${slides.length}`}
            >
              {slide}
            </li>
          ))}
        </ul>

        <CarouselControl
          direction="prev"
          onClick={() => scrollBySlide(-1)}
          className="left-2"
        />
        <CarouselControl
          direction="next"
          onClick={() => scrollBySlide(1)}
          className="right-2"
        />
      </div>

      {/*
        Indicador de posición, no control: no es interactivo, así que va oculto
        para lectores de pantalla — la posición ya la anuncia cada diapositiva.
      */}
      <div
        aria-hidden
        className="flex items-center gap-2 rounded-full border border-white/30 bg-white/40 px-2 py-1.5 backdrop-blur-[8px]"
      >
        {slides.map((_, index) => (
          <span
            key={index}
            className={cn(
              "rounded-full transition-all duration-200",
              dotSize(Math.abs(index - active)),
            )}
          />
        ))}
      </div>
    </div>
  );
};

/** Hueco real entre diapositivas, leído del estilo aplicado. */
const gapOf = (track: HTMLElement) =>
  Number.parseFloat(getComputedStyle(track).columnGap) || 0;

interface CarouselControlProps {
  direction: "prev" | "next";
  onClick: () => void;
  className?: string;
}

const CarouselControl = ({
  direction,
  onClick,
  className,
}: CarouselControlProps) => {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "prev" ? "Anterior" : "Siguiente"}
      className={cn(
        "absolute top-1/2 flex size-8 -translate-y-1/2 items-center justify-center",
        "rounded-lg bg-surface text-neutral-900 shadow-[0_1px_4px_rgba(40,40,52,0.2)]",
        "transition-colors duration-150 hover:bg-surface-alt",
        className,
      )}
    >
      <Icon aria-hidden className="size-4" />
    </button>
  );
};
