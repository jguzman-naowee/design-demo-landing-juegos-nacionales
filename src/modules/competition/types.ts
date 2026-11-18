/**
 * Modelo de la competencia en la final nacional.
 *
 * Una sola cita en Bogotá: no hay fases ni regionales. Las delegaciones son los
 * departamentos. Lo operativo (programación, resultados, medallas) llega por la
 * API de la suite, no por el CMS, así que no vive en `content/`.
 */

export type SportKind = "individual" | "team";

export interface Sport {
  id: string;
  name: string;
  kind: SportKind;
  paralympic: boolean;
}

/** Departamento que compite como delegación. */
export interface Delegation {
  id: string;
  name: string;
}

export interface Venue {
  id: string;
  name: string;
  locality: string;
  /** Sin dirección hasta tener la real: no se inventa. */
  address?: string;
  sportIds: string[];
}

/** Una prueba: lo que se juega y puede dar medalla (p. ej. «800 m · Masculino»). */
export interface CompetitionEvent {
  id: string;
  sportId: string;
  name: string;
  gender: "Femenino" | "Masculino";
  awardsMedals: boolean;
}

export type SessionStatus = "scheduled" | "live" | "finished";

/** Un momento de la programación: una prueba, o un partido, en un escenario. */
export interface Session {
  id: string;
  eventId: string;
  venueId: string;
  /** Día de la final, desde 1. La fecha real llega cuando se confirme. */
  day: number;
  /** «HH:mm». */
  time: string;
  round: string;
  status: SessionStatus;
}

export interface RankingEntry {
  athleteId: string;
  delegationId: string;
  position: number;
  /** Tiempo, distancia o peso. Vacío en deportes que no miden marca. */
  mark?: string;
}

export interface MatchSide {
  delegationId: string;
  score: number;
}

/** Resultado de una sesión: ranking (individual) o marcador (conjunto). */
export type SessionResult =
  | { kind: "ranking"; sessionId: string; entries: RankingEntry[] }
  | { kind: "match"; sessionId: string; home: MatchSide; away: MatchSide };

export type MedalType = "gold" | "silver" | "bronze";

export interface Medal {
  eventId: string;
  delegationId: string;
  /** Solo en pruebas individuales. */
  athleteId?: string;
  type: MedalType;
}

export interface MedalTableRow {
  delegationId: string;
  gold: number;
  silver: number;
  bronze: number;
  total: number;
}
