import { getSport, listVenues } from "@/modules/competition/queries";
import type { Sport, Venue as Stage } from "@/modules/competition/types";
import { CITY_CENTER, REGION_OF_SEDE } from "./regions";
import { EXAMPLE_STAGES } from "./stages";
import { type Venue as Sede, VENUES as SEDES } from "./data";

/** Escenarios de una sede. Bogotá sale del modelo de la final; el resto, de `stages.ts` (DE PRUEBA). */
export const stagesOfSede = (slug: string): Stage[] =>
  slug === "bogota-dc" ? listVenues() : (EXAMPLE_STAGES[slug] ?? []);

/** Deportes únicos de un grupo de escenarios, en el orden en que aparecen. */
export const sportsOfStages = (stages: Stage[]): Sport[] =>
  [...new Set(stages.flatMap((stage) => stage.sportIds))].flatMap((id) => getSport(id) ?? []);

export const toBubble = ({ id, name }: Sport) => ({ id, name });

const PHOTOS = [
  "/images/escenarios/prueba-estadio.jpg",
  "/images/escenarios/prueba-cancha.jpg",
  "/images/escenarios/prueba-pergola.jpg",
];

/** Foto DE PRUEBA según el id, hasta tener las reales (como en `EscenarioCard`). */
export const photoOf = (id: string): string =>
  PHOTOS[[...id].reduce((total, char) => total + char.charCodeAt(0), 0) % PHOTOS.length];

export const regionOf = (sede: Sede) => REGION_OF_SEDE[sede.slug];

/** Coordenadas de la sede: centro de la ciudad o, si no, las del primer escenario que las traiga. */
export const coordsOfSede = (sede: Sede, stages: Stage[]) =>
  CITY_CENTER[sede.slug] ??
  stages.flatMap((stage) => (stage.lat !== undefined && stage.lng !== undefined ? [{ lat: stage.lat, lng: stage.lng }] : []))[0];

/** Un escenario con la sede que lo alberga. */
export interface StageWithSede {
  stage: Stage;
  sede: Sede;
}

/** Todos los escenarios de todas las sedes: alimenta las rutas de `/escenarios`. */
export const allStages = (): StageWithSede[] =>
  SEDES.flatMap((sede) => stagesOfSede(sede.slug).map((stage) => ({ stage, sede })));

export const findStage = (id: string): StageWithSede | undefined =>
  allStages().find(({ stage }) => stage.id === id);
