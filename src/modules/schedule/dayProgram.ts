import { diaDeEtapa, type Etapa } from "@/modules/competition/etapa";
import { competition } from "@/modules/competition/queries";
import type { CompetitionEvent, SessionStatus } from "@/modules/competition/types";
import { venueHref } from "@/modules/sedes/links";

/** Una competencia de la jornada, plana y sin resultados: es lo que viaja al navegador. */
export interface DayProgramItem {
  id: string;
  /** Día de la final, desde 1. */
  day: number;
  /** «HH:mm». */
  time: string;
  sportName: string;
  eventId: string;
  event: string;
  gender: CompetitionEvent["gender"];
  category: string;
  round: string;
  venueName: string;
  /** Perfil del escenario, si tiene. */
  venueHref?: string;
  status: SessionStatus;
}

export interface DayProgramData {
  items: DayProgramItem[];
}

/**
 * REGLA: sin eventos publicados no hay «Programación del día» y las tarjetas de estado
 * vuelven a ir en línea, una al lado de la otra. Por ahora (demo) se muestra igual.
 */
export const SHOW_DAY_PROGRAM_WITHOUT_EVENTS = true;

export const shouldShowDayProgram = (data: DayProgramData) =>
  data.items.length > 0 || SHOW_DAY_PROGRAM_WITHOUT_EVENTS;

/** Todas las sesiones de la final, de la más temprana a la última dentro de cada día. */
export const buildDayProgram = (): DayProgramData => {
  const items = competition.listSessions({}).flatMap((session): DayProgramItem[] => {
    const event = competition.getEvent(session.eventId);
    const sport = event && competition.getSport(event.sportId);
    if (!event || !sport) return [];
    return [
      {
        id: session.id,
        day: session.day,
        time: session.time,
        sportName: sport.name,
        eventId: event.id,
        event: event.name,
        gender: event.gender,
        category: event.category,
        round: session.round,
        venueName: competition.getVenue(session.venueId)?.name ?? session.venueId,
        venueHref: venueHref(competition.getVenue(session.venueId)),
        status: session.status,
      },
    ];
  });

  items.sort(
    (a, b) => a.day - b.day || a.time.localeCompare(b.time) || a.sportName.localeCompare(b.sportName, "es"),
  );

  return { items };
};

/** La jornada que se muestra en una etapa: la de hoy o la siguiente con competencias; con todo jugado, la última. */
export const programOfEtapa = (data: DayProgramData, etapa: Etapa): { rows: DayProgramItem[]; total: number } => {
  // Sin contenido no hay programación cargada, aunque el modelo de ejemplo la tenga.
  if (etapa === "sin-contenido") return { rows: [], total: 0 };
  const cut = diaDeEtapa(etapa);
  const items = data.items.map((item) => ({
    ...item,
    status: (item.day < cut ? "finished" : item.day === cut ? "live" : "scheduled") as SessionStatus,
  }));
  const day = items.find((item) => item.day >= Math.max(cut, 1))?.day ?? items.at(-1)?.day;
  return { rows: items.filter((item) => item.day === day), total: items.length };
};
