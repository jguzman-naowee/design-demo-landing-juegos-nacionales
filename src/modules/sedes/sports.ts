import { getSport } from "@/modules/competition/queries";
import type { Sport } from "@/modules/competition/types";
import { type Venue as Sede, VENUE_LEVELS, VENUES } from "./data";

/**
 * Deportes de cada sede según los manuales (Word de revisión, 01-dic-2026): ÚNICA fuente de las
 * burbujas de la sede y del dato «Sedes» del deporte. Sin id de catálogo: Billar.
 * Sin sede en el manual: Hapkido y Porrismo. Coincide con la lista validada (correo PMO, 02-dic-2026).
 */
export const SPORTS_OF_SEDE: Record<string, string[]> = {
  monteria: [
    "actividades-subacuaticas", "ajedrez", "atletismo", "badminton", "baloncesto-3x3",
    "canotaje-slalom-y-kayak-cross", "canotaje-velocidad", "ciclismo-BMX", "ciclismo-BMX-freestyle",
    "ciclismo-MTB", "ciclismo-ruta", "esgrima", "futbol", "karate-do", "levantamiento-pesas",
    "natacion-aguas-abiertas", "natacion-artistica", "natacion-carreras", "polo-acuatico",
    "patinaje-artistico", "patinaje-skateboarding", "patinaje-velocidad", "squash", "tejo",
    "tenis", "tenis-mesa", "tiro-con-arco", "tiro-deportivo",
  ],
  sincelejo: [
    "baloncesto-5x5", "balonmano", "beisbol", "bowling", "boxeo", "futbol", "futbol-salon",
    "futbol-sala", "golf", "judo", "sofbol", "taekwondo", "voleibol-coliseo",
  ],
  cerete: ["gimnasia", "rugby"],
  "cienaga-de-oro": ["voleibol-playa"],
  covenas: ["actividades-subacuaticas", "vela"],
  lorica: ["sofbol"],
  "san-antero": ["esqui-nautico"],
  "san-bernardo-del-viento": ["surf"],
  tolu: ["triatlon", "lucha"],
  "bogota-dc": ["ecuestre"],
  cali: ["ciclismo-pista", "natacion-clavados"],
};

/** Rama o variante que se juega en esa sede, cuando el catálogo agrupa varias (tabla del cliente, 07-dic-2026). */
const NAME_AT_SEDE: Record<string, Record<string, string>> = {
  monteria: {
    "actividades-subacuaticas": "Actividades subacuáticas · distancias cortas",
    futbol: "Fútbol 11 femenino",
  },
  sincelejo: { futbol: "Fútbol 11 masculino", sofbol: "Sóftbol femenino" },
  lorica: { sofbol: "Sóftbol masculino" },
  cerete: { gimnasia: "Gimnasia artística, rítmica y trampolín" },
  covenas: { "actividades-subacuaticas": "Actividades subacuáticas · distancias largas" },
};

export const sportsOfSede = (slug: string): Sport[] =>
  (SPORTS_OF_SEDE[slug] ?? []).flatMap((id) => {
    const sport = getSport(id);
    if (!sport) return [];
    const name = NAME_AT_SEDE[slug]?.[id];
    return name ? { ...sport, name } : sport;
  });

/** Sedes donde se compite un deporte; vacío = «por confirmar». */
export const sedesOfSport = (sportId: string): Sede[] =>
  VENUES.filter((sede) => SPORTS_OF_SEDE[sede.slug]?.includes(sportId));

/** Sedes de una delegación según sus deportes, por nivel, con los deportes que juega en cada una. */
export const sedesOfSports = (sportIds: string[]) =>
  VENUES.flatMap((sede) => {
    const sports = sportsOfSede(sede.slug).filter((sport) => sportIds.includes(sport.id));
    return sports.length ? [{ sede, sports }] : [];
  }).sort((a, b) => VENUE_LEVELS.indexOf(a.sede.level) - VENUE_LEVELS.indexOf(b.sede.level));
