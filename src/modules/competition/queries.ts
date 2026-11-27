import { ATHLETES } from "@/modules/athletes/fixtures";
import type { Athlete } from "@/modules/athletes/types";
import { DELEGATIONS, SPORTS, VENUES } from "./catalog";
import { createCompetitionQueries, type EventFilter, type SessionFilter } from "./core";
import { EVENTS, FINAL_DAYS, MEDALS, REGISTRATIONS, RESULTS, SESSIONS } from "./fixtures";
import { buildMedalTable } from "./medals";
import type {
  Medal,
  MedalTableRow,
  Registration,
  Session,
  SessionResult,
  Sport,
} from "./types";

/**
 * Consultas que usan las vistas. Hoy resuelven sobre fixtures; mañana son
 * llamadas a la API de la suite y las firmas no cambian.
 */

/** Instancia del servidor sobre el modelo completo; la copia estática monta la suya con un recorte. */
export const competition = createCompetitionQueries({
  sports: SPORTS,
  delegations: DELEGATIONS,
  venues: VENUES,
  athletes: ATHLETES,
  events: EVENTS,
  sessions: SESSIONS,
  results: RESULTS,
  registrations: REGISTRATIONS,
});

export const {
  listSports, getSport, listDelegations, getDelegation, listVenues, getVenue, getAthlete,
  listEvents, getEvent, listSessions, getResult,
} = competition;
export type { EventFilter, SessionFilter };

export const registrationsOfEvent = (eventId: string): Registration[] =>
  REGISTRATIONS.filter((r) => r.eventId === eventId);

/** Sesiones que ya tienen resultado (terminadas o en juego), las más recientes primero. */
export const listResults = (filter: SessionFilter = {}): { result: SessionResult; session: Session }[] =>
  listSessions(filter)
    .map((session) => ({ session, result: getResult(session.id) }))
    .filter((row): row is { session: Session; result: SessionResult } => Boolean(row.result))
    .reverse();

export interface CalendarRow {
  sportId: string;
  /** Cuántas sesiones hay en cada día, de 1 a `FINAL_DAYS`. */
  cells: number[];
}

/** Grilla del calendario: un deporte por fila, un día por columna. */
export const calendarGrid = (filter: EventFilter = {}): { days: number[]; rows: CalendarRow[] } => {
  const days = Array.from({ length: FINAL_DAYS }, (_, i) => i + 1);
  const sessions = listSessions(filter);
  const eventSport = new Map(EVENTS.map((e) => [e.id, e.sportId]));

  const rows = SPORTS.filter((sport) => !filter.sportId || sport.id === filter.sportId)
    .map((sport) => ({
      sportId: sport.id,
      cells: days.map(
        (day) => sessions.filter((s) => s.day === day && eventSport.get(s.eventId) === sport.id).length,
      ),
    }))
    .filter((row) => row.cells.some(Boolean));

  return { days, rows };
};

export const athletesOfDelegation = (delegationId: string): Athlete[] =>
  ATHLETES.filter((a) => a.delegationId === delegationId);

export const sportsOfDelegation = (delegationId: string): Sport[] => {
  const ids = new Set(athletesOfDelegation(delegationId).map((a) => a.sportId));
  return SPORTS.filter((sport) => ids.has(sport.id));
};

export const medalsOfAthlete = (athleteId: string): Medal[] =>
  MEDALS.filter((m) => m.athleteId === athleteId);

export const medalsOfDelegation = (delegationId: string): MedalTableRow =>
  buildMedalTable().find((row) => row.delegationId === delegationId)!;

export { lineupOf, matchSessions, periodsOf } from "./matchDetail";
export { buildStandings as standingsOf } from "./standings";
