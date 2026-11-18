import Image from "next/image";
import type { MedalType } from "@/modules/competition/types";

/*
 * Medallas de `nao-awards` (JIN), exportadas a SVG estático por metal.
 * plain: sin cinta ni número · position: con 1/2/3 · podium: con cinta y número.
 */
const FILE: Record<MedalType, { plain: string; position: string; podium: string }> = {
  gold: { plain: "medalla-oro", position: "puesto-1", podium: "podio-oro" },
  silver: { plain: "medalla-plata", position: "puesto-2", podium: "podio-plata" },
  bronze: { plain: "medalla-bronce", position: "puesto-3", podium: "podio-bronce" },
};

// Proporciones de los viewBox: 112×106 sin cinta; 120×134 con cinta y sombra.
const RATIO = { plain: 106 / 112, position: 106 / 112, podium: 134 / 120 };

interface MedalProps {
  type: MedalType;
  variant?: keyof typeof RATIO;
  /** Ancho en px. */
  size?: number;
  /** Nombre accesible; vacío cuando el texto de al lado ya dice el metal. */
  label: string;
  className?: string;
}

export const Medal = ({ type, variant = "plain", size = 24, label, className }: MedalProps) => (
  <Image
    src={`/images/medallas/${FILE[type][variant]}.svg`}
    alt={label}
    width={size}
    height={Math.round(size * RATIO[variant])}
    className={className}
  />
);

export const MEDAL_BY_POSITION: Record<number, MedalType> = { 1: "gold", 2: "silver", 3: "bronze" };
