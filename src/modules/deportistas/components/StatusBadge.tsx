import { cn } from "@/lib/utils";
import type { SessionStatus } from "@/modules/competition/types";

/**
 * Etiqueta de estado con la forma del `NwtBadge` del SDK de Naowee: píldora de
 * 12px con viñeta, borde del color del tema y fondo tintado (`quiet`). El color
 * es el de las alertas, según el estado:
 *
 * - Terminada → éxito (verde).
 * - En juego → advertencia (ámbar): está pasando y el resultado puede cambiar.
 * - Programada → neutro: no hay token de «info» en la landing.
 */
const TONE: Record<SessionStatus, string> = {
  finished: "border-success/30 bg-success-50 text-success",
  live: "border-warning/30 bg-warning-50 text-warning",
  scheduled: "border-border-soft bg-surface-alt text-ink-soft",
};

export const StatusBadge = ({
  status,
  children,
}: {
  status: SessionStatus;
  children: string;
}) => (
  <span
    role="status"
    className={cn(
      "inline-flex items-center gap-1 rounded-xl border px-3 py-1 text-xs leading-3.5 font-medium",
      TONE[status],
    )}
  >
    <span aria-hidden className="size-1.5 rounded-full bg-current" />
    {children}
  </span>
);
