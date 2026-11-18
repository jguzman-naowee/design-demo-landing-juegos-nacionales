"use client";

import { ChevronsUpDown } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";

interface ExpandableListProps {
  /** «Lunes 15 de noviembre». */
  heading: string;
  /** Resumen bajo el encabezado, p. ej. «24 pruebas en 9 deportes». */
  summary?: string;
  expandLabel: string;
  collapseLabel: string;
  /** Sin filas no hay nada que expandir: el botón no se pinta. */
  canExpand: boolean;
  children: ReactNode;
}

/**
 * Encabezado del día con «Expandir todo». Única isla de la lista: los
 * acordeones siguen siendo `<details>` del servidor y esto solo los abre o cierra.
 */
export const ExpandableList = ({ heading, summary, expandLabel, collapseLabel, canExpand, children }: ExpandableListProps) => {
  const listId = useId();
  const list = useRef<HTMLDivElement>(null);
  const [allOpen, setAllOpen] = useState(false);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const sync = () => {
      const details = [...el.querySelectorAll("details")];
      setAllOpen(details.length > 0 && details.every((d) => d.open));
    };
    sync();
    // `toggle` no burbujea: se escucha en captura para seguir los cambios a mano.
    el.addEventListener("toggle", sync, true);
    return () => el.removeEventListener("toggle", sync, true);
  }, []);

  const toggleAll = () => {
    for (const details of list.current?.querySelectorAll("details") ?? []) details.open = !allOpen;
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div aria-live="polite">
          <h2 className="text-2xl font-bold text-ink sm:text-heading-xhuge">{heading}</h2>
          {summary && <p className="mt-1 text-sm text-neutral-600">{summary}</p>}
        </div>
        {canExpand && (
          <button
            type="button"
            onClick={toggleAll}
            aria-controls={listId}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-border-field bg-surface px-5 text-sm font-bold text-ink-soft transition-colors hover:border-brand-primary hover:text-brand-primary"
          >
            <ChevronsUpDown aria-hidden className="size-4" />
            {allOpen ? collapseLabel : expandLabel}
          </button>
        )}
      </div>
      <div id={listId} ref={list} className="flex flex-col gap-3">
        {children}
      </div>
    </div>
  );
};
