import { VENUES as SEDES } from "@/modules/sedes/data";
import { FINAL_DAYS } from "./constants";
import type { CompetitionQueries } from "./core";
import { diaDeEtapa, ETAPA_DEMO, type Etapa } from "./etapa";
import { groupBySport } from "./grouping";
import {
  type CompetitionQuery, createSelectors, type GenderSlug, hasFilters, type MedalCount, type Option, type RawParams, type Scope, slug,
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
  /** Nombre del deporte: la fila lo antepone al nombre de la prueba. */
  sport: string;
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
    sport: q.getSport(event.sportId)?.name ?? "",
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

/** Día que abre el calendario: el de hoy si hay competencia en curso; antes, el primero; después, el último. */
const openingDay = (etapa: Etapa) => Math.min(Math.max(diaDeEtapa(etapa), 1), FINAL_DAYS);

const cardsOf = (q: CompetitionQueries, sessions: Session[]) =>
  sessions.map((session) => toSessionCard(q, session)).filter((card): card is SessionCard => Boolean(card));

interface DayModel {
  query: CompetitionQuery;
  /** Sesiones filtradas de cada día, de 1 a `FINAL_DAYS` (índice = día − 1). */
  dayCounts: number[];
  /** Días con alguna final que reparte medallas (índice = día − 1). */
  finalDays: number[];
  /** Sesiones del día elegido sin filtros: separa «día vacío» de «filtros sin resultados». */
  dayTotal: number;
  filtered: boolean;
}

const dayModel = (q: CompetitionQueries, query: CompetitionQuery, fixed: Scope = {}): DayModel => {
  const { filterSessions, countDay, finalsCount } = createSelectors(q);
  return {
    query,
    dayCounts: Array.from({ length: FINAL_DAYS }, (_, i) => filterSessions(query, i + 1).length),
    finalDays: Array.from({ length: FINAL_DAYS }, (_, i) => finalsCount(filterSessions(query, i + 1))),
    dayTotal: countDay(query.day, fixed),
    filtered: hasFilters(query, fixed),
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

export const buildCalendarModel = (q: CompetitionQueries, raw: RawParams, etapa: Etapa = ETAPA_DEMO): CalendarModel => {
  const { parseQuery, filterSessions, eventOptions, roundOptions, finalsOfSessions } = createSelectors(q);
  const query = parseQuery(raw, undefined, openingDay(etapa));
  const sessions = filterSessions(query);
  const groups = groupBySport(sessions.map((session) => ({ session })), q)
    .map((group) => {
      const rows = group.rows.map((r) => r.session);
      return {
        sportId: group.sportId,
        name: group.name,
        live: rows.some((s) => s.status === "live"),
        done: rows.filter((s) => s.status === "finished").length,
        medals: finalsOfSessions(rows, query.delegationId),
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

const STATUS_ORDER: SessionStatus[] = ["scheduled", "live", "finished"];

export interface ScopedModel extends DayModel {
  /** Pruebas dentro del alcance de la ficha: sin ninguna, el estado vacío lo dice. */
  totalEvents: number;
  medals: MedalCount;
  rows: SessionCard[];
  options: { sports: Option[]; events: Option[]; rounds: Option[]; delegations: Option[]; genders: GenderSlug[]; statuses: SessionStatus[] };
}

/** Calendario de una ficha: deporte, delegación o escenario. Lo fijo va en `scope`, no en la URL. */
export const buildScopedModel = (q: CompetitionQueries, scope: Scope, raw: RawParams, etapa: Etapa = ETAPA_DEMO): ScopedModel => {
  const { parseQuery, filterSessions, eventOptions, roundOptions, finalsOfSessions } = createSelectors(q);
  const parsed = parseQuery(raw, scope, openingDay(etapa));
  const inScope = filterSessions({ day: 0, ...scope });
  const sportIds = new Set(inScope.flatMap((s) => q.getEvent(s.eventId)?.sportId ?? []));

  // Cada filtro solo ofrece lo que existe con los demás ya aplicados: nunca lleva a un estado vacío.
  const eventOf = (s: Session) => q.getEvent(s.eventId);
  const delegationsFor = (base: CompetitionQuery) =>
    q.listDelegations().filter((d) => filterSessions({ ...base, day: 0, delegationId: d.id }, 0).length > 0);
  // Una selección que ya no lleva a resultados (URL vieja o compartida) se ignora en vez de vaciar la página.
  // La delegación va primero: es la que más cambia lo que queda para los demás filtros.
  const delegationOk = !parsed.delegationId || scope.delegationId || delegationsFor(parsed).some((d) => d.id === parsed.delegationId);
  const query: CompetitionQuery = delegationOk ? parsed : { ...parsed, delegationId: undefined };

  type Facet = "sport" | "event" | "gender" | "round" | "status";
  const without = (omit: Facet) =>
    filterSessions(
      {
        ...query,
        day: 0,
        sportId: omit === "sport" ? scope.sportId : query.sportId,
        event: omit === "event" ? undefined : query.event,
        gender: omit === "gender" ? undefined : query.gender,
        round: omit === "round" ? undefined : query.round,
        status: omit === "status" ? undefined : query.status,
      },
      0,
    );
  const facetSports = new Set(without("sport").flatMap((s) => eventOf(s)?.sportId ?? []));
  const facetEvents = new Set(
    without("event").flatMap((s) => {
      const event = eventOf(s);
      return event ? [query.sportId ? slug(event.name) : `${event.sportId}--${slug(event.name)}`] : [];
    }),
  );
  const facetRounds = new Set(without("round").map((s) => slug(s.round)));
  const facetGenders = new Set(without("gender").flatMap((s) => eventOf(s)?.gender ?? []));
  const facetStatuses = new Set(without("status").map((s) => s.status));
  const facetDelegations = delegationsFor(query);
  const sessions = filterSessions(query);

  return {
    ...dayModel(q, query, scope),
    totalEvents: scope.sportId && !scope.delegationId && !scope.venueId
      ? q.listEvents({ sportId: scope.sportId }).length
      : new Set(inScope.map((s) => s.eventId)).size,
    medals: finalsOfSessions(sessions, scope.delegationId),
    rows: cardsOf(q, sessions),
    options: {
      sports: q.listSports().filter((s) => sportIds.has(s.id) && facetSports.has(s.id)).map((s) => ({ value: s.id, label: s.name })),
      events: eventOptions(query.sportId).filter((o) => facetEvents.has(o.value)),
      rounds: roundOptions(query.sportId).filter((o) => facetRounds.has(o.value)),
      delegations: facetDelegations.map((d) => ({ value: d.id, label: d.name })),
      genders: (["femenino", "masculino"] as const).filter((g) => facetGenders.has(g === "femenino" ? "Femenino" : "Masculino")),
      statuses: STATUS_ORDER.filter((s) => facetStatuses.has(s)),
    },
  };
};
