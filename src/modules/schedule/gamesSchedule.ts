/**
 * Modelo del «Cronograma de los Juegos». Solo tipos y aritmética de fechas sobre
 * «AAAA-MM-DD»: lo importan los componentes de cliente, así que no toca datos.
 */

/** Familia de fase: decide el color, igual en línea de tiempo, mes y tarjetas. */
export type PhaseFamily = "intent" | "numeric" | "longList" | "nominal" | "volunteers" | "games" | "para";

/** Fase de inscripción. `startTbc`: la fecha de apertura no es oficial. */
export interface SchedulePhase {
  id: string;
  family: PhaseFamily;
  title: string;
  /** Rama («Nacionales», «Paranacionales») cuando la fase se parte en dos. */
  track?: string;
  /** Inicial de la rama para rótulos combinados («N y P»). */
  trackShort?: string;
  start: string;
  startTbc: boolean;
  end: string;
}

/** Competencias de un deporte: primer y último día, y días con final con medalla. */
export interface ScheduleCompetition {
  id: string;
  sport: string;
  /** Sedes donde se juega. */
  place: string;
  start: string;
  end: string;
  finals: string[];
  para: boolean;
}

export type ScheduleEventKind = "deadline" | "notice" | "ceremony" | "congresillo" | "session" | "final";

/** Algo que pasa un día concreto: cierre, aviso, ceremonia, congresillo o jornada de un deporte. */
export interface ScheduleEvent {
  id: string;
  kind: ScheduleEventKind;
  date: string;
  /** «HH:mm». Sin hora se muestra un guion. */
  time?: string;
  title: string;
  /** Rótulo corto del chip del mes. */
  short: string;
  meta: string;
  /** Va como rombo en la fila «Actividades» de la línea de tiempo. */
  milestone?: boolean;
  /** Entra en «Próximas fechas». */
  agenda?: boolean;
  /** Jornada de un deporte: enlaces a su perfil, a la sede (con bandera) y a cada prueba del día. */
  sportHref?: string;
  sede?: { slug: string; name: string; initials: string; hasFlag?: boolean };
  rounds?: { label: string; href: string }[];
  medals?: boolean;
}

export type PendingKind = "inscription" | "competition" | "ceremony" | "activity";

export interface SchedulePending {
  id: string;
  title: string;
  kind: PendingKind;
}

export interface GamesSchedule {
  phases: SchedulePhase[];
  competitions: ScheduleCompetition[];
  events: ScheduleEvent[];
  pending: SchedulePending[];
  /** Las fechas de competencia son de ejemplo: la UI avisa «Datos de ejemplo». */
  example: boolean;
}

// ── Fechas ───────────────────────────────────────────────────────────────
// Todo en UTC sobre «AAAA-MM-DD»: el día de calendario no depende del huso del navegador.

const toUtc = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export const addDays = (iso: string, days: number) => fromUtc(toUtc(iso) + days * 864e5);

export const daysBetween = (from: string, to: string) => Math.round((toUtc(to) - toUtc(from)) / 864e5);

/** Milisegundos UTC del día, para posicionar en la línea de tiempo. */
export const dayMs = toUtc;

/** «AAAA-MM» del día. */
export const monthOf = (iso: string) => iso.slice(0, 7);

export const addMonths = (month: string, n: number) => {
  const [y, m] = month.split("-").map(Number);
  const total = y * 12 + (m - 1) + n;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
};

/** Meses de `from` a `to` («AAAA-MM»). */
export const monthsBetween = (from: string, to: string) => {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  return (ty - fy) * 12 + (tm - fm);
};

export const daysInMonth = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
};

/** Día de la semana, lunes = 0. */
export const weekdayMon0 = (iso: string) => (new Date(toUtc(iso)).getUTCDay() + 6) % 7;

export type PhaseStatus = "closed" | "active" | "next" | "upcoming";

/** Estado frente a `today`; solo la primera fase por abrir es «próxima». */
export const phaseStatuses = (phases: SchedulePhase[], today: string): PhaseStatus[] => {
  // Voluntarios corre en paralelo a la inscripción: nunca es «la próxima fase».
  const inline = phases.filter((p) => p.family !== "volunteers");
  const nextStart = inline
    .filter((p) => p.start > today)
    .map((p) => p.start)
    .sort()[0];
  return phases.map((p) =>
    p.end < today
      ? "closed"
      : p.start <= today
        ? "active"
        : p.family !== "volunteers" && p.start === nextStart
          ? "next"
          : "upcoming",
  );
};
