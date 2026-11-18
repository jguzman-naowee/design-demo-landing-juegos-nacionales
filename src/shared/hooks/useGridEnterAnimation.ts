"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

const ENTER_MS = 600;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const STAGGER_MS = 30;
/** Tope del retardo escalonado: con 52 elementos, el último no puede esperar un segundo. */
const MAX_STAGGER_MS = 400;

/**
 * Anima una rejilla cuando cambian los elementos que muestra: TODOS sus hijos
 * hacen la misma entrada —fundido con un ligero zoom, en cascada— tanto los que
 * ya estaban como los que aparecen. Una sola animación para todos evita que
 * unos se deslicen y otros se fundan a la vez.
 *
 * Cada hijo directo del contenedor lleva `data-grid-item`. `signature` es lo que
 * cambia cuando la lista cambia (los ids unidos): el efecto solo corre entonces,
 * así que girar una tarjeta o pasar el cursor no lo dispara. La primera
 * pintura tampoco anima: la página ya trae las tarjetas.
 *
 * Con `prefers-reduced-motion` no anima nada.
 */
export const useGridEnterAnimation = (
  container: RefObject<HTMLElement | null>,
  signature: string,
) => {
  const previous = useRef<string | null>(null);

  useLayoutEffect(() => {
    const root = container.current;
    const first = previous.current === null;
    const changed = previous.current !== signature;
    previous.current = signature;

    if (
      !root ||
      first ||
      !changed ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    root
      .querySelectorAll<HTMLElement>(":scope > [data-grid-item]")
      .forEach((item, index) => {
        item.animate(
          [
            { opacity: 0, transform: "scale(0.9)" },
            { opacity: 1, transform: "scale(1)" },
          ],
          {
            duration: ENTER_MS,
            easing: EASE,
            delay: Math.min(index * STAGGER_MS, MAX_STAGGER_MS),
            // Sin esto el elemento se vería entero durante el retardo.
            fill: "backwards",
          },
        );
      });
  }, [container, signature]);
};
