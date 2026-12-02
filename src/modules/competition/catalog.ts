import { INSTRUCTIVE_SPORTS } from "@/content/fixtures";
import { DELEGATIONS as LANDING_DELEGATIONS } from "@/modules/delegaciones/data";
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

const EXAMPLE_ACCESSIBILITY = [
  "Rampas de acceso",
  "Baños adaptados",
  "Zona para sillas de ruedas",
];

// Nombres provisionales: todavía no hay escenarios reales cargados en Bogotá.
const venue = (id: string, name: string, locality: string, sportIds: string[]): Venue => ({
  id,
  name,
  locality,
  accessibility: EXAMPLE_ACCESSIBILITY,
  sportIds,
});

export const VENUES: Venue[] = [
  venue("estadio-atletismo", "Estadio de Atletismo", "Teusaquillo", ["atletismo"]),
  venue("coliseo-cubierto", "Coliseo Cubierto", "Engativá", [
    "baloncesto-3x3", "baloncesto-5x5", "balonmano", "voleibol-coliseo", "futbol-sala",
    "futbol-salon", "gimnasia", "esgrima", "badminton", "squash", "porrismo",
  ]),
  venue("complejo-acuatico", "Complejo Acuático", "Suba", [
    "natacion-carreras", "natacion-artistica", "natacion-clavados",
    "natacion-aguas-abiertas", "polo-acuatico", "actividades-subacuaticas",
  ]),
  venue("velodromo", "Velódromo", "Kennedy", [
    "ciclismo-pista", "ciclismo-ruta", "ciclismo-MTB", "ciclismo-BMX",
    "ciclismo-BMX-freestyle", "patinaje-velocidad", "patinaje-artistico",
    "patinaje-skateboarding",
  ]),
  venue("coliseo-combate", "Coliseo de Combate", "Fontibón", [
    "boxeo", "judo", "karate-do", "taekwondo", "hapkido", "levantamiento-pesas",
    "tenis-mesa", "ajedrez", "lucha",
  ]),
  venue("estadio-futbol", "Estadio de Fútbol", "Usaquén", ["futbol", "rugby", "beisbol", "sofbol"]),
  venue("parque-deportivo", "Parque Deportivo", "Fontibón", [
    "tiro-con-arco", "tiro-deportivo", "golf", "tejo", "bowling", "tenis", "ecuestre",
    "canotaje-slalom-y-kayak-cross", "canotaje-velocidad", "esqui-nautico", "surf",
    "vela", "triatlon", "voleibol-playa",
  ]),
];

// Todo deporte necesita un escenario: si falta uno, la programación revienta mucho
// más lejos, así que se avisa aquí.
for (const sport of SPORTS) {
  if (!VENUES.some((v) => v.sportIds.includes(sport.id))) {
    throw new Error(`El deporte «${sport.name}» no tiene escenario asignado.`);
  }
}
