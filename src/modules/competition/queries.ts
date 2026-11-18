import { ATHLETES } from "@/modules/athletes/fixtures";
import type { Athlete } from "@/modules/athletes/types";
import { DELEGATIONS, SPORTS, VENUES } from "./catalog";
import { EVENTS, FINAL_DAYS, MEDALS, REGISTRATIONS, RESULTS, SESSIONS } from "./fixtures";
import { buildMedalTable } from "./medals";
import type {
  CompetitionEvent,
  Delegation,
  Medal,
  MedalTableRow,
  Registration,
  Session,
  SessionResult,
  SessionStatus,
  Sport,
  Venue,
} from "./types";

/**
 * Consultas que usan las vistas. Hoy resuelven sobre fixtures; mañana son
 * llamadas a la API de la suite y las firmas no cambian.
 */

export const listSports = (): Sport[] => SPORTS;
export const getSport = (id: string): Sport | undefined => SPORTS.find((s) => s.id === id);

export const listDelegations = (): Delegation[] => DELEGATIONS;
export const getDelegation = (id: string): Delegation | undefined => DELEGATIONS.find((d) => d.id === id);

export const listVenues = (): Venue[] => VENUES;
export const getVenue = (id: string): Venue | undefined => VENUES.find((v) => v.id === id);

export const getAthlete = (id: string): Athlete | undefined => ATHLETES.find((a) => a.id === id);

export interface EventFilter {
  category?: string;
  gender?: string;
  sportId?: string;
}

export const listEvents = (filter: EventFilter = {}): CompetitionEvent[] =>
  EVENTS.filter(
    (e) =>
      (!filter.sportId || e.sportId === filter.sportId) &&
      (!filter.gender || e.gender === filter.gender) &&
      (!filter.category || e.category === filter.category),
  );

export const getEvent = (id: string): CompetitionEvent | undefined => EVENTS.find((e) => e.id === id);

export const registrationsOfEvent = (eventId: string): Registration[] =>
  REGISTRATIONS.filter((r) => r.eventId === eventId);

export interface SessionFilter extends EventFilter {
  athleteId?: string;
  day?: number;
  delegationId?: string;
  eventId?: string;
  status?: SessionStatus;
  venueId?: string;
}

/** Programación ordenada por día y hora. */
export const listSessions = (filter: SessionFilter = {}): Session[] => {
  const events = new Map(listEvents(filter).map((e) => [e.id, e]));
  const registered = (eventId: string, key: "athleteId" | "delegationId", value: string) =>
    REGISTRATIONS.some((r) => r.eventId === eventId && r[key] === value);

  return SESSIONS.filter(
    (s) =>
      events.has(s.eventId) &&
      (!filter.eventId || s.eventId === filter.eventId) &&
      (!filter.day || s.day === filter.day) &&
      (!filter.status || s.status === filter.status) &&
      (!filter.venueId || s.venueId === filter.venueId) &&
      (!filter.athleteId || registered(s.eventId, "athleteId", filter.athleteId)) &&
      (!filter.delegationId ||
        s.sides?.includes(filter.delegationId) ||
        registered(s.eventId, "delegationId", filter.delegationId)),
  ).sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));
};

export const getResult = (sessionId: string): SessionResult | undefined =>
  RESULTS.find((r) => r.sessionId === sessionId);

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
