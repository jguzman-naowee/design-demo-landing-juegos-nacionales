import { VENUES as SEDES } from "@/modules/sedes/data";
import { FINAL_DAYS } from "./constants";
import type { CompetitionQueries } from "./core";
import type { CompetitionEvent, MedalType, Session, SessionStatus } from "./types";

/**
 * Selectores de las vistas de calendario y deportes: parseo de la URL y agregados.
 * Puros sobre un juego de consultas, para que servidor y copia estática filtren igual.
 */

export const STATUSES: SessionStatus[] = ["scheduled", "live", "finished"];

export const slug = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export type GenderSlug = "femenino" | "masculino";
const GENDERS: Record<GenderSlug, CompetitionEvent["gender"]> = { femenino: "Femenino", masculino: "Masculino" };
export const genderSlugOf = (gender: CompetitionEvent["gender"]): GenderSlug =>
  gender === "Femenino" ? "femenino" : "masculino";

export interface Option {
  value: string;
  label: string;
}

export interface CompetitionQuery {
  day: number;
  sportId?: string;
  /** Slug de la prueba; sin deporte fijo lleva prefijo `deporte--`. */
  event?: string;
  gender?: GenderSlug;
  round?: string;
  delegationId?: string;
  status?: SessionStatus;
  /** Slug de la sede. */
  sedeId?: string;
  /** Escenario. Solo lo fija la ficha del escenario: nunca va en la URL. */
  venueId?: string;
}

/** Lo que fija una ficha (deporte, delegación o escenario): va en la ruta, no en la URL. */
export interface Scope {
  sportId?: string;
  delegationId?: string;
  venueId?: string;
}

export type RawParams = Partial<Record<"dia" | "deporte" | "prueba" | "genero" | "ronda" | "delegacion" | "estado" | "sede", string>>;

/** Parámetros de la URL a partir de la consulta. Lo que fija la ficha no se repite: va en la ruta. */
export const toSearchParams = (query: CompetitionQuery, fixed: Scope = {}) => {
  const params = new URLSearchParams({ dia: String(query.day) });
  const entries: [string, string | undefined][] = [
    ["deporte", fixed.sportId ? undefined : query.sportId],
    ["prueba", query.event],
    ["genero", query.gender],
    ["ronda", query.round],
    ["delegacion", fixed.delegationId ? undefined : query.delegationId],
    ["estado", query.status],
    ["sede", query.sedeId],
  ];
  for (const [key, value] of entries) if (value) params.set(key, value);
  return params;
};

export const hasFilters = (query: CompetitionQuery, fixed: Scope = {}) =>
  Boolean(
    (!fixed.sportId && query.sportId) ||
      (!fixed.delegationId && query.delegationId) ||
      query.event || query.gender || query.round || query.status || query.sedeId,
  );

const eventMatches = (event: CompetitionEvent, value: string, sportFixed: boolean) =>
  sportFixed ? slug(event.name) === value : `${event.sportId}--${slug(event.name)}` === value;

export type MedalCount = Record<MedalType, number>;

const ROUND_ORDER = ["Grupos", "Semifinal", "Tercer puesto", "Final"];

