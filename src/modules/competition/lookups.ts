import { DELEGATIONS as LANDING_DELEGATIONS } from "@/modules/delegaciones/data";
import { sportPictogram } from "@/modules/documents/sportPictograms";
import type { Athlete } from "@/modules/athletes/types";
import {
  athletesOfDelegation,
  getAthlete,
  getDelegation,
  getEvent,
  getSport,
  getVenue,
  listDelegations,
  listResults,
  listSports,
  medalsOfAthlete,
  medalsOfDelegation,
  sportsOfDelegation,
} from "./queries";
import type { Etapa } from "./etapa";
import { datosDe } from "./porEtapa";
import { buildStandings } from "./standings";
import type {
  MedalType,
  Session,
  SessionResult,
  SessionStatus,
  Sport,
  Venue,
} from "./types";

/**
 * Lo que las vistas de la landing necesitan además de `queries.ts`: la bandera y
 * las iniciales de cada delegación (que son de la landing, no del modelo) y las
 * participaciones ya resueltas para pintarlas. TODO sale de `queries.ts`; este
 * archivo nunca importa `fixtures.ts`, para que el día de la API no cambie nada
 * fuera de `competition/`.
 *
 * El id de delegación es el slug de `/delegaciones`, que nombra también la
 * bandera, así que las URLs y los archivos coinciden.
 */

export interface FinalDelegation {
  id: string;
  /** Igual que `id`: va en la URL y nombra la bandera. */
  slug: string;
  name: string;
  initials: string;
}

const initialsBySlug = new Map(
  LANDING_DELEGATIONS.map((d) => [d.slug, d.initials]),
);

const toFinal = (id: string, name: string): FinalDelegation => ({
  id,
  slug: id,
  name,
  initials: initialsBySlug.get(id) ?? "",
});

export const FINAL_DELEGATIONS: FinalDelegation[] = listDelegations().map((d) =>
  toFinal(d.id, d.name),
);

export const getFinalDelegation = (id: string): FinalDelegation | undefined => {
  const delegation = getDelegation(id);
  return delegation && toFinal(delegation.id, delegation.name);
};

export const getSportByName = (name: string): Sport | undefined =>
  listSports().find((sport) => sport.name === name);

/** Pictograma del deporte: el id del modelo ya es el slug de `sportPictograms`. */
export const pictogramOfSport = (sportId: string) => sportPictogram(sportId);

export interface MedalCount {
  gold: number;
  silver: number;
  bronze: number;
  total: number;
}

export const countMedalsOfAthlete = (athleteId: string, etapa?: Etapa): MedalCount => {
  const count: MedalCount = { gold: 0, silver: 0, bronze: 0, total: 0 };
  for (const medal of medalsOfAthlete(athleteId, etapa)) {
    count[medal.type] += 1;
    count.total += 1;
  }
  return count;
};

export const countMedalsOfDelegation = (delegationId: string, etapa?: Etapa): MedalCount => {
  const { gold, silver, bronze, total } = medalsOfDelegation(delegationId, etapa);
  return { gold, silver, bronze, total };
};

/** Una participación de un deportista o delegación, ya resuelta para pintarla. */
export interface Appearance {
  sessionId: string;
  eventId: string;
  day: number;
  /** «AAAA-MM-DD», de ejemplo hasta tener la programación oficial. */
  date: string;
  time: string;
  round: string;
  status: SessionStatus;
  /** Un resultado en juego puede cambiar. */
  provisional: boolean;
  sport: Sport;
  /** «800 m · Juvenil · Masculino». */
  eventLabel: string;
  venue: Venue | undefined;
  athleteId?: string;
  /** Puesto, en pruebas individuales. */
  position?: number;
  mark?: string;
  /** Marcador, en deportes de conjunto. */
  match?: { own: number; other: number; rivalId: string };
  /** Rival de un partido, aunque aún no se haya jugado (si ya se sabe). */
  rivalId?: string;
  medal?: MedalType;
}

const MEDAL_BY_POSITION: MedalType[] = ["gold", "silver", "bronze"];

/** La medalla sale del resultado terminado de una final o de un tercer puesto. */
const medalOfRanking = (
  session: Session,
  result: SessionResult,
  position: number,
) =>
  result.kind === "ranking" &&
  !result.provisional &&
  session.round === "Final" &&
  position <= 3
    ? MEDAL_BY_POSITION[position - 1]
    : undefined;

const medalOfMatch = (
  session: Session,
  result: SessionResult,
  delegationId: string,
): MedalType | undefined => {
  if (result.kind !== "match" || result.provisional) return undefined;
  const homeWins = result.home.score > result.away.score;
  const winner = (homeWins ? result.home : result.away).delegationId;
  if (session.round === "Final")
    return winner === delegationId ? "gold" : "silver";
  if (session.round === "Tercer puesto" && winner === delegationId)
    return "bronze";
  return undefined;
};

