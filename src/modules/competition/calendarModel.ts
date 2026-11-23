import { VENUES as SEDES } from "@/modules/sedes/data";
import { CURRENT_DAY, FINAL_DAYS } from "./constants";
import type { CompetitionQueries } from "./core";
import { groupBySport } from "./grouping";
import {
  type CompetitionQuery, createSelectors, hasFilters, type MedalCount, type Option, type RawParams,
} from "./selectors";
import type { CompetitionEvent, Session, SessionResult, SessionStatus } from "./types";

/**
 * Lo que pintan el calendario y la programación de un deporte, ya filtrado y con
 * los nombres resueltos. Serializable: lo arma el servidor o, en la copia
 * estática, el navegador con el recorte de datos; la presentación es la misma.
 */

export interface ResolvedSide {
  delegationId: string;
  name: string;
  flagUrl?: string;
  score: number;
}

export interface ResolvedEntry {
  athleteId: string;
  /** Vacío si el deportista no está en el directorio: se pinta el id y sin enlace. */
  athleteName?: string;
  delegationId: string;
  delegationName: string;
  flagUrl?: string;
  position: number;
  mark?: string;
}

export type ResolvedResult =
  | { kind: "ranking"; provisional: boolean; entries: ResolvedEntry[] }
  | { kind: "match"; provisional: boolean; home: ResolvedSide; away: ResolvedSide };

export interface SessionCard {
  id: string;
  eventId: string;
  event: string;
  category: string;
  gender: CompetitionEvent["gender"];
  round: string;
  venue: string;
  status: SessionStatus;
  result?: ResolvedResult;
  /** Final oficial de una prueba con medallas: los tres primeros llevan medalla. */
  medals: boolean;
}

type Lookups = Pick<CompetitionQueries, "getAthlete" | "getDelegation">;

export const resolveResult = ({ getAthlete, getDelegation }: Lookups, result: SessionResult): ResolvedResult => {
  const delegation = (id: string) => getDelegation(id);
  if (result.kind === "match") {
    const side = ({ delegationId, score }: { delegationId: string; score: number }): ResolvedSide => ({
      delegationId,
      name: delegation(delegationId)?.name ?? delegationId,
      flagUrl: delegation(delegationId)?.flagUrl,
      score,
    });
    return { kind: "match", provisional: result.provisional, home: side(result.home), away: side(result.away) };
  }
  return {
    kind: "ranking",
    provisional: result.provisional,
    entries: result.entries.map((entry) => ({
      athleteId: entry.athleteId,
      athleteName: getAthlete(entry.athleteId)?.name,
      delegationId: entry.delegationId,
      delegationName: delegation(entry.delegationId)?.name ?? entry.delegationId,
      flagUrl: delegation(entry.delegationId)?.flagUrl,
      position: entry.position,
      mark: entry.mark,
    })),
  };
};

const toSessionCard = (q: CompetitionQueries, session: Session): SessionCard | undefined => {
  const event = q.getEvent(session.eventId);
  if (!event) return undefined;
  const result = q.getResult(session.id);
  return {
    id: session.id,
    eventId: event.id,
    event: event.name,
    category: event.category,
    gender: event.gender,
    round: session.round,
    venue: q.getVenue(session.venueId)?.name ?? "",
    status: session.status,
    result: result && resolveResult(q, result),
    // Misma regla que el podio de la prueba: solo la final oficial reparte medallas.
    medals: event.awardsMedals && result?.kind === "ranking" && !result.provisional && session.round === "Final",
  };
};

const cardsOf = (q: CompetitionQueries, sessions: Session[]) =>
  sessions.map((session) => toSessionCard(q, session)).filter((card): card is SessionCard => Boolean(card));

interface DayModel {
  query: CompetitionQuery;
  /** Sesiones filtradas de cada día, de 1 a `FINAL_DAYS` (índice = día − 1). */
  dayCounts: number[];
  /** Días con alguna final que reparte medallas (índice = día − 1). */
  finalDays: boolean[];
  /** Sesiones del día elegido sin filtros: separa «día vacío» de «filtros sin resultados». */
  dayTotal: number;
  filtered: boolean;
}

const dayModel = (q: CompetitionQueries, query: CompetitionQuery, fixedSportId?: string): DayModel => {
  const { filterSessions, countDay, hasFinals } = createSelectors(q);
  return {
    query,
    dayCounts: Array.from({ length: FINAL_DAYS }, (_, i) => filterSessions(query, i + 1).length),
    finalDays: Array.from({ length: FINAL_DAYS }, (_, i) => hasFinals(filterSessions(query, i + 1))),
    dayTotal: countDay(query.day, fixedSportId),
    filtered: hasFilters(query, fixedSportId),
  };
};

export interface SportGroupModel {
  sportId: string;
  name: string;
  live: boolean;
  done: number;
  medals: MedalCount;
  rows: SessionCard[];
}

export interface CalendarModel extends DayModel {
  sessionCount: number;
  groups: SportGroupModel[];
  options: { sports: Option[]; events: Option[]; rounds: Option[]; delegations: Option[]; sedes: Option[] };
}

export const buildCalendarModel = (q: CompetitionQueries, raw: RawParams): CalendarModel => {
  const { parseQuery, filterSessions, eventOptions, roundOptions, medalsOfSessions } = createSelectors(q);
  const query = parseQuery(raw, undefined, CURRENT_DAY);
  const sessions = filterSessions(query);
  const groups = groupBySport(sessions.map((session) => ({ session })), q)
    .map((group) => {
      const rows = group.rows.map((r) => r.session);
      return {
        sportId: group.sportId,
        name: group.name,
        live: rows.some((s) => s.status === "live"),
        done: rows.filter((s) => s.status === "finished").length,
        medals: medalsOfSessions(rows, query.delegationId),
        rows: cardsOf(q, rows),
      };
    })
    .sort((a, b) => Number(b.live) - Number(a.live));

  return {
    ...dayModel(q, query),
    sessionCount: sessions.length,
    groups,
    options: {
      sports: q.listSports().map((s) => ({ value: s.id, label: s.name })),
      events: eventOptions(query.sportId),
      rounds: roundOptions(query.sportId),
      delegations: q.listDelegations().map((d) => ({ value: d.id, label: d.name })),
      sedes: SEDES.map((s) => ({ value: s.slug, label: s.name })),
    },
  };
};

export interface SportModel extends DayModel {
  /** Pruebas del deporte: sin ninguna, el estado vacío lo dice. */
  totalEvents: number;
  medals: MedalCount;
  rows: SessionCard[];
  options: { events: Option[]; rounds: Option[] };
}

export const buildSportModel = (q: CompetitionQueries, sportId: string, raw: RawParams): SportModel => {
  const { parseQuery, filterSessions, eventOptions, roundOptions, medalsOfSessions } = createSelectors(q);
  const query = parseQuery(raw, sportId, CURRENT_DAY);
  const sessions = filterSessions(query);
  return {
    ...dayModel(q, query, sportId),
    totalEvents: q.listEvents({ sportId }).length,
    medals: medalsOfSessions(sessions),
    rows: cardsOf(q, sessions),
    options: { events: eventOptions(sportId), rounds: roundOptions(sportId) },
  };
};
