import { listEvents, listSessions, listSports, getVenue } from "@/modules/competition/queries";
import { FINAL_DAYS, FINAL_START_DATE } from "@/modules/competition/constants";
import { VENUES } from "@/modules/sedes/data";
import { venueHref } from "@/modules/sedes/links";

/**
 * Programa deportivo. PROVISIONAL (D3): sale del modelo de ejemplo de la final y
 * de las constantes de abajo. Mapeo Excel → modelo: `docs/programa-excel-mapeo.md`.
 */

export interface Milestone {
  id: "opening" | "closing";
  /** «AAAA-MM-DD». Sin fecha oficial se muestra «Por confirmar». */
  date?: string;
  /** Fecha de ejemplo (la del modelo de la final): se marca y no aparece en «sin-contenido». */
  sample?: boolean;
}

const finalEnd = (() => { const d = new Date(`${FINAL_START_DATE}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + FINAL_DAYS - 1); return d.toISOString().slice(0, 10); })();

// DC-318: con la final en el marco de tiempo, apertura y cierre no pueden seguir «Por confirmar».
export const MILESTONES: Milestone[] = [
  { id: "opening", date: FINAL_START_DATE, sample: true },
  { id: "closing", date: finalEnd, sample: true },
];

/** Congresillo técnico por deporte. Vacío hasta que llegue el Excel del Ministerio. */
export const CONGRESILLOS: Record<string, { date: string; time?: string }> = {};

export interface ProgramRow {
  sportId: string;
  name: string;
  modalities: string[];
  /** Fechas «AAAA-MM-DD» con competencia. */
  dates: string[];
  congresillo?: { date: string; time?: string };
  /** `href` solo si el escenario tiene perfil (pertenece a una sede publicada). */
  venues: { id: string; name: string; href?: string }[];
  sedes: { slug: string; name: string }[];
}

const sedeOf = (id?: string) => VENUES.find((v) => v.slug === (id ?? "bogota-dc"));

export const buildProgram = (): ProgramRow[] =>
  listSports().flatMap((sport) => {
    const events = listEvents({ sportId: sport.id });
    if (events.length === 0) return [];
    const sessions = listSessions({ sportId: sport.id });
    const venues = [...new Set(sessions.map((s) => getVenue(s.venueId)).flatMap((v) => v ?? []))];
    return [{
      sportId: sport.id,
      name: sport.name,
      modalities: [...new Set(events.map((e) => e.modality))],
      dates: [...new Set(sessions.map((s) => s.date))].sort(),
      congresillo: CONGRESILLOS[sport.id],
      venues: venues.map((v) => ({ id: v.id, name: v.name, href: venueHref(v) })),
      sedes: [...new Map(venues.flatMap((v) => { const s = sedeOf(v.sedeId); return s ? [[s.slug, { slug: s.slug, name: s.name }] as const] : []; })).values()],
    }];
  });
