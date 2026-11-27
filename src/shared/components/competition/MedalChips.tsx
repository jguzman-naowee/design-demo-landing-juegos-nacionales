"use client";

import { cn } from "@/lib/utils";
import { useT } from "@/i18n/LocaleProvider";
import type { MedalCount } from "@/modules/competition/selectors";
import { Medal } from "./Medal";

/** Medalla y cuenta; el nombre del metal va solo como etiqueta accesible. Sin medallas no pinta nada. */
export const MedalChips = ({ count, className, large }: { count: MedalCount; className?: string; large?: boolean }) => {
  const t = useT();
  return (["gold", "silver", "bronze"] as const)
    .filter((type) => count[type] > 0)
    .map((type) => (
      <span
        key={type}
        role="img"
        aria-label={t(`competition.medal.${type}`, { count: count[type] })}
        className={cn("inline-flex items-center gap-1.5 py-0.5 pr-1.5 pl-0.5 font-extrabold text-ink tabular-nums", large ? "gap-2 text-2xl" : "text-xs", className)}
      >
        {/* Solo icono y cuenta; el metal lo nombra el aria-label del chip. */}
        <Medal type={type} size={large ? 36 : 18} label="" />
        <span aria-hidden>{count[type]}</span>
      </span>
    ));
};
