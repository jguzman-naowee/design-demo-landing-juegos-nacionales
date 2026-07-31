"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Remate superior del footer, animado.
 *
 * Empieza como un bloque plano y, al entrar el footer en pantalla, se plisa en
 * cascada hasta las tres franjas del diseño. Ocurre UNA vez: al revelarse deja de
 * observarse y no vuelve al estado plano.
 *
 * Cada capa es un tejado con el vértice en el centro y su arista a una altura
 * distinta; se pintan de la más clara a la más oscura, así que de cada una queda
 * visible solo la banda que la siguiente no tapa. Las alturas son las de los SVG
 * del diseño (`public/Media/Layouts`), medidas en el borde de su caja de 126px,
 * pero la forma se genera simétrica: los archivos traen el borde derecho plano y
 * eso desplazaba el vértice.
 *
 * Lo que anima es el propio `clip-path`: la arista de cada tejado baja desde el
 * borde recto hasta su altura final. Eso obliga a Chrome a rasterizar el borde
 * diagonal en cada fotograma y por eso titila una hairline durante la
 * transición; se mitiga con `will-change` (la capa se promociona una vez, en vez
 * de renegociarse en cada frame) y sacando el canto inferior fuera de la vista.
 * Firefox no lo muestra.
 *
 * Decoración pura: `aria-hidden`.
 */

/** Alto de la caja del remate, en px, del que se derivan los porcentajes. */
const RIDGE_HEIGHT = 126;

/**
 * Tejado cuya arista está a `edge` px del techo de la caja. Con `edge = 0` es un
 * borde recto: ese es el estado inicial. Los cinco vértices van siempre en el
 * mismo orden, que es lo que permite interpolar entre estados.
 */
const roof = (edge: number) => {
  const y = ((edge / RIDGE_HEIGHT) * 100).toFixed(2);
  return `polygon(0% ${y}%, 50% 0%, 100% ${y}%, 100% 100%, 0% 100%)`;
};

const FLAT = roof(0);

interface Layer {
  /** Token de color de la capa. */
  color: string;
  /** Altura de su arista en el borde, en px de la caja de 126. */
  edge: number;
}

const LAYERS: Layer[] = [
  { color: "var(--color-footer-ridge-light)", edge: 0 },
  { color: "var(--color-footer-ridge-mid)", edge: 29 },
  { color: "var(--color-footer-ridge-dark)", edge: 57 },
  { color: "var(--color-footer-surface)", edge: 95 },
];

/** Separación entre la primera capa y la segunda, en ms. */
const FIRST_GAP = 170;

/**
 * Cuánto se acorta cada separación respecto a la anterior. La cascada acelera: la
 * primera franja se hace esperar y las siguientes se van encimando, que es lo que
 * hace que el gesto se lea como un plisado y no como cuatro animaciones sueltas.
 */
const DECAY = 0.55;

/**
 * Retardo acumulado de cada capa. La de encima entra primero —índice más alto—
 * para que cada franja asome por debajo de la anterior.
 */
const delayOf = (index: number) => {
  const step = LAYERS.length - 1 - index;
  let delay = 0;
  let gap = FIRST_GAP;

  for (let i = 0; i < step; i += 1) {
    delay += gap;
    gap *= DECAY;
  }

  return Math.round(delay);
};

export const FooterRidge = ({ className }: { className?: string }) => {
  const root = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const node = root.current;
    if (!node) return;

    // Con `prefers-reduced-motion` no hace falta rama aparte: `globals.css`
    // anula la duración de las transiciones, así que el remate salta al estado
    // final en vez de animarse.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setRevealed(true);
        // Una sola vez.
        observer.disconnect();
      },
      // Arranca cuando falta poco para que el footer entre en pantalla.
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={root}
      aria-hidden
      // Fondo del color de la franja clara: la capa de arriba arranca justo en el
      // borde y, al redondear al píxel, dejaba asomar el negro del footer como una
      // línea. Pintando la caja de ese mismo gris, cualquier resto es invisible.
      // Sin `overflow-hidden`: recortaría la holgura inferior de las capas.
      className={cn(
        "h-16 w-full bg-footer-ridge-light md:h-[126px]",
        className,
      )}
    >
      {LAYERS.map((layer, index) => (
        <div
          key={layer.color}
          style={{
            background: layer.color,
            clipPath: revealed ? roof(layer.edge) : FLAT,
            transitionDelay: `${delayOf(index)}ms`,
            willChange: "clip-path",
          }}
          className={cn(
            // 8px de holgura por debajo, ya sobre el negro del footer: saca el
            // canto inferior del recorte fuera de la vista.
            "absolute inset-x-0 top-0 -bottom-2",
            // Curva de salida marcada: entra rápido y asienta despacio, que es
            // lo que hace legible una cascada de cuatro tiempos.
            "transition-[clip-path] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]",
          )}
        />
      ))}
    </div>
  );
};
