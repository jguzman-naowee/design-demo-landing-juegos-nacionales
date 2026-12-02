import { competition } from "@/modules/competition/queries";
import type { CompetitionEvent, SessionStatus } from "@/modules/competition/types";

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
        status: session.status,
      },
    ];
  });

  items.sort(
    (a, b) => a.day - b.day || a.time.localeCompare(b.time) || a.sportName.localeCompare(b.sportName, "es"),
  );

  return { items };
};
