"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Barra pegada bajo el header que gana sombra cuando el contenido pasa por
 * detrás. Un centinela de 1px marca el punto en que se pega.
 */
export const StickyBar = ({ children, className }: { children: ReactNode; className?: string }) => {
  const sentinel = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    // Alto del header ya compacto (4.5rem), como en la tira de días.
    const header = 72;
    const root = document.documentElement;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const next = !entry.isIntersecting && entry.boundingClientRect.top < header;
        setStuck(next);
        // El header se quita la sombra: la lleva la barra pegada (DC-083).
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
      <div ref={sentinel} aria-hidden className="-mb-px h-px" />
      <div
        className={cn(
          "sticky top-header z-20 transition-shadow duration-200",
          // `clip-path` deja pasar la sombra solo por abajo: los lados y el borde superior se recortan.
          stuck && "shadow-[0_8px_16px_-8px_rgba(40,40,52,0.22)] [clip-path:inset(0_0_-24px_0)]",
          className,
        )}
      >
        {children}
      </div>
    </>
  );
};
