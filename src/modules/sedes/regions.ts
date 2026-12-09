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
  "san-antero": CORDOBA,
  "san-bernardo-del-viento": CORDOBA,
  sincelejo: SUCRE,
  tolu: SUCRE,
};

/** Datos referenciales del municipio: tabla de sedes de la revisión del cliente (07-dic-2026). */
export interface SedeClimate {
  altitude: number;
  pressure: number;
  temperature: number;
}

export const CLIMATE_OF_SEDE: Record<string, SedeClimate> = {
  "bogota-dc": { altitude: 2625, pressure: 752, temperature: 13.1 },
  "cali": { altitude: 1000, pressure: 906, temperature: 24 },
  "cerete": { altitude: 12, pressure: 1010, temperature: 29.7 },
  "cienaga-de-oro": { altitude: 13, pressure: 1010, temperature: 28 },
  "covenas": { altitude: 2, pressure: 1009, temperature: 27 },
  "lorica": { altitude: 7, pressure: 1011, temperature: 28 },
  "monteria": { altitude: 18, pressure: 1010, temperature: 28 },
  "san-antero": { altitude: 48, pressure: 1010, temperature: 29 },
  "san-bernardo-del-viento": { altitude: 2, pressure: 1009, temperature: 27.3 },
  "sincelejo": { altitude: 213, pressure: 1009, temperature: 27 },
  "tolu": { altitude: 3, pressure: 1010, temperature: 28 },
};

// Misma tabla; Lorica viene como «-758135» y se lee -75.8135.
export const CITY_CENTER: Record<string, { lat: number; lng: number }> = {
  "bogota-dc": { lat: 4.6097, lng: -74.0817 },
  "cali": { lat: 3.43, lng: -76.5199 },
  "cerete": { lat: 8.8847, lng: -75.7905 },
  "cienaga-de-oro": { lat: 8.875, lng: -75.621 },
  "covenas": { lat: 9.4014, lng: -75.68 },
  "lorica": { lat: 9.2365, lng: -75.8135 },
  "monteria": { lat: 8.7508, lng: -75.8782 },
  "san-antero": { lat: 9.3775, lng: -75.7606 },
  "san-bernardo-del-viento": { lat: 9.355, lng: -75.9544 },
  "sincelejo": { lat: 9.3045, lng: -75.3905 },
  "tolu": { lat: 9.525, lng: -75.5817 },
};
