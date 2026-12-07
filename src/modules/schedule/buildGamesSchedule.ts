import type { getTranslations, TranslationKey } from "@/i18n/dictionary";
import type { Etapa } from "@/modules/competition/etapa";
import { getEvent, getSport, getVenue, listSessions } from "@/modules/competition/queries";
import type { Session } from "@/modules/competition/types";
import { VENUES as SEDES } from "@/modules/sedes/data";
import { VOLUNTEER_PERIOD } from "@/modules/voluntarios/data";
import {
  addDays,
  type GamesSchedule,
  type PhaseFamily,
  type ScheduleCompetition,
  type ScheduleEvent,
  type SchedulePending,
  type SchedulePhase,
} from "./gamesSchedule";
import { INSCRIPTION_STAGES, type InscriptionStage } from "./inscriptionCalendar";
import { CONGRESILLOS, MILESTONES } from "./program";

type T = ReturnType<typeof getTranslations>;

// PROVISIONAL: la intención de participación no tiene fase previa de la que colgar su apertura.
const CYCLE_START = "2025-07-01";
const REMINDER_DAYS = 3;
const REMINDER_STAGE: TranslationKey = "schedule.row.numeric";

// Actividades anunciadas sin fecha: van a la bandeja «Por confirmar» hasta que el Ministerio la publique.
const UNDATED: { id: string; title: TranslationKey; kind: SchedulePending["kind"] }[] = [
  { id: "appeals", title: "schedule.pending.appeals", kind: "inscription" },
  { id: "trainings", title: "schedule.pending.trainings", kind: "activity" },
  { id: "accreditation", title: "schedule.pending.accreditation", kind: "activity" },
];

/**
 * Apertura = día siguiente al cierre de la fase previa de la misma rama
 * (Nacionales o Paranacionales); una fase sin rama es previa de ambas.
 */
const previousClose = (stages: InscriptionStage[], i: number) => {
  const stage = stages[i];
  for (let j = i - 1; j >= 0; j -= 1) {
    const prev = stages[j];
    if (!prev.group || !stage.group) return prev.closesOn;
    if (prev.group !== stage.group && prev.label === stage.label) return prev.closesOn;
  }
  return undefined;
};

const FAMILY: Partial<Record<TranslationKey, PhaseFamily>> = {
  "schedule.row.intent": "intent",
  "schedule.row.numeric": "numeric",
  "schedule.group.longList": "longList",
  "schedule.group.nominal": "nominal",
};

const TRACK_SHORT: Partial<Record<TranslationKey, TranslationKey>> = {
  "schedule.row.national": "schedule.trackShort.national",
  "schedule.row.paraNational": "schedule.trackShort.para",
};

const buildPhases = (t: T): SchedulePhase[] =>
  INSCRIPTION_STAGES.map((stage, i) => {
    const prev = previousClose(INSCRIPTION_STAGES, i);
    const short = stage.group ? TRACK_SHORT[stage.label] : undefined;
    return {
      id: `phase-${i}`,
      family: FAMILY[stage.group ?? stage.label] ?? "intent",
      title: t(stage.group ?? stage.label),
      track: stage.group ? t(stage.label) : undefined,
      trackShort: short ? t(short) : undefined,
      start: prev ? addDays(prev, 1) : CYCLE_START,
      startTbc: true,
      end: stage.closesOn,
    };
  });

const phaseName = (p: SchedulePhase) => (p.track ? `${p.title} · ${p.track}` : p.title);

const buildDeadlines = (t: T, phases: SchedulePhase[]): ScheduleEvent[] =>
  phases.flatMap((phase, i) => {
    const isKey = INSCRIPTION_STAGES[i].label === REMINDER_STAGE && !INSCRIPTION_STAGES[i].group;
    const close: ScheduleEvent = {
      id: `close-${i}`,
      kind: "deadline",
      date: phase.end,
      time: "23:59",
      title: t("schedule.ev.closeTitle", { phase: phaseName(phase) }),
      short: t("schedule.ev.closeShort", { phase: phaseName(phase) }),
      meta: isKey ? t("schedule.ev.keyDate") : t("schedule.ev.closeMeta"),
      milestone: isKey,
      agenda: true,
    };
    if (!isKey) return [close];
    const reminder: ScheduleEvent = {
      id: `reminder-${i}`,
      kind: "notice",
      date: addDays(phase.end, -REMINDER_DAYS),
      title: t("schedule.ev.reminderTitle", { phase: phaseName(phase), n: REMINDER_DAYS }),
      short: t("schedule.ev.reminderShort", { n: REMINDER_DAYS }),
      meta: t("schedule.ev.reminderMeta", { phase: phaseName(phase), n: REMINDER_DAYS }),
      milestone: true,
      agenda: true,
    };
    return [reminder, close];
  });

// Va aparte de INSCRIPTION_STAGES: corre en paralelo a la inscripción, no encadenada a ella.
const buildVolunteers = (t: T): { phase: SchedulePhase; events: ScheduleEvent[] } => {
  const title = t("schedule.phase.volunteers");
  const short = t("schedule.phase.volunteersShort");
  const meta = t("schedule.ev.volunteersMeta");
  const phase: SchedulePhase = {
    id: "phase-volunteers",
    family: "volunteers",
    title,
    start: VOLUNTEER_PERIOD.start,
    startTbc: false,
    end: VOLUNTEER_PERIOD.end,
  };
  const events: ScheduleEvent[] = [
    {
      id: "open-volunteers",
      kind: "notice",
      date: phase.start,
      title: t("schedule.ev.openTitle", { phase: title }),
      short: t("schedule.ev.openShort", { phase: short }),
      meta,
      agenda: true,
    },
    {
      id: "close-volunteers",
      kind: "deadline",
      date: phase.end,
      time: "23:59",
      title: t("schedule.ev.closeTitle", { phase: title }),
      short: t("schedule.ev.closeShort", { phase: short }),
      meta,
      agenda: true,
    },
  ];
  return { phase, events };
};

