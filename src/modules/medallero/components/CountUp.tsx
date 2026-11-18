"use client";

import { useLayoutEffect, useRef, useState } from "react";

/**
 * Número que cuenta hasta su valor. Al cargar parte de 0; si el valor cambia
 * después (otro filtro), cuenta desde el que se veía.
 *
 * El servidor pinta el valor final, así que sin JavaScript —o con
 * `prefers-reduced-motion`— se ve la cifra de siempre y nunca un 0 engañoso. El
 * lector de pantalla recibe el valor final (`aria-label`), no los pasos.
 */
export const CountUp = ({
  value,
  delay = 0,
  duration = 1600,
}: {
  value: number;
  /** Espera antes de empezar, en ms. */
  delay?: number;
  duration?: number;
}) => {
  const [shown, setShown] = useState(value);
  const current = useRef(value);
  const first = useRef(true);

  useLayoutEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const from = first.current ? 0 : current.current;
    const wait = first.current ? delay : 0;
    first.current = false;

    if (reduced || from === value) {
      current.current = value;
      setShown(value);
      return;
    }

    // Antes de pintar: evita un parpadeo del valor final antes del 0.
    current.current = from;
    setShown(from);

    let frame = 0;
    const timer = setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - start) / duration, 1);
        // Frena al final (ease-out cúbico): los últimos números se leen.
        const eased = 1 - (1 - t) ** 4;
        current.current = Math.round(from + (value - from) * eased);
        setShown(current.current);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, wait);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [value, delay, duration]);

  return <span aria-label={String(value)}>{shown}</span>;
};
