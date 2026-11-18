import Image from "next/image";
import { publicPath } from "@/lib/publicPath";
import { cn } from "@/lib/utils";
import type { MedalType } from "@/modules/competition/types";

// Un solo juego de SVG para toda la landing: el de `medallero/MedalIcon` (icono-*, podio-*).
const NAME: Record<MedalType, string> = { gold: "oro", silver: "plata", bronze: "bronce" };
const POSITION: Record<MedalType, number> = { gold: 1, silver: 2, bronze: 3 };

// Proporciones de los viewBox: 112×106 sin cinta; 120×134 con cinta y sombra.
const RATIO = { plain: 106 / 112, position: 106 / 112, podium: 134 / 120 };

interface MedalProps {
  type: MedalType;
  /** plain: sin cinta · position: con el puesto encima · podium: con cinta y número. */
  variant?: keyof typeof RATIO;
  /** Ancho en px. */
  size?: number;
  /** Nombre accesible; vacío cuando el texto de al lado ya dice el metal. */
  label: string;
  className?: string;
}

export const Medal = ({ type, variant = "plain", size = 24, label, className }: MedalProps) => {
  const image = (
    <Image
      src={publicPath(`/images/medallas/${variant === "podium" ? "podio" : "icono"}-${NAME[type]}.svg`)}
      alt={variant === "position" ? "" : label}
      width={size}
      height={Math.round(size * RATIO[variant])}
      unoptimized
      className={variant === "position" ? undefined : className}
    />
  );
  if (variant !== "position") return image;
  // El juego de Isa no trae medalla pequeña numerada: el puesto va encima del icono.
  return (
    <span role="img" aria-label={label} className={cn("relative inline-flex shrink-0", className)}>
      {image}
      <span
        aria-hidden
        className="absolute inset-0 flex items-center justify-center pt-px text-2xs leading-none font-extrabold text-ink"
      >
        {POSITION[type]}
      </span>
    </span>
  );
};

export const MEDAL_BY_POSITION: Record<number, MedalType> = { 1: "gold", 2: "silver", 3: "bronze" };
