import { getSport } from "@/modules/competition/queries";
import type { Sport } from "@/modules/competition/types";
import { type Venue as Sede, VENUES } from "./data";

/**
 * Deportes de cada sede según los manuales (Word de revisión, 01-dic-2026): ÚNICA fuente de las
 * burbujas de la sede y del dato «Sedes» del deporte. Sin ids de catálogo: Lucha (Tolú) y Billar.
 * Sin sede en el manual: Hapkido y Porrismo. Mosquera y Nilo no figuran: quedan vacías.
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
  tolu: ["triatlon"],
  "bogota-dc": ["ecuestre"],
  cali: ["ciclismo-pista", "natacion-clavados"],
  mosquera: [],
  nilo: [],
};

export const sportsOfSede = (slug: string): Sport[] =>
  (SPORTS_OF_SEDE[slug] ?? []).flatMap((id) => getSport(id) ?? []);

/** Sedes donde se compite un deporte; vacío = «por confirmar». */
export const sedesOfSport = (sportId: string): Sede[] =>
  VENUES.filter((sede) => SPORTS_OF_SEDE[sede.slug]?.includes(sportId));
