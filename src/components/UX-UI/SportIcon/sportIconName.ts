// Nombre del icono para un deporte que llega del API. Sin JSX a propósito: el
// markup vive en sportIconSet.tsx y acá queda solo el emparejamiento, que es
// una función pura y se testea como tal.
// Ver sportIcons.iadoc.

// GENERADO: los 92 nombres del set, en su orden. Regenerar con el set.
export const SPORT_ICON_NAMES = [
  "actividades-subacuaticas",
  "aguas-abiertas",
  "ajedrez",
  "ajedrez-integrado",
  "arqueria",
  "atletismo",
  "badminton",
  "baloncesto",
  "baloncesto-3x3",
  "balonmano",
  "beisbol",
  "biatlon",
  "billar",
  "bobsleigh",
  "boccia",
  "bochas",
  "bowling",
  "boxeo",
  "breaking",
  "canotaje",
  "ceremonia",
  "ciclismo",
  "ciclismo-bmx",
  "ciclismo-pista",
  "ciclismo-ruta",
  "clavados",
  "combinada-nordica",
  "cricket",
  "curling",
  "disco-volador",
  "duatlon",
  "ecuestre",
  "escalada-deportiva",
  "esgrima",
  "esport",
  "esqui",
  "esqui-nautico",
  "festivales-escolares",
  "futbol",
  "futbol-sala",
  "gimnasia",
  "golf",
  "hapkido",
  "hockey",
  "jiujitsu",
  "judo",
  "karate-do",
  "kickboxing",
  "levantamiento-de-pesas",
  "lucha",
  "luge",
  "marcha-atletica",
  "natacion",
  "netbol",
  "orientacion",
  "padel",
  "para-atletismo",
  "para-badminton",
  "para-ciclismo",
  "para-natacion",
  "para-orientacion",
  "para-tenis",
  "para-tenis-de-mesa",
  "parkour",
  "patinaje",
  "pelota-vasca",
  "pentatlon-moderno",
  "pesca-deportiva",
  "placeholder",
  "porrismo",
  "powerlifting",
  "racquetbol",
  "remo",
  "rugby",
  "sambo",
  "skateboarding",
  "skeleton",
  "snowboard",
  "softbol",
  "squash",
  "sup",
  "surf",
  "taekwondo",
  "tejo",
  "tenis-de-campo",
  "tenis-de-mesa",
  "tiro-deportivo",
  "triatlon",
  "vela",
  "voleibol",
  "waterpolo",
  "wushu",
] as const;

export type SportIconName = (typeof SPORT_ICON_NAMES)[number];

// GENERADO: la tabla de alias que viene con el set. Un alias no es un icono
// nuevo: es otro nombre para el mismo dibujo. Los "mini-*" están aquí porque
// mini es categoría de edad, no concepto visual, y "futbol-salon" porque el
// mismo deporte tiene dos federaciones.
const SPORT_ICON_ALIASES: Record<string, SportIconName> = {
  "baloncesto-3-x-3": "baloncesto-3x3",
  "futbol-salon": "futbol-sala",
  "futsal": "futbol-sala",
  "karate": "karate-do",
  "levantamiento": "levantamiento-de-pesas",
  "mini-baloncesto": "baloncesto",
  "mini-futbol": "futbol",
  "mini-futbol-sala": "futbol-sala",
  "mini-voleibol": "voleibol",
  "minibaloncesto": "baloncesto",
  "minifutsal": "futbol-sala",
  "minivoleibol": "voleibol",
  "para-cycling": "para-ciclismo",
  "polo-acuatico": "waterpolo",
  "softball": "softbol",
  "tenis": "tenis-de-campo",
  "tenis-campo": "tenis-de-campo",
  "tenis-en-silla-de-ruedas": "para-tenis",
  "tenis-mesa": "tenis-de-mesa",
  "tenis-silla-de-ruedas": "para-tenis",
};

// Alias que pone ESTA landing, no el set: nombres que manda el API de
// sport-records y que la tabla de arriba no contempla. Van aparte porque esa
// es generada y se pisa entera al regenerarla; estos sobreviven. Si el set
// termina adoptando alguno, se borra de aquí.
//
// Salen de medir el vocabulario real: los doce eventos de /public/home en
// producción, el 2026-09-21. Los siete son nombres de un deporte que el set SÍ
// dibuja. Los seis que antes se quedaban con el interrogante —Clavados, Aguas
// Abiertas, Netbol, Rácquetbol, SUP y Bochas— ya tienen su pieza dibujada y
// entraron al set, así que resuelven por slug exacto y no necesitan alias.
const LOCAL_SPORT_ICON_ALIASES: Record<string, SportIconName> = {
  escalada: "escalada-deportiva",
  esports: "esport",
  // El set trae "futbol-salon" sin el "de"; el API lo manda con él, y sin esta
  // línea la pasada por prefijo contesta `futbol` —un balón donde va la cancha
  // de futsal— sin que salte el interrogante que lo delataría.
  "futbol-de-salon": "futbol-sala",
  frontball: "pelota-vasca",
  fronton: "pelota-vasca",
  "pelota-goma-trinquete": "pelota-vasca",
  "tiro-con-arco": "arqueria",
  "tiro-escopeta": "tiro-deportivo",
};

// Las dos tablas se consultan como una sola.
const ALIASES: Record<string, SportIconName> = {
  ...SPORT_ICON_ALIASES,
  ...LOCAL_SPORT_ICON_ALIASES,
};

const ICON_NAMES = new Set<string>(SPORT_ICON_NAMES);

// Los candidatos para el match parcial, del más largo al más corto: así
// "futbol-sala" gana antes de que "futbol" alcance a responder.
const CANDIDATES = [...SPORT_ICON_NAMES, ...Object.keys(ALIASES)].sort(
  (a, b) => b.length - a.length,
);

/** "Fútbol playa" → "futbol-playa". Sin tildes, sin signos, separado por guion. */
export function slugifySport(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const canonical = (slug: string): SportIconName | undefined =>
  ICON_NAMES.has(slug) ? (slug as SportIconName) : ALIASES[slug];

/**
 * Icono para el nombre de deporte que manda el API, que es texto libre.
 *
 * Cuatro intentos, en orden: el slug exacto, un alias, un candidato que sea
 * prefijo de palabra completa ("voleibol playa" → voleibol) y un candidato que
 * aparezca como palabra suelta ("final de natación" → natacion). Lo que no
 * cae en ninguno se dibuja con `placeholder`, que es un icono de verdad —un
 * interrogante— y no un hueco: el deporte sin icono se ve.
 */
export function resolveSportIconName(name: string): SportIconName {
  const slug = slugifySport(name);
  if (!slug) return "placeholder";

  const exact = canonical(slug);
  if (exact) return exact;

  const prefix = CANDIDATES.find((c) => slug.startsWith(`${c}-`));
  if (prefix) return canonical(prefix) ?? "placeholder";

  const word = CANDIDATES.find(
    (c) => slug.includes(`-${c}-`) || slug.endsWith(`-${c}`),
  );
  if (word) return canonical(word) ?? "placeholder";

  return "placeholder";
}
