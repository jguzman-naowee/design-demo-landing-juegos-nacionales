import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/** Vocabulario de toda etiqueta de estado de la competencia. */
export type StatusTone = "live" | "scheduled" | "finished";

interface StatusPillProps {
  tone: StatusTone;
  className?: string;
  children: ReactNode;
}

const TONES: Record<StatusTone, { pill: string; dot?: string }> = {
  // Verde, sin punto: la etiqueta entera late (DC-065). Con «reducir movimiento» queda quieta.
  live: { pill: "bg-accent-green-strong text-white motion-safe:animate-pulse" },
  scheduled: { pill: "bg-brand-primary-50 text-brand-primary", dot: "bg-brand-primary" },
  // Lo terminado no compite con lo vigente: gris, sin punto.
  finished: { pill: "bg-surface-muted text-neutral-600" },
};

export const StatusPill = ({ tone, className, children }: StatusPillProps) => {
  const { pill, dot } = TONES[tone];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5",
        "text-2xs font-bold tracking-label uppercase",
        pill,
        className,
      )}
    >
      {dot && <span aria-hidden className={cn("size-1.5 rounded-full", dot)} />}
      {children}
    </span>
  );
};