/** Selectores ligados a un juego de datos: el del servidor o el recorte del navegador. */
export const createSelectors = ({ getDelegation, getEvent, getResult, getSport, getVenue, listEvents, listSessions, listSports }: CompetitionQueries) => {
  /** Sede de un escenario; los del modelo de la final son de Bogotá. */
  const sedeOf = (venueId: string) => getVenue(venueId)?.sedeId ?? "bogota-dc";

  /** Pruebas filtrables. Sin deporte elegido, el nombre lleva el deporte: «100 m» existe en dos. */
  const eventOptions = (sportId?: string): Option[] => {
    const seen = new Map<string, Option>();
    for (const event of listEvents({ sportId })) {
      const value = sportId ? slug(event.name) : `${event.sportId}--${slug(event.name)}`;
      if (seen.has(value)) continue;
      const label = sportId ? event.name : `${getSport(event.sportId)?.name} · ${event.name}`;
      seen.set(value, { value, label });
    }
    return [...seen.values()].sort((a, b) => a.label.localeCompare(b.label, "es"));
  };

  /** Rondas en orden de competencia, no alfabético. */
  const roundOptions = (sportId?: string): Option[] =>
    [...new Set(listSessions({ sportId }).map((s) => s.round))]
      .sort((a, b) => ROUND_ORDER.indexOf(a) - ROUND_ORDER.indexOf(b))
      .map((round) => ({ value: slug(round), label: round }));

  /** Lee la URL. Un valor que no existe se descarta, no rompe la página. */
  const parseQuery = (raw: RawParams, fixed: Scope = {}, defaultDay = 1): CompetitionQuery => {
    const day = Number(raw.dia);
    const sportId = fixed.sportId ?? (listSports().some((s) => s.id === raw.deporte) ? raw.deporte : undefined);
    const has = (options: Option[], value?: string) => (value && options.some((o) => o.value === value) ? value : undefined);
    return {
      day: Number.isInteger(day) && day >= 1 && day <= FINAL_DAYS ? day : defaultDay,
      sportId,
      event: has(eventOptions(sportId), raw.prueba),
      gender: raw.genero && Object.hasOwn(GENDERS, raw.genero) ? (raw.genero as GenderSlug) : undefined,
      round: has(roundOptions(sportId), raw.ronda),
      delegationId: fixed.delegationId ?? (raw.delegacion && getDelegation(raw.delegacion) ? raw.delegacion : undefined),
      status: STATUSES.includes(raw.estado as SessionStatus) ? (raw.estado as SessionStatus) : undefined,
      sedeId: SEDES.some((sede) => sede.slug === raw.sede) ? raw.sede : undefined,
      venueId: fixed.venueId,
    };
  };

  /** Sesiones de un día con todos los filtros; `day: 0` = todos los días. */
  const filterSessions = (query: CompetitionQuery, day = query.day): Session[] =>
    listSessions({
      day: day || undefined,
      sportId: query.sportId,
      gender: query.gender && GENDERS[query.gender],
      delegationId: query.delegationId,
      status: query.status,
      venueId: query.venueId,
    }).filter((session) => {
      const event = getEvent(session.eventId);
      if (!event) return false;
      if (query.event && !eventMatches(event, query.event, Boolean(query.sportId))) return false;
      if (query.round && slug(session.round) !== query.round) return false;
      if (query.sedeId && sedeOf(session.venueId) !== query.sedeId) return false;
      return true;
    });

  /** Sesiones del día sin filtros: distingue «día vacío» de «filtros sin resultados». */
  const countDay = (day: number, fixed: Scope = {}) => listSessions({ day, ...fixed }).length;

  /**
   * Medallas que reparten estas sesiones. Una final da oro, plata y bronce (en
   * conjunto, oro y plata); el tercer puesto da el bronce. Con delegación, solo las suyas.
   */
  const finalsOfSessions = (sessions: Session[], delegationId?: string): MedalCount => {
    const count: MedalCount = { gold: 0, silver: 0, bronze: 0 };
    for (const session of sessions) {
      if (session.status !== "finished") continue;
      const result = getResult(session.id);
      if (!result || result.provisional || !getEvent(session.eventId)?.awardsMedals) continue;
      const add = (type: MedalType, owner: string) => {
        if (!delegationId || owner === delegationId) count[type] += 1;
      };
      if (result.kind === "ranking") {
        if (session.round !== "Final") continue;
        const types: MedalType[] = ["gold", "silver", "bronze"];
        for (const entry of result.entries) if (entry.position <= 3) add(types[entry.position - 1], entry.delegationId);
      } else {
        const [winner, loser] = result.home.score > result.away.score ? [result.home, result.away] : [result.away, result.home];
        if (session.round === "Final") {
          add("gold", winner.delegationId);
          add("silver", loser.delegationId);
        } else if (session.round === "Tercer puesto") add("bronze", winner.delegationId);
      }
    }
    return count;
  };

  /** Finales con medalla de la jornada: solo ellas reparten medallas. */
  const finalsCount = (sessions: Session[]) =>
    sessions.filter((s) => s.round === "Final" && getEvent(s.eventId)?.awardsMedals).length;

  return { finalsCount, eventOptions, roundOptions, parseQuery, filterSessions, countDay, finalsOfSessions };
};
