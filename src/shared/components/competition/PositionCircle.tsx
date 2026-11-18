"use client";

import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { Medal, MEDAL_BY_POSITION } from "./Medal";

interface PositionCircleProps {
  position: number;
  size?: "sm" | "md";
  /** Solo donde la posición da medalla (final con medallas): un 1.º de serie no es oro. */
  medals?: boolean;
}

export const PositionCircle = ({ position, size = "md", medals = false }: PositionCircleProps) => {
  const t = useT();
  const medal = medals ? MEDAL_BY_POSITION[position] : undefined;
  if (medal) {
    const label = `${t("competition.position", { position })} · ${t(`competition.medalName.${medal}`)}`;
    return <Medal type={medal} variant="position" size={size === "sm" ? 20 : 28} label={label} className="shrink-0" />;
  }
  // El hueco mide lo que la medalla: así los nombres no se corren entre filas con y sin medalla.
  return (
    <span className={cn("flex shrink-0 justify-center", size === "sm" ? "w-5" : "w-7")}>
      <span
        className={cn(
          "flex items-center justify-center rounded-full bg-surface-muted font-bold text-ink-soft",
          size === "sm" ? "size-5 text-2xs" : "size-6 text-xs",
        )}
      >
        {position}
      </span>
    </span>
  );
};
