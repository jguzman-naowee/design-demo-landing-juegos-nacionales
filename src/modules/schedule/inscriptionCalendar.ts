import type { TranslationKey } from "@/i18n/dictionary";

/** Etapa de inscripción: se edita aquí y la tabla y las tarjetas se rearman solas. */
export interface InscriptionStage {
  /** Fecha de cierre, ISO `AAAA-MM-DD` (hora de Colombia). */
  closesOn: string;
  /** Grupo que comparten varias etapas; las filas del mismo grupo van seguidas. */
  group?: TranslationKey;
  label: TranslationKey;
  /** Fecha de apertura, ISO `AAAA-MM-DD`. */
  opensOn: string;
}

export type StageStatus = "closed" | "next" | "upcoming";

/** Arte original, que se sigue ofreciendo como descarga. */
export const INSCRIPTION_CALENDAR_PNG = "/images/Calendario.png";

// Fechas de la revisión del cliente (07-dic-2026).
export const INSCRIPTION_STAGES: InscriptionStage[] = [
  { label: "schedule.row.intent", opensOn: "2026-08-01", closesOn: "2026-08-30" },
  { label: "schedule.row.numeric", opensOn: "2027-03-01", closesOn: "2027-03-30" },
  { group: "schedule.group.longList", label: "schedule.row.national", opensOn: "2027-05-01", closesOn: "2027-05-30" },
  { group: "schedule.group.longList", label: "schedule.row.paraNational", opensOn: "2027-06-01", closesOn: "2027-06-30" },
  { group: "schedule.group.nominal", label: "schedule.row.national", opensOn: "2027-09-01", closesOn: "2027-09-30" },
  { group: "schedule.group.nominal", label: "schedule.row.paraNational", opensOn: "2027-10-01", closesOn: "2027-10-30" },
];

// Colombia no tiene horario de verano: el día cierra a las 24:00 en UTC-5.
const endOfDayInBogota = (iso: string) =>
  new Date(`${iso}T23:59:59.999-05:00`).getTime();

/** Columnas de la tabla: las fechas de cierre, únicas y en orden. */
export const getDeadlines = (stages: InscriptionStage[]) =>
  [...new Set(stages.map((s) => s.closesOn))].sort();

/** Estado de cada etapa frente a `now`: la primera sin cerrar es la próxima. */
export const getStageStatuses = (
  stages: InscriptionStage[],
  now: Date,
): StageStatus[] => {
  const closed = stages.map(
    (s) => endOfDayInBogota(s.closesOn) < now.getTime(),
  );
  const nextDate = getDeadlines(stages).find(
    (d) => endOfDayInBogota(d) >= now.getTime(),
  );
  return stages.map((s, i) =>
    closed[i] ? "closed" : s.closesOn === nextDate ? "next" : "upcoming",
  );
};

/** Filas agrupadas por `group` consecutivo, para un `<tbody>` por grupo. */
export const groupStages = (stages: InscriptionStage[]) =>
  stages.reduce<
    {
      group?: TranslationKey;
      items: { stage: InscriptionStage; index: number }[];
    }[]
  >((acc, stage, index) => {
    const last = acc.at(-1);
    if (last && last.group === stage.group) last.items.push({ stage, index });
    else acc.push({ group: stage.group, items: [{ stage, index }] });
    return acc;
  }, []);

// Abreviaturas del diccionario y no de Intl: Intl dice «sept» y cambia según el ICU.
const MONTH_KEYS: TranslationKey[] = [
  "schedule.month.jan",
  "schedule.month.feb",
  "schedule.month.mar",
  "schedule.month.apr",
  "schedule.month.may",
  "schedule.month.jun",
  "schedule.month.jul",
  "schedule.month.aug",
  "schedule.month.sep",
  "schedule.month.oct",
  "schedule.month.nov",
  "schedule.month.dec",
];

/** Partes de una fecha ISO; `full` es la lectura completa para lectores de pantalla. */
export const formatDeadline = (iso: string, locale: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  const full = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
  return { day, monthKey: MONTH_KEYS[month - 1], year, full };
};
