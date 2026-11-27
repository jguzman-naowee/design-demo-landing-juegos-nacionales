"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Carril de las pestañas: centra la activa al montar y al cambiar. Mueve `scrollLeft`
 * y no `scrollIntoView`, que también desplazaría la ventana y deshace `scroll={false}`.
 */
export const TabsScroller = ({ children }: { children: ReactNode }) => {
  const list = useRef<HTMLUListElement>(null);
  const shown = useRef<string | null>(null);

  useEffect(() => {
    const node = list.current;
    const active = node?.querySelector<HTMLElement>('[aria-current="page"]');
    const href = active?.getAttribute("href") ?? null;
    // Solo al cambiar la activa: no pelear con quien desplaza el carril a mano.
    if (!node || !active || href === shown.current) return;
    shown.current = href;

    const offset =
      active.getBoundingClientRect().left -
      node.getBoundingClientRect().left +
      node.scrollLeft;
    node.scrollLeft = Math.max(0, offset - (node.clientWidth - active.offsetWidth) / 2);
  });

  return (
    <ul
      ref={list}
      className="no-scrollbar scroll-shadow-x flex items-end gap-0 overflow-x-auto whitespace-nowrap"
    >
      {children}
    </ul>
  );
};
