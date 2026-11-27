"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface ScrollRegionProps {
  /** Nombre de la región: sin él, quien navega con teclado o lector no sabe qué está desplazando. */
  label: string;
  children: ReactNode;
  /** Va en el marco (borde, radio, fondo). */
  className?: string;
  /** Va en el elemento que desplaza. */
  scrollerClassName?: string;
}

/**
 * Contenedor con scroll horizontal: región enfocable y etiquetada, `relative` (los `sr-only` de dentro no deben
 * ensanchar la página) y sombra en el borde que aún tiene recorrido.
 */
export const ScrollRegion = ({
  label,
  children,
  className,
  scrollerClassName,
}: ScrollRegionProps) => {
  const own = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  useEffect(() => {
    const el = own.current;
    if (!el) return;
    const update = () =>
      setEdges({
        start: el.scrollLeft > 1,
        end: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  const shade =
    "pointer-events-none absolute inset-y-0 z-30 w-5 from-ink/20 to-transparent transition-opacity motion-reduce:transition-none";
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div
        ref={own}
        role="region"
        aria-label={label}
        tabIndex={0}
        className={cn("relative overflow-x-auto", scrollerClassName)}
      >
        {children}
      </div>
      <span
        aria-hidden
        className={cn(
          shade,
          "left-0 bg-linear-to-r",
          edges.start ? "opacity-100" : "opacity-0",
        )}
      />
      <span
        aria-hidden
        className={cn(
          shade,
          "right-0 bg-linear-to-l",
          edges.end ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
};
