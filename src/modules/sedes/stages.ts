import { routeHref } from "@/config/routes";
import type { Venue as Stage } from "@/modules/competition/types";

/**
 * Escenarios DE PRUEBA de las sedes que no son Bogotá. Los de Bogotá salen del
 * modelo de la final (`competition`); estos no existen allí, así que se inventan
 * aquí, con nombres y direcciones de muestra, para ver cada sede con contenido.
 * Se reemplazan por los reales.
 *
 * Los deportes son ids del modelo, para que lleven su pictograma.
 */
const stage = (
  id: string,
  name: string,
  locality: string,
  address: string,
  sportIds: string[],
): Stage => ({ id, name, locality, address, accessibility: [], sportIds });

/**
 * Coordenadas PROVISIONALES (D3): el centro de cada municipio, no del escenario.
 * Se reemplazan por las del Ministerio. Tolú queda sin ellas a propósito, para
 * ver el estado «Por confirmar».
 */
// PROVISIONAL: centro de municipio, no del escenario.
const CENTER: Record<string, [number, number]> = {
  cali: [3.4516, -76.532],
  cerete: [8.8853, -75.7919],
  "cienaga-de-oro": [8.8756, -75.6205],
  covenas: [9.4033, -75.6847],
  lorica: [9.2397, -75.8139],
  monteria: [8.7479, -75.8814],
  "san-antero": [9.3736, -75.7617],
  "san-bernardo-del-viento": [9.3544, -75.9506],
  sincelejo: [9.3047, -75.3978],
  mosquera: [4.7059, -74.2302],
  nilo: [4.3058, -74.6244],
};

const STAGES: Record<string, Stage[]> = {
  cali: [
    stage(
      "cali-coliseo",
      "Coliseo Evangelista Mora",
      "Comuna 3",
      "Calle 5 # 24-10",
      ["baloncesto-5x5", "voleibol-coliseo", "balonmano", "futbol-sala"],
    ),
    stage(
      "cali-piscinas",
      "Complejo de Piscinas",
      "Comuna 17",
      "Carrera 66 # 9-30",
      ["natacion-carreras", "natacion-clavados", "polo-acuatico"],
    ),
  ],
  cerete: [
    stage(
      "cerete-estadio",
      "Estadio Municipal",
      "Centro",
      "Carrera 12 # 8-40",
      ["futbol", "atletismo", "beisbol"],
    ),
  ],
  "cienaga-de-oro": [
    stage("cienaga-coliseo", "Coliseo Cubierto", "Centro", "Calle 14 # 6-22", [
      "baloncesto-3x3",
      "voleibol-coliseo",
      "tenis-mesa",
    ]),
    stage(
      "cienaga-patinodromo",
      "Patinódromo Municipal",
      "Barrio Norte",
      "Carrera 9 # 20-05",
      ["patinaje-velocidad", "patinaje-artistico"],
    ),
  ],
  covenas: [
    stage(
      "covenas-playa",
      "Playa Deportiva",
      "Zona costera",
      "Avenida Principal # 4-18",
      ["voleibol-playa", "vela", "surf", "triatlon"],
    ),
  ],
  lorica: [
    stage("lorica-coliseo", "Coliseo de Lorica", "Centro", "Calle 10 # 12-30", [
      "judo",
      "boxeo",
      "karate-do",
      "taekwondo",
    ]),
    stage(
      "lorica-estadio",
      "Estadio Gustavo Mejía",
      "Barrio Sur",
      "Carrera 15 # 3-50",
      ["futbol", "sofbol"],
    ),
  ],
  monteria: [
    stage(
      "monteria-estadio",
      "Estadio Jaraguay",
      "Comuna 4",
      "Avenida Circunvalar # 36-20",
      ["futbol", "atletismo", "rugby", "beisbol", "sofbol", "tejo"],
    ),
    stage(
      "monteria-coliseo",
      "Coliseo de Combate",
      "Comuna 2",
      "Calle 27 # 5-14",
      ["judo", "boxeo", "levantamiento-pesas", "gimnasia", "esgrima"],
    ),
  ],
  "san-antero": [
    stage(
      "san-antero-parque",
      "Parque Deportivo",
      "Zona costera",
      "Calle 3 # 2-10",
      ["tejo", "bowling", "ajedrez"],
    ),
  ],
  "san-bernardo-del-viento": [
    stage(
      "san-bernardo-coliseo",
      "Coliseo Municipal",
      "Centro",
      "Carrera 5 # 7-12",
      ["futbol-sala", "voleibol-coliseo", "tenis-mesa"],
    ),
  ],
  sincelejo: [
    stage(
      "sincelejo-estadio",
      "Estadio Álvaro Gómez",
      "Barrio Centro",
      "Avenida Okala # 22-40",
      ["futbol", "atletismo", "rugby"],
    ),
    stage(
      "sincelejo-coliseo",
      "Coliseo Cubierto",
      "Barrio Norte",
      "Calle 25 # 18-06",
      ["baloncesto-5x5", "balonmano", "gimnasia", "tenis"],
    ),
  ],
  tolu: [
    stage(
      "tolu-malecon",
      "Malecón Deportivo",
      "Zona costera",
      "Avenida Primera # 10-20",
      ["voleibol-playa", "vela", "natacion-aguas-abiertas"],
    ),
  ],
  // PROVISIONAL: direcciones inventadas de Mosquera y Nilo.
  mosquera: [
    stage(
      "mosquera-velodromo",
      "Velódromo Municipal",
      "Zona deportiva",
      "Carrera 3 # 5-20",
      ["ciclismo-pista"],
    ),
  ],
  nilo: [
    stage(
      "nilo-campo-tiro",
      "Campo de Tiro",
      "Zona rural",
      "Vereda El Campo, km 2",
      ["tiro-deportivo"],
    ),
  ],
};

export const EXAMPLE_STAGES: Record<string, Stage[]> = Object.fromEntries(
  Object.entries(STAGES).map(([slug, items]) => [
    slug,
    items.map((item) => {
      const center = CENTER[slug];
      return center && item.id !== "tolu-malecon"
        ? { ...item, lat: center[0], lng: center[1] }
        : item;
    }),
  ]),
);

/** Ficha de la sede de un escenario: los del modelo de la final son todos de Bogotá. */
export const sedeSlugOfStage = (stageId: string) =>
  Object.entries(EXAMPLE_STAGES).find(([, stages]) => stages.some((s) => s.id === stageId))?.[0] ??
  "bogota-dc";

export const sedeHrefOfStage = (stageId: string) => `${routeHref("venues")}/${sedeSlugOfStage(stageId)}`;
