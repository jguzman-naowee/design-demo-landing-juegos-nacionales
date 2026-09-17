export interface Venue {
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
 * Las 11 sedes, tal como las lista el documento de negocio «Implementación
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
  },
  {
    slug: "cali",
    name: "Cali",
    initials: "CAL",
    mapQuery: "Cali, Valle del Cauca, Colombia",
  },
  {
    slug: "cerete",
    name: "Cereté",
    initials: "CER",
    mapQuery: "Cereté, Córdoba, Colombia",
  },
  {
    slug: "cienaga-de-oro",
    name: "Ciénaga de Oro",
    initials: "CDO",
    mapQuery: "Ciénaga de Oro, Córdoba, Colombia",
  },
  {
    slug: "covenas",
    name: "Coveñas",
    initials: "COV",
    mapQuery: "Coveñas, Sucre, Colombia",
  },
  {
    slug: "lorica",
    name: "Lorica",
    initials: "LOR",
    mapQuery: "Santa Cruz de Lorica, Córdoba, Colombia",
  },
  {
    slug: "monteria",
    name: "Montería",
    initials: "MON",
    mapQuery: "Montería, Córdoba, Colombia",
  },
  {
    slug: "san-antero",
    name: "San Antero",
    initials: "SAN",
    mapQuery: "San Antero, Córdoba, Colombia",
  },
  {
    slug: "san-bernardo-del-viento",
    name: "San Bernardo del Viento",
    initials: "SBV",
    mapQuery: "San Bernardo del Viento, Córdoba, Colombia",
  },
  {
    slug: "sincelejo",
    name: "Sincelejo",
    initials: "SIN",
    mapQuery: "Sincelejo, Sucre, Colombia",
  },
  {
    slug: "tolu",
    name: "Tolú",
    initials: "TOL",
    mapQuery: "Santiago de Tolú, Sucre, Colombia",
  },
];
