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
    // Se mide el header real, como en la tira de días: si cambia de alto, el umbral lo sigue.
    const header = document.querySelector("body header")?.getBoundingClientRect().height ?? 0;
    const observer = new IntersectionObserver(
      ([entry]) => setStuck(!entry.isIntersecting && entry.boundingClientRect.top < header),
      { rootMargin: `-${Math.round(header)}px 0px 0px 0px` },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={sentinel} aria-hidden className="-mb-px h-px" />
      <div
        className={cn(
          "sticky top-header z-20 transition-shadow duration-200",
          stuck && "shadow-[0_8px_16px_-8px_rgba(40,40,52,0.22)]",
          className,
        )}
      >
        {children}
      </div>
    </>
  );
};
