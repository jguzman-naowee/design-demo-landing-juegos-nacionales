import type { Delegation, Sport, Venue } from "./types";

// Los 18 deportes de la convocatoria. Los ids son los mismos del desplegable
// del cronograma. Lo paralímpico es de ejemplo hasta confirmar la convocatoria.
export const SPORTS: Sport[] = [
  { id: "ajedrez", name: "Ajedrez", kind: "individual", paralympic: false },
  { id: "atletismo", name: "Atletismo", kind: "individual", paralympic: false },
  { id: "para-atletismo", name: "Para-Atletismo", kind: "individual", paralympic: true },
  { id: "baloncesto", name: "Baloncesto", kind: "team", paralympic: false },
  { id: "baloncesto-3x3", name: "Baloncesto 3×3", kind: "team", paralympic: false },
  { id: "boxeo", name: "Boxeo", kind: "individual", paralympic: false },
  { id: "ciclismo", name: "Ciclismo", kind: "individual", paralympic: false },
  { id: "futbol", name: "Fútbol", kind: "team", paralympic: false },
  { id: "futbol-sala", name: "Fútbol sala", kind: "team", paralympic: false },
  { id: "goalball", name: "Goalball", kind: "team", paralympic: true },
  { id: "judo", name: "Judo", kind: "individual", paralympic: false },
  { id: "levantamiento-de-pesas", name: "Levantamiento de pesas", kind: "individual", paralympic: false },
  { id: "natacion", name: "Natación", kind: "individual", paralympic: false },
  { id: "para-natacion", name: "Para-Natación", kind: "individual", paralympic: true },
  { id: "patinaje", name: "Patinaje", kind: "individual", paralympic: false },
  { id: "tenis-de-mesa", name: "Tenis de mesa", kind: "individual", paralympic: false },
  { id: "voleibol", name: "Voleibol", kind: "team", paralympic: false },
  { id: "voleibol-sentado", name: "Voleibol sentado", kind: "team", paralympic: true },
];

const slug = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const delegationIdOf = slug;

export const DELEGATIONS: Delegation[] = [
  "Amazonas", "Antioquia", "Arauca", "Atlántico", "Bogotá D.C.", "Bolívar", "Boyacá",
  "Caldas", "Caquetá", "Casanare", "Cauca", "Cesar", "Chocó", "Córdoba", "Cundinamarca",
  "Guainía", "Guaviare", "Huila", "La Guajira", "Magdalena", "Meta", "Nariño",
  "Norte de Santander", "Putumayo", "Quindío", "Risaralda", "San Andrés y Providencia",
  "Santander", "Sucre", "Tolima", "Valle del Cauca", "Vaupés", "Vichada",
].map((name) => ({ id: slug(name), name }));

// Nombres de ejemplo: todavía no hay escenarios reales cargados en Bogotá.
export const VENUES: Venue[] = [
  { id: "estadio-atletismo", name: "Estadio de Atletismo (ejemplo)", locality: "Teusaquillo", sportIds: ["atletismo", "para-atletismo"] },
  { id: "coliseo-cubierto", name: "Coliseo Cubierto (ejemplo)", locality: "Engativá", sportIds: ["baloncesto", "baloncesto-3x3", "voleibol", "voleibol-sentado", "goalball"] },
  { id: "complejo-acuatico", name: "Complejo Acuático (ejemplo)", locality: "Suba", sportIds: ["natacion", "para-natacion"] },
  { id: "velodromo", name: "Velódromo (ejemplo)", locality: "Kennedy", sportIds: ["ciclismo", "patinaje"] },
  { id: "coliseo-combate", name: "Coliseo de Combate (ejemplo)", locality: "Fontibón", sportIds: ["boxeo", "judo", "levantamiento-de-pesas", "tenis-de-mesa", "ajedrez"] },
  { id: "estadio-futbol", name: "Estadio de Fútbol (ejemplo)", locality: "Usaquén", sportIds: ["futbol", "futbol-sala"] },
];
