// Modalidad del manual → id del deporte en los datos de competencia. Solo las que
// compiten en la final; futbol-salon, voleibol-playa y skateboarding son otras
// disciplinas y no se cruzan aunque compartan familia.
const COMPETITION_BY_MANUAL: Record<string, string> = {
  ajedrez: "ajedrez",
  atletismo: "atletismo",
  "baloncesto-5x5": "baloncesto",
  "baloncesto-3x3": "baloncesto-3x3",
  boxeo: "boxeo",
  "ciclismo-ruta": "ciclismo",
  "ciclismo-pista": "ciclismo",
  "ciclismo-MTB": "ciclismo",
  "ciclismo-BMX": "ciclismo",
  "ciclismo-BMX-freestyle": "ciclismo",
  futbol: "futbol",
  "futbol-sala": "futbol-sala",
  judo: "judo",
  "levantamiento-pesas": "levantamiento-de-pesas",
  "natacion-carreras": "natacion",
  "natacion-aguas-abiertas": "natacion",
  "natacion-clavados": "natacion",
  "natacion-artistica": "natacion",
  "patinaje-velocidad": "patinaje",
  "patinaje-artistico": "patinaje",
  "tenis-mesa": "tenis-de-mesa",
  "voleibol-coliseo": "voleibol",
};

/** Id de competencia de una modalidad de manual, si compite en la final. */
export const competitionSportOf = (manualSlug?: string) =>
  manualSlug ? COMPETITION_BY_MANUAL[manualSlug] : undefined;

/** Manuales de un deporte de competencia: ciclismo trae 5, natación 4, patinaje 2. */
export const manualsOfCompetition = (sportId: string) =>
  Object.entries(COMPETITION_BY_MANUAL)
    .filter(([, id]) => id === sportId)
    .map(([manualSlug]) => manualSlug);

/** Ids de competencia que ya tienen al menos un manual que los cubre. */
export const competitionIdsWithManual = () => new Set(Object.values(COMPETITION_BY_MANUAL));
