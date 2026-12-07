import { routeHref } from "@/config/routes";
import type { Venue as Stage } from "@/modules/competition/types";

/**
 * Escenarios DE PRUEBA: fuente de los `VENUES` del modelo (`competition/catalog.ts`).
 * Cada deporte va en uno solo, en la sede que le da el manual (`sports.ts`).
 */
// PROVISIONAL: accesibilidad de muestra, como la de los escenarios que había en Bogotá.
const EXAMPLE_ACCESSIBILITY = ["Rampas de acceso", "Baños adaptados", "Zona para sillas de ruedas"];

const stage = (
  id: string,
  name: string,
  locality: string,
  address: string,
  sportIds: string[],
): Stage => ({ id, name, locality, address, accessibility: EXAMPLE_ACCESSIBILITY, sportIds });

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
};

// Cada deporte va en un solo escenario: el modelo toma el primero que lo lista.
const STAGES: Record<string, Stage[]> = {
  "bogota-dc": [
    stage("bogota-ecuestre", "Centro Ecuestre", "Suba", "Calle 170 # 70-15", ["ecuestre"]),
  ],
  cali: [
    stage("cali-piscinas", "Complejo de Piscinas", "Comuna 17", "Carrera 66 # 9-30", ["natacion-clavados"]),
    stage("cali-velodromo", "Velódromo", "Comuna 10", "Carrera 39 # 5-60", ["ciclismo-pista"]),
  ],
  cerete: [
    stage("cerete-estadio", "Estadio Municipal", "Centro", "Carrera 12 # 8-40", ["rugby"]),
    stage("cerete-coliseo", "Coliseo Municipal de Cereté", "Barrio Norte", "Calle 9 # 14-20", ["gimnasia"]),
  ],
  "cienaga-de-oro": [
    stage("cienaga-arena", "Cancha de Arena Municipal", "Barrio Norte", "Carrera 9 # 20-05", ["voleibol-playa"]),
  ],
  covenas: [
    stage("covenas-playa", "Playa Deportiva", "Zona costera", "Avenida Principal # 4-18", [
      "vela",
      "actividades-subacuaticas",
    ]),
  ],
  lorica: [
    stage("lorica-estadio", "Estadio Gustavo Mejía", "Barrio Sur", "Carrera 15 # 3-50", ["sofbol"]),
  ],
  monteria: [
    stage("monteria-estadio", "Estadio Jaraguay", "Comuna 4", "Avenida Circunvalar # 36-20", ["atletismo"]),
    stage("monteria-coliseo", "Coliseo de Combate", "Comuna 2", "Calle 27 # 5-14", [
      "karate-do",
      "hapkido",
      "levantamiento-pesas",
      "esgrima",
      "tenis-mesa",
      "badminton",
      "squash",
      "baloncesto-3x3",
      "ajedrez",
    ]),
    stage("monteria-acuatico", "Complejo Acuático", "Comuna 6", "Calle 41 # 6-80", [
      "natacion-carreras",
      "natacion-artistica",
      "polo-acuatico",
    ]),
    stage("monteria-rio", "Ribera del Sinú", "Centro", "Avenida Primera # 30-10", [
      "canotaje-slalom-y-kayak-cross",
      "canotaje-velocidad",
      "natacion-aguas-abiertas",
    ]),
    stage("monteria-ciclismo", "Parque de Ciclismo y Patinaje", "Comuna 9", "Carrera 6 # 60-30", [
      "ciclismo-ruta",
      "ciclismo-MTB",
      "ciclismo-BMX",
      "ciclismo-BMX-freestyle",
      "patinaje-velocidad",
      "patinaje-artistico",
      "patinaje-skateboarding",
    ]),
    stage("monteria-parque", "Parque Deportivo", "Comuna 8", "Calle 44 # 3-25", [
      "tiro-con-arco",
      "tiro-deportivo",
      "tejo",
      "tenis",
    ]),
  ],
  "san-antero": [
    stage("san-antero-bahia", "Bahía de San Antero", "Zona costera", "Calle 3 # 2-10", ["esqui-nautico"]),
  ],
  "san-bernardo-del-viento": [
    stage("san-bernardo-playa", "Playa de San Bernardo", "Zona costera", "Carrera 5 # 7-12", ["surf"]),
  ],
  sincelejo: [
    stage("sincelejo-estadio", "Estadio Álvaro Gómez", "Barrio Centro", "Avenida Okala # 22-40", [
      "futbol",
      "beisbol",
    ]),
    stage("sincelejo-coliseo", "Coliseo Cubierto", "Barrio Norte", "Calle 25 # 18-06", [
      "baloncesto-5x5",
      "balonmano",
      "voleibol-coliseo",
      "futbol-sala",
      "futbol-salon",
      "porrismo",
    ]),
    stage("sincelejo-combate", "Coliseo de Combate de Sincelejo", "Barrio Sur", "Carrera 20 # 31-14", [
      "boxeo",
      "judo",
      "taekwondo",
    ]),
    stage("sincelejo-parque", "Parque Deportivo de Sincelejo", "Barrio Oriente", "Calle 40 # 9-55", ["bowling", "golf"]),
  ],
  tolu: [
    stage("tolu-malecon", "Malecón Deportivo", "Zona costera", "Avenida Primera # 10-20", ["triatlon"]),
    stage("tolu-coliseo", "Coliseo Municipal de Tolú", "Centro", "Calle 14 # 3-18", ["lucha"]),
  ],
};

export const EXAMPLE_STAGES: Record<string, Stage[]> = Object.fromEntries(
  Object.entries(STAGES).map(([slug, items]) => [
    slug,
    items.map((item) => {
      const center = CENTER[slug];
      const base = { ...item, sedeId: slug };
      return center && item.id !== "tolu-malecon" ? { ...base, lat: center[0], lng: center[1] } : base;
    }),
  ]),
);

/** Ficha de la sede de un escenario. */
export const sedeSlugOfStage = (stageId: string) =>
  Object.entries(EXAMPLE_STAGES).find(([, stages]) => stages.some((s) => s.id === stageId))?.[0] ??
  "bogota-dc";

export const sedeHrefOfStage = (stageId: string) => `${routeHref("venues")}/${sedeSlugOfStage(stageId)}`;
