import Image from "next/image";
import { sportPictogram } from "@/modules/documents/sportPictograms";
import { SportIcon } from "./SportIcon";

/** ¿Hay dibujo oficial para este deporte? Sin él se pinta el ícono de respaldo. */
export const hasSportPictogram = (sportId: string) => Boolean(sportPictogram(sportId));

interface SportPictogramProps {
  sportId: string;
  /** Nombre del deporte: alimenta el ícono de respaldo cuando no hay pictograma. */
  name: string;
  /** Lado en px del pictograma. */
  size?: number;
  className?: string;
}

// El mapa de archivos es el de `sportPictograms` (una sola fuente para toda la landing).
export const SportPictogram = ({ sportId, name, size = 48, className }: SportPictogramProps) => {
  const src = sportPictogram(sportId);
  if (!src) return <SportIcon name={name} className={className} style={{ width: size * 0.5, height: size * 0.5 }} />;
  return <Image src={src} alt="" width={size} height={size} className={className} />;
};
