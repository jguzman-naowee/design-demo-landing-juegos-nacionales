import { sportPictogram } from "@/modules/documents/sportPictograms";
import { VENUES as SEDES } from "@/modules/sedes/data";
import { resolveResult, type ResolvedResult } from "./calendarModel";
import { FINAL_DAYS } from "./constants";
import type { CompetitionQueries } from "./core";
import { diaDeEtapa, ETAPA_DEMO, type Etapa } from "./etapa";
import type { GenderSlug, Option } from "./selectors";
import type { CompetitionEvent, Session, SessionStatus } from "./types";

/**
 * Calendario por niveles, como el de JIN: deportes × días → pruebas × días →
 * una prueba con sus resultados, todo en la misma tarjeta. Puro y serializable:
 * lo arma el servidor o, en la copia estática, el navegador con el recorte.
 */

export type ExplorerRaw = Partial<Record<"deporte" | "prueba" | "dia" | "sede" | "delegacion" | "genero" | "categoria", string>>;

export interface ExplorerQuery {
  sportId?: string;
  /** Id de la prueba abierta (nivel 3). */
  eventId?: string;
  /** Pestaña de día del nivel 3; 0 = todos. */
  day: number;
  sedeId?: string;
  delegationId?: string;
  gender?: GenderSlug;
  category?: string;
}

export interface ExplorerCell {
  day: number;
  count: number;
  finals: number;
  live: boolean;
  /** Nivel 2: rondas del día («Grupos», «Final»). */
  rounds: string[];
}

export interface SportRow {
  sportId: string;
  name: string;
  pictogram?: string;
  events: number;
  finals: number;
  cells: ExplorerCell[];
}

export interface EventRow {
  eventId: string;
  name: string;
  gender: CompetitionEvent["gender"];
  category: string;
  status: SessionStatus;
  rounds: number;
  /** Quien va primero o ganó la última ronda con resultado. */
  leader?: string;
  cells: ExplorerCell[];
}

export interface RoundView {
  sessionId: string;
  round: string;
  day: number;
  time: string;
  venue: string;
  status: SessionStatus;
  final: boolean;
  /** Final oficial con medallas: los tres primeros llevan medalla. */
  medals: boolean;
  result?: ResolvedResult;
}

export interface EventDetail {
  eventId: string;
  name: string;
  gender: CompetitionEvent["gender"];
  category: string;
  status: SessionStatus;
  awardsMedals: boolean;
  /** Rondas de la pestaña elegida, de la más reciente a la más antigua. */
  rounds: RoundView[];
  /** Rondas por día, para las pestañas (índice = día − 1). */
  roundsByDay: number[];
  finalDays: boolean[];
  total: number;
}

export interface ExplorerModel {
  /** Día marcado como «Hoy»; 0 si ninguno (antes de empezar o con todo terminado). */
  today: number;
  query: ExplorerQuery;
  level: 1 | 2 | 3;
  /** Finales con medalla por día, con los filtros (índice = día − 1). */
  dayFinals: number[];
  sport?: { sportId: string; name: string; pictogram?: string; venue: string; events: number };
  sports: SportRow[];
  events: EventRow[];
  detail?: EventDetail;
  /** Hay filtros aplicados: separa «sin resultados» de «aún no hay». */
  filtered: boolean;
  options: {
    sports: Option[];
    /** Pruebas con sesiones bajo los demás filtros; `sportId` permite saltar de deporte al elegir una. */
    events: (Option & { sportId: string })[];
    sedes: Option[];
    delegations: Option[];
    categories: Option[];
    genders: GenderSlug[];
  };
}

const GENDERS: Record<GenderSlug, CompetitionEvent["gender"]> = { femenino: "Femenino", masculino: "Masculino" };

const statusOf = (sessions: Session[]): SessionStatus =>
  sessions.some((s) => s.status === "live")
    ? "live"
    : sessions.length > 0 && sessions.every((s) => s.status === "finished")
      ? "finished"
      : "scheduled";

