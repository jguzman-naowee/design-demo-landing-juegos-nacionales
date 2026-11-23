import type { CompetitionEvent, Delegation, Registration, Session, SessionResult, SessionStatus, Sport } from "./types";

/**
 * Consultas puras sobre un juego de datos. El servidor las monta con el modelo
 * completo (`queries.ts`); la copia estática, con el recorte que viaja al navegador.
 */

export interface VenueRef {
  id: string;
  name: string;
  sedeId?: string;
}

export interface AthleteRef {
  id: string;
  name: string;
}

export interface CompetitionData<V extends VenueRef = VenueRef, A extends AthleteRef = AthleteRef> {
  sports: Sport[];
  delegations: Delegation[];
  venues: V[];
  athletes: A[];
  events: CompetitionEvent[];
  sessions: Session[];
  results: SessionResult[];
  // Sin `athleteId` en el recorte: el filtro por delegación solo necesita prueba y delegación.
  registrations: (Omit<Registration, "athleteId"> & Partial<Pick<Registration, "athleteId">>)[];
}

export interface EventFilter {
  category?: string;
  gender?: string;
  sportId?: string;
}

export interface SessionFilter extends EventFilter {
  athleteId?: string;
  day?: number;
  delegationId?: string;
  eventId?: string;
  status?: SessionStatus;
  venueId?: string;
}

export const createCompetitionQueries = <V extends VenueRef, A extends AthleteRef>(data: CompetitionData<V, A>) => {
  const listEvents = (filter: EventFilter = {}): CompetitionEvent[] =>
    data.events.filter(
      (e) =>
        (!filter.sportId || e.sportId === filter.sportId) &&
        (!filter.gender || e.gender === filter.gender) &&
        (!filter.category || e.category === filter.category),
    );

  /** Programación ordenada por día y hora. */
  const listSessions = (filter: SessionFilter = {}): Session[] => {
    const events = new Map(listEvents(filter).map((e) => [e.id, e]));
    const registered = (eventId: string, key: "athleteId" | "delegationId", value: string) =>
      data.registrations.some((r) => r.eventId === eventId && r[key] === value);

    return data.sessions
      .filter(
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
      )
      .sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));
  };

  return {
    listSports: (): Sport[] => data.sports,
    getSport: (id: string): Sport | undefined => data.sports.find((s) => s.id === id),
    listDelegations: (): Delegation[] => data.delegations,
    getDelegation: (id: string): Delegation | undefined => data.delegations.find((d) => d.id === id),
    listVenues: (): V[] => data.venues,
    getVenue: (id: string): V | undefined => data.venues.find((v) => v.id === id),
    getAthlete: (id: string): A | undefined => data.athletes.find((a) => a.id === id),
    listEvents,
    getEvent: (id: string): CompetitionEvent | undefined => data.events.find((e) => e.id === id),
    listSessions,
    getResult: (sessionId: string): SessionResult | undefined => data.results.find((r) => r.sessionId === sessionId),
  };
};

export type CompetitionQueries = ReturnType<typeof createCompetitionQueries<VenueRef, AthleteRef>>;
