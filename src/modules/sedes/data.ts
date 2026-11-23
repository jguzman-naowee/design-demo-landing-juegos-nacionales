/** Nivel de la sede. Provisional hasta el acto administrativo (D3). */
export type VenueLevel = "principal" | "subsede" | "alterna";

export const VENUE_LEVELS: VenueLevel[] = ["principal", "subsede", "alterna"];

export interface Venue {
  /** Principal: Córdoba y Sucre; alterna: la que existe por un deporte puntual. */
  level: VenueLevel;
  /** `false` si aún no hay archivo de bandera: se muestran solo las iniciales. */
  hasFlag?: boolean;
  /** Solo en las alternas: el deporte que las justifica. */
  sports?: string[];
  /** Identificador estable. Es también el nombre del archivo de bandera. */
  slug: string;
  name: string;
  /**
   * Respaldo si falta la bandera. Se escriben a mano y no se derivan del nombre:
   * «Ciénaga de Oro» daría «CD» y «San Bernardo del Viento» daría «SBD», que no
   * es como se abrevian.
   */
  initials: string;
  /**
   * Qué buscar en el mapa. Lleva el departamento a propósito: «Lorica» o «San
   * Antero» a secas caen en otro sitio, y Lorica y Tolú se buscan por su nombre
   * largo —Santa Cruz de Lorica, Santiago de Tolú—, que es como están
   * registradas.
   */
  mapQuery: string;
}

/**
 * Las sedes (11 más 2 alternas), tal como las lista el documento de negocio «Implementación
 * Landing JJDDNN 2027» (17-sep-2026), en su orden alfabético.
 *
 * Bogotá y Cali están fuera de los departamentos anfitriones: los Juegos se
 * reparten por subsedes desde la descentralización de 1988, así que la lista no
 * se limita a Córdoba y Sucre.
 *
 * Las banderas viven en `public/images/sedes/<slug>.png`. La ficha las toma por
 * el `slug`, así que añadir o cambiar una es dejar el archivo con ese nombre.
 *
 * Bogotá aparece también entre las delegaciones, con la misma bandera. Se copia
 * en las dos carpetas a propósito: son dos listas independientes y compartir el
 * archivo ataría una a la otra sin que nada lo diga.
 */
export const VENUES: Venue[] = [
  {
    slug: "bogota-dc",
    name: "Bogotá D.C.",
    initials: "BOG",
    mapQuery: "Bogotá, Colombia",
    // PROVISIONAL: Bogotá y Cali como subsedes, sin nivel confirmado.
    level: "subsede",
  },
  {
    slug: "cali",
    name: "Cali",
    initials: "CAL",
    mapQuery: "Cali, Valle del Cauca, Colombia",
    level: "subsede",
  },
  {
    slug: "cerete",
    name: "Cereté",
    initials: "CER",
    mapQuery: "Cereté, Córdoba, Colombia",
    level: "subsede",
  },
  {
    slug: "cienaga-de-oro",
    name: "Ciénaga de Oro",
    initials: "CDO",
    mapQuery: "Ciénaga de Oro, Córdoba, Colombia",
    level: "subsede",
  },
  {
    slug: "covenas",
    name: "Coveñas",
    initials: "COV",
    mapQuery: "Coveñas, Sucre, Colombia",
    level: "subsede",
  },
  {
    slug: "lorica",
    name: "Lorica",
    initials: "LOR",
    mapQuery: "Santa Cruz de Lorica, Córdoba, Colombia",
    level: "subsede",
  },
  {
    slug: "monteria",
    name: "Montería",
    initials: "MON",
    mapQuery: "Montería, Córdoba, Colombia",
    level: "principal",
  },
  {
    slug: "san-antero",
    name: "San Antero",
    initials: "SAN",
    mapQuery: "San Antero, Córdoba, Colombia",
    level: "subsede",
  },
  {
    slug: "san-bernardo-del-viento",
    name: "San Bernardo del Viento",
    initials: "SBV",
    mapQuery: "San Bernardo del Viento, Córdoba, Colombia",
    level: "subsede",
  },
  {
    slug: "sincelejo",
    name: "Sincelejo",
    initials: "SIN",
    mapQuery: "Sincelejo, Sucre, Colombia",
    level: "principal",
  },
  {
    slug: "tolu",
    name: "Tolú",
    initials: "TOL",
    mapQuery: "Santiago de Tolú, Sucre, Colombia",
    level: "subsede",
  },
  // PROVISIONAL (D3): las dos alternas salen de la reunión del 19-nov-2026.
  {
    slug: "mosquera",
    name: "Mosquera",
    initials: "MOS",
    mapQuery: "Mosquera, Cundinamarca, Colombia",
    level: "alterna",
    hasFlag: false,
    sports: ["Ciclismo de pista"],
  },
  {
    slug: "nilo",
    name: "Nilo",
    initials: "NIL",
    mapQuery: "Nilo, Cundinamarca, Colombia",
    level: "alterna",
    hasFlag: false,
    sports: ["Tiro deportivo"],
  },
];
