/** Departamento de cada sede (la ficha muestra su bandera, que es la de la delegación). */
export interface Region {
  name: string;
  /** Slug de la delegación del departamento: nombra su bandera. */
  flag: string;
}

const CORDOBA: Region = { name: "Córdoba", flag: "cordoba" };
const SUCRE: Region = { name: "Sucre", flag: "sucre" };
const CUNDINAMARCA: Region = { name: "Cundinamarca", flag: "cundinamarca" };

export const REGION_OF_SEDE: Record<string, Region> = {
  "bogota-dc": CUNDINAMARCA,
  cali: { name: "Valle del Cauca", flag: "valle-del-cauca" },
  cerete: CORDOBA,
  "cienaga-de-oro": CORDOBA,
  covenas: SUCRE,
  lorica: CORDOBA,
  monteria: CORDOBA,
  mosquera: CUNDINAMARCA,
  nilo: CUNDINAMARCA,
  "san-antero": CORDOBA,
  "san-bernardo-del-viento": CORDOBA,
  sincelejo: SUCRE,
  tolu: SUCRE,
};

/**
 * Datos referenciales del municipio. Solo Bogotá los trae del diseño; el resto de
 * sedes omite la sección hasta que haya fuente (IDEAM). No se inventan.
 */
export interface SedeClimate {
  altitude: number;
  pressure: number;
  temperature: number;
}

// Valores PROVISIONALES (altitud media y clima típico) hasta tener la fuente oficial.
export const CLIMATE_OF_SEDE: Record<string, SedeClimate> = {
  "bogota-dc": { altitude: 2640, pressure: 740, temperature: 14 },
  "cali": { altitude: 1000, pressure: 899, temperature: 24 },
  "cerete": { altitude: 18, pressure: 1011, temperature: 28 },
  "cienaga-de-oro": { altitude: 20, pressure: 1011, temperature: 28 },
  "covenas": { altitude: 2, pressure: 1013, temperature: 28 },
  "lorica": { altitude: 15, pressure: 1011, temperature: 28 },
  "monteria": { altitude: 18, pressure: 1011, temperature: 28 },
  "san-antero": { altitude: 2, pressure: 1013, temperature: 28 },
  "san-bernardo-del-viento": { altitude: 5, pressure: 1012, temperature: 28 },
  "sincelejo": { altitude: 213, pressure: 988, temperature: 27 },
  "tolu": { altitude: 3, pressure: 1013, temperature: 28 },
  "mosquera": { altitude: 2516, pressure: 751, temperature: 14 },
  "nilo": { altitude: 330, pressure: 974, temperature: 27 },
};

/** Centro de la ciudad, no del escenario: coordenada PROVISIONAL de Bogotá. */
export const CITY_CENTER: Record<string, { lat: number; lng: number }> = {
  "bogota-dc": { lat: 4.711, lng: -74.0721 },
};