const sedeOf = (venueId: string) => {
  const venue = getVenue(venueId);
  // Sin `sedeId` el modelo de competencia asume Bogotá (igual que `program.ts`).
  return SEDES.find((s) => s.slug === (venue?.sedeId ?? "bogota-dc"))?.name;
};

const isMedalFinal = (s: Session) => s.round === "Final" && Boolean(getEvent(s.eventId)?.awardsMedals);

/** Agrupa la programación por deporte: una barra por deporte y un evento por deporte y día. */
const buildCompetitions = (t: T) => {
  const bySport = new Map<string, Session[]>();
  for (const session of listSessions()) {
    const sportId = getEvent(session.eventId)?.sportId;
    if (!sportId) continue;
    bySport.set(sportId, [...(bySport.get(sportId) ?? []), session]);
  }

  const competitions: ScheduleCompetition[] = [];
  const events: ScheduleEvent[] = [];
  for (const [sportId, sessions] of bySport) {
    const sport = getSport(sportId);
    if (!sport) continue;
    const dates = [...new Set(sessions.map((s) => s.date))].sort();
    const place = [...new Set(sessions.flatMap((s) => sedeOf(s.venueId) ?? []))].join(", ");
    competitions.push({
      id: `comp-${sportId}`,
      sport: sport.name,
      place,
      start: dates[0],
      end: dates[dates.length - 1],
      finals: [...new Set(sessions.filter(isMedalFinal).map((s) => s.date))].sort(),
      para: sport.paralympic,
    });

    for (const date of dates) {
      const day = sessions.filter((s) => s.date === date);
      const final = day.some(isMedalFinal);
      const rounds = [...new Set(day.map((s) => s.round))].join(", ");
      events.push({
        id: `day-${sportId}-${date}`,
        kind: final ? "final" : "session",
        date,
        time: day.map((s) => s.time).sort()[0],
        title: sport.name,
        short: sport.name,
        meta: [place, rounds, final ? t("schedule.ev.medals") : ""].filter(Boolean).join(" · "),
      });
    }
  }
  competitions.sort((a, b) => a.start.localeCompare(b.start) || a.sport.localeCompare(b.sport));
  return { competitions, events };
};

const buildPending = (t: T, competitions: ScheduleCompetition[], events: ScheduleEvent[]): SchedulePending[] => {
  const pending: SchedulePending[] = [];
  if (!competitions.some((c) => !c.para)) {
    pending.push({ id: "comp-national", title: t("schedule.pending.nationalComp"), kind: "competition" });
  }
  if (!competitions.some((c) => c.para)) {
    pending.push({ id: "comp-para", title: t("schedule.pending.paraComp"), kind: "competition" });
  }
  for (const m of MILESTONES) {
    if (m.date) {
      events.push({
        id: `ceremony-${m.id}`,
        kind: "ceremony",
        date: m.date,
        title: t(`program.${m.id}`),
        short: t(`program.${m.id}`),
        meta: t("schedule.pending.kind.ceremony"),
        milestone: true,
        agenda: true,
      });
    } else {
      pending.push({ id: `ceremony-${m.id}`, title: t(`program.${m.id}`), kind: "ceremony" });
    }
  }
  const dated = Object.entries(CONGRESILLOS);
  for (const [sportId, c] of dated) {
    const name = getSport(sportId)?.name ?? sportId;
    events.push({
      id: `congresillo-${sportId}`,
      kind: "congresillo",
      date: c.date,
      time: c.time,
      title: t("schedule.ev.congresillo", { sport: name }),
      short: t("schedule.ev.congresillo", { sport: name }),
      meta: t("schedule.pending.kind.activity"),
      milestone: true,
    });
  }
  if (competitions.some((c) => !CONGRESILLOS[c.id.replace(/^comp-/, "")])) {
    pending.push({ id: "congresillos", title: t("schedule.pending.congresillos"), kind: "activity" });
  }
  for (const u of UNDATED) pending.push({ id: u.id, title: t(u.title), kind: u.kind });
  return pending;
};

/** Cronograma completo, ya traducido y serializable para el cliente. */
export const buildGamesSchedule = (t: T, etapa?: Etapa): GamesSchedule => {
  const phases = buildPhases(t);
  const volunteers = buildVolunteers(t);
  // Sin contenido cargado no hay programación deportiva: las fechas de los Juegos quedan por confirmar.
  const { competitions, events: sessionEvents } =
    etapa === "sin-contenido" ? { competitions: [], events: [] } : buildCompetitions(t);
  // `buildDeadlines` lee INSCRIPTION_STAGES por índice: voluntarios se suma después.
  const events = [...buildDeadlines(t, phases), ...volunteers.events, ...sessionEvents];
  const pending = buildPending(t, competitions, events);
  events.sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "").localeCompare(b.time ?? ""));
  return {
    phases: [...phases, volunteers.phase],
    competitions,
    events,
    pending,
    // Las sesiones salen del modelo de ejemplo de la final (`FINAL_START_DATE`).
    example: competitions.length > 0,
  };
};