const base = (session: Session, etapa?: Etapa) => {
  const event = getEvent(session.eventId)!;
  return {
    sessionId: session.id,
    eventId: session.eventId,
    day: session.day,
    date: session.date,
    time: session.time,
    round: session.round,
    status: session.status,
    provisional: datosDe(etapa).getResult(session.id)?.provisional ?? false,
    sport: getSport(event.sportId)!,
    eventLabel: `${event.name} · ${event.category} · ${event.gender}`,
    venue: getVenue(session.venueId),
  };
};

const matchOf = (result: SessionResult, delegationId: string) => {
  if (result.kind !== "match") return undefined;
  const isHome = result.home.delegationId === delegationId;
  if (!isHome && result.away.delegationId !== delegationId) return undefined;
  const own = isHome ? result.home : result.away;
  const other = isHome ? result.away : result.home;
  return { own: own.score, other: other.score, rivalId: other.delegationId };
};

/**
 * Las pruebas de un deportista: las inscritas, jugadas o por jugar. En conjunto
 * entran los partidos de su delegación (o los que aún no tienen rivales).
 */
export const appearancesOfAthlete = (athlete: Athlete, etapa?: Etapa): Appearance[] =>
  datosDe(etapa).listSessions({ athleteId: athlete.id }).flatMap((session): Appearance[] => {
    const result = datosDe(etapa).getResult(session.id);

    if (session.sides) {
      if (!session.sides.includes(athlete.delegationId)) return [];
      return [
        {
          ...base(session, etapa),
          rivalId: session.sides.find((id) => id !== athlete.delegationId),
          match: result && matchOf(result, athlete.delegationId),
          medal: result && medalOfMatch(session, result, athlete.delegationId),
        },
      ];
    }

    if (result?.kind === "ranking") {
      const entry = result.entries.find((e) => e.athleteId === athlete.id);
      // En juego, el avance parcial puede no incluirlo todavía.
      return [
        {
          ...base(session, etapa),
          position: entry?.position,
          mark: entry?.mark,
          medal: entry && medalOfRanking(session, result, entry.position),
        },
      ];
    }
    return [base(session, etapa)];
  });

/** Resultados de una delegación: puestos de sus deportistas y partidos. */
export const resultsOfDelegation = (delegationId: string, etapa?: Etapa): Appearance[] =>
  listResults({ delegationId }, etapa)
    .reverse()
    .flatMap(({ session, result }): Appearance[] => {
      if (result.kind === "match") {
        const match = matchOf(result, delegationId);
        return match
          ? [
              {
                ...base(session, etapa),
                match,
                medal: medalOfMatch(session, result, delegationId),
              },
            ]
          : [];
      }
      return result.entries
        .filter((entry) => entry.delegationId === delegationId)
        .map((entry) => ({
          ...base(session, etapa),
          athleteId: entry.athleteId,
          position: entry.position,
          mark: entry.mark,
          medal: medalOfRanking(session, result, entry.position),
        }));
    });

/** Tabla de posiciones de la fase de grupos de una prueba de conjunto. */
export const standingsOfEvent = (eventId: string, etapa?: Etapa) => buildStandings(eventId, etapa);

export { athletesOfDelegation, getAthlete, getSport, sportsOfDelegation };

/** Una medalla entregada en un escenario concreto. */
export interface AwardedMedal {
  sessionId: string;
  eventId: string;
  type: MedalType;
  delegationId: string;
  athleteId?: string;
}

/**
 * Medallas entregadas en unos escenarios, por sesión: la final y el tercer
 * puesto de una prueba pueden jugarse en escenarios distintos.
 */
export const medalsAtVenues = (venueIds: string[], etapa?: Etapa): AwardedMedal[] =>
  venueIds.flatMap((venueId) =>
    datosDe(etapa).listSessions({ venueId }).flatMap((session): AwardedMedal[] => {
      const result = datosDe(etapa).getResult(session.id);
      if (!result || !getEvent(session.eventId)?.awardsMedals) return [];
      const at = { sessionId: session.id, eventId: session.eventId };
      if (result.kind === "ranking") {
        return result.entries.flatMap((entry) => {
          const type = medalOfRanking(session, result, entry.position);
          return type ? [{ ...at, type, delegationId: entry.delegationId, athleteId: entry.athleteId }] : [];
        });
      }
      return [result.home, result.away].flatMap(({ delegationId }) => {
        const type = medalOfMatch(session, result, delegationId);
        return type ? [{ ...at, type, delegationId }] : [];
      });
    }),
  );
