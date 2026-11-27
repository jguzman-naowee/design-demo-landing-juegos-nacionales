import Image from "next/image";
import { publicPath } from "@/lib/publicPath";
import type { MedalType } from "@/modules/competition/types";

// Un solo juego de SVG para toda la landing: el de `medallero/MedalIcon` (icono-*, podio-*).
const NAME: Record<MedalType, string> = { gold: "oro", silver: "plata", bronze: "bronce" };

const FILE = { plain: "icono", position: "posicion", podium: "podio" };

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

/** Los tres SVG numerados salen de `award-core` de JIN (`awardToSVG` con `content`): el puesto y su tinta son suyos. */
export const Medal = ({ type, variant = "plain", size = 24, label, className }: MedalProps) => (
  <Image
    src={publicPath(`/images/medallas/${FILE[variant]}-${NAME[type]}.svg`)}
    alt={label}
    width={size}
    height={Math.round(size * RATIO[variant])}
    unoptimized
    className={className}
  />
);

export const MEDAL_BY_POSITION: Record<number, MedalType> = { 1: "gold", 2: "silver", 3: "bronze" };
