"use client";

import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

interface ScrollRegionProps {
  /** Nombre de la región: sin él, quien navega con teclado o lector no sabe qué está desplazando. */
  label: string;
  children: ReactNode;
  /** Va en el marco (borde, radio, fondo). */
  className?: string;
  /** Va en el elemento que desplaza. */
  scrollerClassName?: string;
  /** Se recorre arrastrando con el mouse (mano y puño) y con flechas, Inicio y Fin. */
  pan?: boolean;
}

// Teclas que mueven en horizontal; arriba/abajo siguen moviendo la página entre filas.
const STEP_KEYS = new Set(["ArrowLeft", "ArrowRight", "Home", "End"]);

/**
 * Contenedor con scroll horizontal: región enfocable y etiquetada, `relative` (los `sr-only` de dentro no deben
 * ensanchar la página) y sombra en el borde que aún tiene recorrido.
 */
export const ScrollRegion = ({
  label,
  children,
  className,
  scrollerClassName,
  pan = false,
}: ScrollRegionProps) => {
  const own = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  // Tras arrastrar se traga el clic que suelta el botón: si no, soltar sobre una barra la abriría.
  const swallowClick = useRef(false);
  const [edges, setEdges] = useState({ start: false, end: false });
  const [grabbing, setGrabbing] = useState(false);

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

  const overflows = edges.start || edges.end;

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    swallowClick.current = false;
    if (!pan || event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft, moved: false };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current) return;
    const dx = event.clientX - current.x;
    // Umbral de 5 px: un clic con pulso tembloroso sigue siendo un clic.
    if (!current.moved) {
      if (Math.abs(dx) < 5) return;
      current.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setGrabbing(true);
    }
    event.currentTarget.scrollLeft = current.left - dx;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    drag.current = null;
    if (!current?.moved) return;
    swallowClick.current = true;
    setGrabbing(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!swallowClick.current) return;
    swallowClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const el = own.current;
    if (!pan || !el || !STEP_KEYS.has(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
    if ((event.target as HTMLElement).closest("input, select, textarea")) return;
    event.preventDefault();
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (event.key === "Home") return el.scrollTo({ left: 0, behavior });
    if (event.key === "End") return el.scrollTo({ left: el.scrollWidth, behavior });
    // Un cuarto de la vista por flecha; con Mayús, la vista entera.
    const step = event.shiftKey ? el.clientWidth : el.clientWidth / 4;
    el.scrollBy({ left: event.key === "ArrowLeft" ? -step : step, behavior });
  };

  const shade =
    "pointer-events-none absolute inset-y-0 z-30 w-5 from-ink/10 to-transparent transition-opacity motion-reduce:transition-none";
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div
        ref={own}
        role="region"
        aria-label={label}
        tabIndex={0}
        onPointerDown={pan ? onPointerDown : undefined}
        onPointerMove={pan ? onPointerMove : undefined}
        onPointerUp={pan ? endDrag : undefined}
        onPointerCancel={pan ? endDrag : undefined}
        onClickCapture={pan ? onClickCapture : undefined}
        onKeyDown={pan ? onKeyDown : undefined}
        onDragStart={pan ? (event) => event.preventDefault() : undefined}
        className={cn(
          "relative overflow-x-auto",
          pan && "select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-primary",
          pan && overflows && (grabbing ? "cursor-grabbing [&_*]:cursor-grabbing" : "cursor-grab"),
          scrollerClassName,
        )}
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
