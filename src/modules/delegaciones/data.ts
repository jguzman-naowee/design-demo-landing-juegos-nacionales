export interface Delegation {
  /** Identificador estable. Es también el nombre esperado del archivo de bandera. */
  slug: string;
  name: string;
  /**
   * Respaldo si falta la bandera. Se escriben a mano y no se derivan del nombre:
   * «Bogotá D.C.» daría «BD» y «Norte de Santander» daría «NDS», que no es como
   * se abrevian.
   */
  initials: string;
}

/**
 * Las 34 delegaciones que compiten, tal como las lista el documento de negocio
 * «Implementación Landing JJDDNN 2027» (17-sep-2026).
 *
 * Son los 32 departamentos, Bogotá D.C. y la Federación Deportiva Militar. Van en
 * el orden del documento, que es alfabético; la Federación cae entre Cundinamarca
 * y Guainía porque ahí la ordena la efe.
 *
 * Las banderas viven en `public/images/delegaciones/<slug>.png`, entregadas por
 * negocio el 17-sep-2026. La ficha las toma por el `slug`, así que añadir o
 * cambiar una es dejar el archivo con ese nombre; no hay que tocar nada más.
 *
 * Las `initials` se conservan: son el respaldo si una bandera falta, y el texto
 * que se lee mientras la imagen carga.
 *
 * La Federación Deportiva Militar no es un lugar, así que lo suyo no es una
 * bandera sino su emblema; la entrega trae uno y se usa igual.
 */
export const DELEGATIONS: Delegation[] = [
  {
    slug: "amazonas",
    name: "Amazonas",
    initials: "AM",
  },
  {
    slug: "antioquia",
    name: "Antioquia",
    initials: "ANT",
  },
  {
    slug: "arauca",
    name: "Arauca",
    initials: "ARA",
  },
  {
    slug: "atlantico",
    name: "Atlántico",
    initials: "ATL",
  },
  {
    slug: "bogota-dc",
    name: "Bogotá D.C.",
    initials: "BOG",
  },
  {
    slug: "bolivar",
    name: "Bolívar",
    initials: "BOL",
  },
  {
    slug: "boyaca",
    name: "Boyacá",
    initials: "BOY",
  },
  {
    slug: "caldas",
    name: "Caldas",
    initials: "CAL",
  },
  {
    slug: "caqueta",
    name: "Caquetá",
    initials: "CAQ",
  },
  {
    slug: "casanare",
    name: "Casanare",
    initials: "CAS",
  },
  {
    slug: "cauca",
    name: "Cauca",
    initials: "CAU",
  },
  {
    slug: "cesar",
    name: "Cesar",
    initials: "CES",
  },
  {
    slug: "choco",
    name: "Chocó",
    initials: "CHO",
  },
  {
    slug: "cordoba",
    name: "Córdoba",
    initials: "COR",
  },
  {
    slug: "cundinamarca",
    name: "Cundinamarca",
    initials: "CUN",
  },
  {
    slug: "federacion-deportiva-militar",
    name: "Federación Deportiva Militar",
    initials: "FDM",
  },
  {
    slug: "guainia",
    name: "Guainía",
    initials: "GUA",
  },
  {
    slug: "guaviare",
    name: "Guaviare",
    initials: "GUV",
  },
  {
    slug: "huila",
    name: "Huila",
    initials: "HUI",
  },
  {
    slug: "la-guajira",
    name: "La Guajira",
    initials: "GUJ",
  },
  {
    slug: "magdalena",
    name: "Magdalena",
    initials: "MAG",
  },
  { slug: "meta", name: "Meta", initials: "MET" },
  {
    slug: "narino",
    name: "Nariño",
    initials: "NAR",
  },
  {
    slug: "norte-de-santander",
    name: "Norte de Santander",
    initials: "NSA",
  },
  {
    slug: "putumayo",
    name: "Putumayo",
    initials: "PUT",
  },
  {
    slug: "quindio",
    name: "Quindío",
    initials: "QUI",
  },
  {
    slug: "risaralda",
    name: "Risaralda",
    initials: "RIS",
  },
  {
    slug: "san-andres-y-providencia",
    name: "San Andrés y Providencia",
    initials: "SAP",
  },
  {
    slug: "santander",
    name: "Santander",
    initials: "SAN",
  },
  {
    slug: "sucre",
    name: "Sucre",
    initials: "SUC",
  },
  {
    slug: "tolima",
    name: "Tolima",
    initials: "TOL",
  },
  {
    slug: "valle-del-cauca",
    name: "Valle del Cauca",
    initials: "VAC",
  },
  {
    slug: "vaupes",
    name: "Vaupés",
    initials: "VAU",
  },
  {
    slug: "vichada",
    name: "Vichada",
    initials: "VIC",
  },
];
