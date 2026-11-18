import { cn } from "@/lib/utils";
import type { MedalType } from "../types";

/**
 * Color de cada medalla con los tokens del sitio: oro y bronce salen de los
 * acentos, la plata del neutro. Nunca es lo único que informa: el nombre de la
 * medalla siempre va en texto (visible o `sr-only`).
 */
const TONES: Record<MedalType, string> = {
  gold: "bg-accent-yellow",
  silver: "bg-neutral-300",
  bronze: "bg-accent-orange-strong",
};

export const MedalDot = ({
  type,
  className,
}: {
  type: MedalType;
  className?: string;
}) => (
  <span
    aria-hidden
    className={cn(
      "inline-block size-3.5 flex-none rounded-full ring-1 ring-black/10",
      TONES[type],
      className,
    )}
  />
);
