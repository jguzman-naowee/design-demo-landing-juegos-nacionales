import { listEvents, listSessions, listSports, getVenue } from "@/modules/competition/queries";
import { VENUES } from "@/modules/sedes/data";

/**
 * Programa deportivo. PROVISIONAL (D3): sale del modelo de ejemplo de la final y
 * de las constantes de abajo. Mapeo Excel → modelo: `docs/programa-excel-mapeo.md`.
 */

export interface Milestone {
  id: "opening" | "closing";
  /** «AAAA-MM-DD». Sin fecha oficial se muestra «Por confirmar». */
  date?: string;
}

export const MILESTONES: Milestone[] = [{ id: "opening" }, { id: "closing" }];

/** Congresillo técnico por deporte. Vacío hasta que llegue el Excel del Ministerio. */
export const CONGRESILLOS: Record<string, { date: string; time?: string }> = {};

export interface ProgramRow {
  sportId: string;
  name: string;
  modalities: string[];
  /** Fechas «AAAA-MM-DD» con competencia. */
  dates: string[];
  congresillo?: { date: string; time?: string };
  venues: string[];
  sedes: string[];
}

const sedeName = (id?: string) => VENUES.find((v) => v.slug === (id ?? "bogota-dc"))?.name;

export const buildProgram = (): ProgramRow[] =>
  listSports().flatMap((sport) => {
    const events = listEvents({ sportId: sport.id });
    if (events.length === 0) return [];
    const sessions = listSessions({ sportId: sport.id });
    const venues = [...new Set(sessions.map((s) => getVenue(s.venueId)).flatMap((v) => v ?? []))];
    return [{
      sportId: sport.id,
      name: sport.name,
      modalities: [...new Set(events.map((e) => e.name))],
      dates: [...new Set(sessions.map((s) => s.date))].sort(),
      congresillo: CONGRESILLOS[sport.id],
      venues: venues.map((v) => v.name.replace(/\s*\(ejemplo\)$/, "")),
      sedes: [...new Set(venues.flatMap((v) => sedeName(v.sedeId) ?? []))],
    }];
  });