export const parseExplorerQuery = (q: CompetitionQueries, raw: ExplorerRaw): ExplorerQuery => {
  const sportId = q.getSport(raw.deporte ?? "") ? raw.deporte : undefined;
  const event = raw.prueba ? q.getEvent(raw.prueba) : undefined;
  const day = Number(raw.dia);
  const categories = new Set(q.listEvents().map((e) => e.category));
  return {
    sportId,
    eventId: sportId && event?.sportId === sportId ? event.id : undefined,
    day: Number.isInteger(day) && day >= 1 && day <= FINAL_DAYS ? day : 0,
    sedeId: SEDES.some((s) => s.slug === raw.sede) ? raw.sede : undefined,
    delegationId: raw.delegacion && q.getDelegation(raw.delegacion) ? raw.delegacion : undefined,
    gender: raw.genero && Object.hasOwn(GENDERS, raw.genero) ? (raw.genero as GenderSlug) : undefined,
    category: raw.categoria && categories.has(raw.categoria) ? raw.categoria : undefined,
  };
};

/** Parámetros de la URL. Los filtros viajan en todos los niveles. */
export const explorerParams = (query: ExplorerQuery) => {
  const params = new URLSearchParams();
  const entries: [string, string | undefined][] = [
    ["deporte", query.sportId],
    ["prueba", query.eventId],
    ["dia", query.eventId && query.day ? String(query.day) : undefined],
    ["sede", query.sedeId],
    ["delegacion", query.delegationId],
    ["genero", query.gender],
    ["categoria", query.category],
  ];
  for (const [key, value] of entries) if (value) params.set(key, value);
  return params;
};

