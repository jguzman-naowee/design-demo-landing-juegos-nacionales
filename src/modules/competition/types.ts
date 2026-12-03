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
  /** Pictograma oficial, cuando el diseño lo entregue. */
  pictogramUrl?: string;
}

/** Departamento que compite como delegación. */
export interface Delegation {
  id: string;
  name: string;
  /** Bandera, cuando el diseño la entregue. */
  flagUrl?: string;
}

export interface Venue {
  id: string;
  name: string;
  locality: string;
  /** Sin dirección hasta tener la real: no se inventa. */
  address?: string;
  /** Enlace de «Cómo llegar». */
  mapUrl?: string;
  /** Coordenadas del escenario. Sin ellas no hay botón de mapa. */
  /** Slug de la sede (`modules/sedes`). Sin él se asume Bogotá. */
  sedeId?: string;
  lat?: number;
  lng?: number;
  photoUrl?: string;
  /** Datos de accesibilidad del lugar (importa en los Paranacionales). */
  accessibility: string[];
  sportIds: string[];
}

/** Una prueba: lo que se juega y puede dar medalla (p. ej. «800 m · Masculino»). */
/** `plain`: da medalla, pero no la de un color específico. */

export interface CompetitionEvent {
  id: string;
  sportId: string;
  /** Modalidad del catálogo de la plataforma (p. ej. «Pista»); «Única» si el deporte no se divide. */
  modality: string;
  name: string;
  gender: "Femenino" | "Masculino";
  /** Categoría de edad (p. ej. «Juvenil»). */
  category: string;
  awardsMedals: boolean;
  /** Qué medalla da: de oro, plata y bronce, «sin color» (una sola, sin puesto) o ninguna. */
}

export type SessionStatus = "scheduled" | "live" | "finished";

/** Un momento de la programación: una prueba, o un partido, en un escenario. */
export interface Session {
  id: string;
  eventId: string;
  venueId: string;
  /** Día de la final, desde 1. */
  day: number;
  /** Fecha «AAAA-MM-DD». De ejemplo hasta tener la programación oficial. */
  date: string;
  /** «HH:mm». */
  time: string;
  round: string;
  status: SessionStatus;
  /** Delegaciones que se enfrentan, en deportes de conjunto. Vacío si aún no se sabe. */
  sides?: [home: string, away: string];
}

/** Quién compite en una prueba. Existe antes de jugarse, a diferencia del resultado. */
export interface Registration {
  eventId: string;
  athleteId: string;
  delegationId: string;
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

/**
 * Resultado de una sesión: ranking (individual) o marcador (conjunto).
 * `provisional` marca lo que se juega en este momento: puede cambiar.
 */
export interface Planilla {
  url: string;
  nombre: string;
}

export type SessionResult = (
  | { kind: "ranking"; sessionId: string; provisional: boolean; entries: RankingEntry[] }
  | { kind: "match"; sessionId: string; provisional: boolean; home: MatchSide; away: MatchSide }
) & {
  /** Planilla firmada por el juez. Sin ella se muestra «Planilla oficial pendiente». */
  planilla?: Planilla;
};

/** Un jugador en la nómina de un partido. Sin `athleteId` no tiene ficha en el directorio. */
export interface LineupPlayer {
  number: number;
  name: string;
  athleteId?: string;
  /** Dónde juega. Vacío en deportes sin posiciones (tejo, porrismo…). */
  position?: string;
  starter: boolean;
}

export type PeriodKind = "half" | "quarter";

/** Marcador parcial de un tiempo o cuarto; los parciales suman el marcador final. */
export interface MatchPeriod {
  kind: PeriodKind;
  n: number;
  home: number;
  away: number;
}

/** Posición de una delegación en la fase de grupos de un deporte de conjunto. */
export interface StandingRow {
  delegationId: string;
  played: number;
  won: number;
  lost: number;
  scoreFor: number;
  scoreAgainst: number;
}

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
