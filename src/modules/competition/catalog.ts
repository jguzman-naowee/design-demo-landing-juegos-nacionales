import { INSTRUCTIVE_SPORTS } from "@/content/fixtures";
import { DELEGATIONS as LANDING_DELEGATIONS } from "@/modules/delegaciones/data";
import { EXAMPLE_STAGES } from "@/modules/sedes/stages";
import type { Delegation, Sport, Venue } from "./types";

// Deportes y delegaciones OFICIALES de la landing, no los 18 y 33 del modelo de
// ejemplo: los deportes son los de «Deportes y manuales» (mismos slugs, así el
// pictograma sale del mismo id) y las delegaciones, las 34 de `/delegaciones`.
// Nada es paralímpico: la entrega es de Juegos Nacionales.
// En orden de alta, que siembra los datos simulados: uno nuevo no altera resultados ni medallas
// de los demás (los números de deportista sí se corren, porque salen del orden alfabético).
export const SPORTS_BY_ARRIVAL: Sport[] = INSTRUCTIVE_SPORTS.map(({ slug, name, isTeam }) => ({
  id: slug,
  name,
  kind: isTeam ? "team" : "individual",
  paralympic: false,
}));

/** Los deportes para mostrar, por slug. */
export const SPORTS: Sport[] = [...SPORTS_BY_ARRIVAL].sort((a, b) => a.id.localeCompare(b.id, "es"));

// El id es el slug de la landing, que nombra también el archivo de la bandera.
export const DELEGATIONS: Delegation[] = LANDING_DELEGATIONS.map(({ slug, name }) => ({
  id: slug,
  name,
  flagUrl: `/images/delegaciones/${slug}.png`,
}));

const delegationIdByName = new Map(DELEGATIONS.map((d) => [d.name, d.id]));
export const delegationIdOf = (name: string): string => {
  const id = delegationIdByName.get(name);
  if (!id) throw new Error(`Delegación desconocida: ${name}`);
  return id;
};

// Escenarios de las sedes de Córdoba–Sucre (y las alternas): salen de `sedes/stages.ts`, DE PRUEBA.
// `venueOf` (fixtures) toma el primero que lista el deporte, así que cada deporte va en uno solo.
export const VENUES: Venue[] = Object.values(EXAMPLE_STAGES).flat();

// Todo deporte necesita un escenario: si falta uno, la programación revienta mucho
// más lejos, así que se avisa aquí.
for (const sport of SPORTS) {
  if (!VENUES.some((v) => v.sportIds.includes(sport.id))) {
    throw new Error(`El deporte «${sport.name}» no tiene escenario asignado.`);
  }
}