export const buildExplorerModel = (q: CompetitionQueries, raw: ExplorerRaw, etapa: Etapa = ETAPA_DEMO): ExplorerModel => {
  const query = parseExplorerQuery(q, raw);
  const sedeOf = (venueId: string) => q.getVenue(venueId)?.sedeId ?? "bogota-dc";
  const isFinal = (s: Session) => s.round === "Final" && !!q.getEvent(s.eventId)?.awardsMedals;

  // Sesiones con los filtros transversales; el deporte y la prueba los pone cada nivel.
  const filtered = (extra: { sportId?: string; eventId?: string } = {}) =>
    q
      .listSessions({
        sportId: extra.sportId,
        eventId: extra.eventId,
        gender: query.gender && GENDERS[query.gender],
        category: query.category,
        delegationId: query.delegationId,
      })
      .filter((s) => !query.sedeId || sedeOf(s.venueId) === query.sedeId);

  const cellsOf = (sessions: Session[]): ExplorerCell[] =>
    Array.from({ length: FINAL_DAYS }, (_, i) => {
      const day = i + 1;
      const ofDay = sessions.filter((s) => s.day === day);
      return {
        day,
        count: ofDay.length,
        finals: ofDay.filter(isFinal).length,
        live: ofDay.some((s) => s.status === "live"),
        rounds: [...new Set(ofDay.map((s) => s.round))],
      };
    });

  const scope = filtered({ sportId: query.sportId });
  const dayFinals = Array.from({ length: FINAL_DAYS }, (_, i) => scope.filter((s) => s.day === i + 1 && isFinal(s)).length);

  const sports: SportRow[] = query.sportId
    ? []
    : q.listSports().flatMap((sport) => {
        const sessions = scope.filter((s) => q.getEvent(s.eventId)?.sportId === sport.id);
        if (!sessions.length) return [];
        return [{
          sportId: sport.id,
          name: sport.name,
          pictogram: sportPictogram(sport.id),
          events: new Set(sessions.map((s) => s.eventId)).size,
          finals: sessions.filter(isFinal).length,
          cells: cellsOf(sessions),
        }];
      });

  const leaderOf = (sessions: Session[]) => {
    for (const s of [...sessions].reverse()) {
      const result = q.getResult(s.id);
      if (!result) continue;
      if (result.kind === "ranking") {
        const first = result.entries.find((e) => e.position === 1);
        return first ? q.getAthlete(first.athleteId)?.name ?? q.getDelegation(first.delegationId)?.name : undefined;
      }
      const winner = result.home.score >= result.away.score ? result.home : result.away;
      return q.getDelegation(winner.delegationId)?.name;
    }
    return undefined;
  };

  const events: EventRow[] = query.sportId
    ? q.listEvents({ sportId: query.sportId }).flatMap((event) => {
        const sessions = scope.filter((s) => s.eventId === event.id);
        if (!sessions.length) return [];
        return [{
          eventId: event.id,
          name: event.name,
          gender: event.gender,
          category: event.category,
          status: statusOf(sessions),
          rounds: sessions.length,
          leader: leaderOf(sessions),
          cells: cellsOf(sessions),
        }];
      })
    : [];

  let detail: EventDetail | undefined;
  const event = query.eventId ? q.getEvent(query.eventId) : undefined;
  if (event) {
    // El detalle muestra la prueba entera: sus rondas no dependen de los filtros.
    const sessions = q.listSessions({ eventId: event.id });
    const byDay = (day: number) => sessions.filter((s) => s.day === day);
    detail = {
      eventId: event.id,
      name: event.name,
      gender: event.gender,
      category: event.category,
      status: statusOf(sessions),
      awardsMedals: event.awardsMedals,
      total: sessions.length,
      roundsByDay: Array.from({ length: FINAL_DAYS }, (_, i) => byDay(i + 1).length),
      finalDays: Array.from({ length: FINAL_DAYS }, (_, i) => byDay(i + 1).some(isFinal)),
      rounds: sessions
        .filter((s) => !query.day || s.day === query.day)
        .reverse()
        .map((s) => {
          const result = q.getResult(s.id);
          return {
            sessionId: s.id,
            round: s.round,
            day: s.day,
            time: s.time,
            venue: q.getVenue(s.venueId)?.name ?? "",
            status: s.status,
            final: isFinal(s),
            medals: event.awardsMedals && result?.kind === "ranking" && !result.provisional && s.round === "Final",
            result: result && resolveResult(q, result),
          };
        }),
    };
  }

  const sport = query.sportId ? q.getSport(query.sportId) : undefined;
  const sportSessions = query.sportId ? q.listSessions({ sportId: query.sportId }) : [];
  const venues = [...new Set(sportSessions.map((s) => q.getVenue(s.venueId)?.name).filter(Boolean))];

  // Cada filtro solo ofrece lo que existe con los demás ya aplicados: nunca lleva a un resultado vacío.
  const facets = (): ExplorerModel["options"] => {
    const without = (omit: "sport" | "event" | "sede" | "delegation" | "gender" | "category", delegationId = query.delegationId) =>
      q
        .listSessions({
          sportId: omit === "sport" ? undefined : query.sportId,
          gender: omit === "gender" ? undefined : query.gender && GENDERS[query.gender],
          category: omit === "category" ? undefined : query.category,
          delegationId: omit === "delegation" ? delegationId : query.delegationId,
        })
        .filter((s) => omit === "sede" || !query.sedeId || sedeOf(s.venueId) === query.sedeId);
    const eventOf = (s: Session) => q.getEvent(s.eventId);
    const sportIds = new Set(without("sport").map((s) => eventOf(s)?.sportId));
    const sedeIds = new Set(without("sede").map((s) => sedeOf(s.venueId)));
    const genders = new Set(without("gender").map((s) => eventOf(s)?.gender));
    const categories = new Set(without("category").map((s) => eventOf(s)?.category));
    const eventIds = new Set(without("event").map((s) => s.eventId));
    return {
      sports: q.listSports().filter((s) => sportIds.has(s.id)).map((s) => ({ value: s.id, label: s.name })),
      events: q
        .listEvents({ sportId: query.sportId })
        .filter((e) => eventIds.has(e.id))
        .map((e) => ({
          value: e.id,
          sportId: e.sportId,
          label: [query.sportId ? "" : q.getSport(e.sportId)?.name, e.name, e.gender, e.category].filter(Boolean).join(" · "),
        })),
      sedes: SEDES.filter((s) => sedeIds.has(s.slug)).map((s) => ({ value: s.slug, label: s.name })),
      delegations: q.listDelegations()
        .filter((d) => without("delegation", d.id).length > 0)
        .map((d) => ({ value: d.id, label: d.name })),
      categories: [...categories].flatMap((c) => (c ? [{ value: c, label: c }] : [])),
      genders: (Object.keys(GENDERS) as GenderSlug[]).filter((g) => genders.has(GENDERS[g])),
    };
  };

  return {
    today: diaDeEtapa(etapa),
    query,
    level: detail ? 3 : query.sportId ? 2 : 1,
    dayFinals,
    sport: sport && {
      sportId: sport.id,
      name: sport.name,
      pictogram: sportPictogram(sport.id),
      venue: venues.join(" · "),
      events: q.listEvents({ sportId: sport.id }).length,
    },
    sports,
    events,
    detail,
    filtered: Boolean(query.sedeId || query.delegationId || query.gender || query.category),
    options: facets(),
  };
};
