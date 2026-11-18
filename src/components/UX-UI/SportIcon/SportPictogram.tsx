import Image from "next/image";
import { SportIcon } from "./SportIcon";

// Dibujo oficial por id de deporte. Los paralímpicos comparten el de su deporte base.
const FILE_BY_SPORT: Record<string, string> = {
  ajedrez: "ajedrez",
  atletismo: "atletismo",
  "para-atletismo": "atletismo",
  baloncesto: "baloncesto-5x5",
  "baloncesto-3x3": "baloncesto-3x3",
  boxeo: "boxeo",
  ciclismo: "ciclismo",
  futbol: "futbol",
  "futbol-sala": "futbol-de-salon",
  judo: "judo",
  "levantamiento-de-pesas": "levantamiento-de-pesas",
  natacion: "natacion-carreras",
  "para-natacion": "natacion-carreras",
  patinaje: "patinaje",
  "tenis-de-mesa": "tenis-de-mesa",
  voleibol: "voleibol",
  "voleibol-sentado": "voleibol",
};

/** ¿Hay dibujo oficial para este deporte? Sin él se pinta el ícono de respaldo. */
export const hasSportPictogram = (sportId: string) => sportId in FILE_BY_SPORT;

interface SportPictogramProps {
  sportId: string;
  /** Nombre del deporte: alimenta el ícono de respaldo cuando no hay pictograma. */
  name: string;
  /** Lado en px del pictograma. */
  size?: number;
  className?: string;
}

/** Pictograma oficial del deporte; sin dibujo (p. ej. goalball), cae al ícono de línea. */
export const SportPictogram = ({ sportId, name, size = 48, className }: SportPictogramProps) => {
  const file = FILE_BY_SPORT[sportId];
  if (!file) return <SportIcon name={name} className={className} style={{ width: size * 0.5, height: size * 0.5 }} />;
  return (
    <Image src={`/images/pictogramas/${file}.png`} alt="" width={size} height={size} className={className} />
  );
};
