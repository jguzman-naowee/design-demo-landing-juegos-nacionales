"use client";

import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/LocaleProvider";
import type { ReactNode } from "react";

interface EmptyStateProps {
  /** Por defecto, el mensaje genérico "aún no hay contenido". */
  message?: string;
  /** Acción opcional: limpiar filtros, volver, etc. */
  action?: ReactNode;
  className?: string;
}

/**
 * Estado vacío estándar. OBLIGATORIO en todo componente que renderice datos que
 * puedan venir vacíos: grillas, listas, tablas, secciones por jornada.
 *
 * Regla completa en CLAUDE.md. Resumen: conservar el encabezado de la sección y
 * reemplazar solo el cuerpo, y diferenciar "no hay data" de "no hay resultados
 * para estos filtros".
 */
export const EmptyState = ({ message, action, className }: EmptyStateProps) => {
  const t = useT();

  return (
  <div
    className={cn(
      "flex flex-col items-center justify-center gap-4 px-6 py-12 text-center",
      className,
    )}
  >
    <p className="flex items-center gap-2 text-sm text-ink-muted">
      <Inbox aria-hidden className="size-5 flex-none" />
      {message ?? t("state.empty")}
    </p>
    {action}
  </div>
  );
};
