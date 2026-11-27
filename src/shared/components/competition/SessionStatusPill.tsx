"use client";

import { CalendarDays, CircleCheck } from "lucide-react";
import { StatusPill } from "@/shared/components/StatusPill";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import type { SessionStatus } from "@/modules/competition/types";

/** Traduce el estado de una sesión a su etiqueta. Un solo sitio para los tres. */
export const SessionStatusPill = ({
  status,
  className,
}: {
  status: SessionStatus;
  className?: string;
}) => {
  const t = useT();
  return (
    <StatusPill tone={status} className={cn("text-xs", className)}>
      {t(`competition.status.${status}`)}
    </StatusPill>
  );
};

/** Estado en la fila, como en CO: texto con ícono; solo «En juego» va en píldora verde. */
export const SessionStatusLabel = ({ status }: { status: SessionStatus }) => {
  const t = useT();
  if (status === "live") return <SessionStatusPill status="live" />;
  const Icon = status === "finished" ? CircleCheck : CalendarDays;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-neutral-600">
      <span className="hidden sm:inline">{t(`competition.status.${status}`)}</span>
      <span className="sr-only sm:hidden">{t(`competition.status.${status}`)}</span>
      <Icon aria-hidden className={status === "finished" ? "size-4 text-success" : "size-4"} />
    </span>
  );
};
