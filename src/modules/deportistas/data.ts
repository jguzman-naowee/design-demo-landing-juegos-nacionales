import { ATHLETES } from "@/modules/athletes/fixtures";
import type { Athlete } from "@/modules/athletes/types";
import type { Etapa } from "@/modules/competition/etapa";
import { countMedalsOfAthlete, type MedalCount } from "@/modules/competition/lookups";
import { listSports } from "@/modules/competition/queries";

/**
 * El directorio lee del modelo de la final (`modules/athletes` y
 * `modules/competition`), que es de ejemplo hasta que exista la API de la suite.
 * Este archivo solo traduce ese modelo a lo que pinta el listado.
 */

export type Sex = "hombre" | "mujer" | "mixto";

/** El modelo dice «Femenino»/«Masculino»; el listado, «Mujer»/«Hombre». */
export const sexOf = (athlete: Athlete): Sex =>
  athlete.gender === "Femenino" ? "mujer" : "hombre";

export interface DirectoryAthlete {
  id: string;
  name: string;
  sex: Sex;
  /** Slug de la landing: nombra la bandera y va en `?delegacion=`. */
  delegationSlug: string;
  delegationName: string;
  sport: string;
  /** Clase funcional, solo en deportes paralímpicos. */
  classification?: string;
  medals: MedalCount;
}

export const DIRECTORY: DirectoryAthlete[] = ATHLETES.map((athlete) => ({
  id: athlete.id,
  name: athlete.name,
  sex: sexOf(athlete),
  // El id de delegación es el slug de la landing: nombra la bandera.
  delegationSlug: athlete.delegationId,
  delegationName: athlete.department,
  sport: athlete.sport,
  classification: athlete.classification,
  medals: countMedalsOfAthlete(athlete.id),
}));

const porEtapa = new Map<Etapa, DirectoryAthlete[]>();

/** El directorio con las medallas de esa etapa: `en-juego` es `DIRECTORY`; antes de competir, todo en cero. */
export const directoryDe = (etapa: Etapa): DirectoryAthlete[] => {
  if (etapa === "en-juego") return DIRECTORY;
  const known = porEtapa.get(etapa);
  if (known) return known;
  const fresh = DIRECTORY.map((athlete) => ({ ...athlete, medals: countMedalsOfAthlete(athlete.id, etapa) }));
  porEtapa.set(etapa, fresh);
  return fresh;
};

/**
 * Los deportes del catálogo, en su orden. «Mixto» no se ofrece: el modelo de la
 * final reparte a cada deportista en una rama, femenina o masculina, así que ese
 * filtro quedaría siempre vacío. Si llegan pruebas mixtas, se añade aquí.
 */
export const DIRECTORY_SPORTS = listSports().map((sport) => sport.name);
export const DIRECTORY_SEXES: Sex[] = ["hombre", "mujer"];
