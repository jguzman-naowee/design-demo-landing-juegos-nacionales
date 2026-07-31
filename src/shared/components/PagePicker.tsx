"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface PagePickerProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
}

/**
 * Paginador compacto: "Página [n] de N" con flechas.
 *
 * Distinto de `Pagination`, que pinta la lista de números y es un Server
 * Component de enlaces. Este se usa cuando el listado ya tiene filtros de
 * cliente: comparte con ellos el mismo mecanismo de URL y cabe en la barra de
 * filtros. Con muchas páginas también es mejor UX — se salta a la 37 escribiendo
 * en vez de paginando.
 *
 * El campo se confirma con Enter o al perder el foco, no en cada tecla: escribir
 * "12" pasaría por la página 1 y pediría datos de más.
 */
export const PagePicker = ({
  page,
  totalPages,
  onChange,
  className,
}: PagePickerProps) => {
  const [draft, setDraft] = useState(String(page));
  const [syncedPage, setSyncedPage] = useState(page);

  // La página cambia también desde fuera (las flechas, o un filtro que vuelve a
  // la 1). El ajuste va en el render y no en un efecto: así el input nunca se
  // pinta un fotograma con el número viejo.
  if (page !== syncedPage) {
    setSyncedPage(page);
    setDraft(String(page));
  }

  const commit = () => {
    const parsed = Number(draft);
    if (!Number.isFinite(parsed)) {
      setDraft(String(page));
      return;
    }
    // Acotar en vez de rechazar: pedir la 999 de 50 lleva a la última.
    const target = Math.min(Math.max(Math.trunc(parsed), 1), totalPages);
    setDraft(String(target));
    if (target !== page) onChange(target);
  };

  return (
    <div className={cn("flex items-center gap-5", className)}>
      <div className="flex items-center gap-1.5">
        <label
          htmlFor="page-picker"
          className="text-xs leading-4 text-neutral-600"
        >
          Página
        </label>

        <input
          id="page-picker"
          // `inputMode` numérico sin `type="number"`: evita la rueda del ratón
          // cambiando de página por accidente y las flechas del navegador.
          inputMode="numeric"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commit();
            }
          }}
          className="h-8 w-12 rounded-lg border border-border-field bg-surface px-1.5 text-center text-xs leading-4 text-neutral-900 outline-none focus:border-neutral-900"
        />

        <p className="flex items-center gap-1.5 text-xs leading-4 text-neutral-600">
          de <span className="font-semibold">{totalPages}</span>
        </p>
      </div>

      <div className="flex items-center gap-2">
        <PageArrow
          direction="prev"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        />
        <PageArrow
          direction="next"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        />
      </div>
    </div>
  );
};

interface PageArrowProps {
  direction: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}

const PageArrow = ({ direction, disabled, onClick }: PageArrowProps) => {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "prev" ? "Página anterior" : "Página siguiente"}
      className={cn(
        "flex size-8 items-center justify-center rounded-lg text-neutral-900",
        "transition-colors duration-150 hover:bg-surface-muted",
        "disabled:pointer-events-none disabled:opacity-40",
      )}
    >
      <Icon aria-hidden className="size-4" />
    </button>
  );
};
