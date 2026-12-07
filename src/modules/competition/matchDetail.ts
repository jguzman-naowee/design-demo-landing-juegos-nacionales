import { makeRandom } from "@/lib/seeded-random";
import { ATHLETES, FIRST_F, FIRST_M, SURNAMES } from "@/modules/athletes/fixtures";
import type { Etapa } from "./etapa";
import { EVENTS, REGISTRATIONS, SESSIONS } from "./fixtures";
import { datosDe } from "./porEtapa";
import type { LineupPlayer, MatchPeriod, PeriodKind, Session } from "./types";

// Nóminas y parciales de ejemplo. Generador propio por clave: una sola tirada en
// `fixtures.ts` cambiaría todos los marcadores y el medallero.

interface TeamFormat {
  /** Posición de cada titular; un número si el deporte no tiene posiciones. */
  starters: string[] | number;
  bench: string[] | number;
  periods?: { kind: PeriodKind; count: number };
}

const HALVES = { kind: "half", count: 2 } as const;
const QUARTERS = { kind: "quarter", count: 4 } as const;
const FUTSAL: TeamFormat = {
  starters: ["Portero", "Cierre", "Ala", "Ala", "Pívot"],
  bench: ["Portero", "Cierre", "Ala", "Ala", "Pívot", "Ala", "Cierre"],
  periods: HALVES,
};
const DIAMOND: TeamFormat = {
  starters: [
    "Lanzador", "Receptor", "Primera base", "Segunda base", "Tercera base",
    "Campocorto", "Jardinero izquierdo", "Jardinero central", "Jardinero derecho",
  ],
  bench: ["Lanzador", "Lanzador", "Receptor", "Jardinero", "Infielder", "Infielder", "Jardinero"],
};

const FORMATS: Record<string, TeamFormat> = {
  futbol: {
    starters: ["Portero", "Defensa", "Defensa", "Defensa", "Defensa", "Mediocampista", "Mediocampista", "Mediocampista", "Mediocampista", "Delantero", "Delantero"],
    bench: ["Portero", "Defensa", "Defensa", "Mediocampista", "Mediocampista", "Delantero", "Delantero"],
    periods: HALVES,
  },
  "futbol-sala": FUTSAL,
  "futbol-salon": FUTSAL,
  "baloncesto-5x5": {
    starters: ["Base", "Escolta", "Alero", "Ala-pívot", "Pívot"],
    bench: ["Base", "Escolta", "Alero", "Alero", "Ala-pívot", "Pívot", "Escolta"],
    periods: QUARTERS,
  },
  "baloncesto-3x3": { starters: 3, bench: 1 },
  balonmano: {
    starters: ["Portero", "Extremo izquierdo", "Lateral izquierdo", "Central", "Lateral derecho", "Extremo derecho", "Pivote"],
    bench: ["Portero", "Extremo", "Lateral", "Central", "Lateral", "Extremo", "Pivote"],
    periods: HALVES,
  },
  // El marcador del voleibol es de sets ganados: no se parte por tiempos.
  "voleibol-coliseo": {
    starters: ["Armador", "Opuesto", "Central", "Central", "Receptor", "Receptor"],
    bench: ["Líbero", "Armador", "Opuesto", "Central", "Receptor", "Receptor"],
  },
  "voleibol-playa": { starters: 2, bench: 0 },
  "polo-acuatico": {
    starters: ["Portero", "Boya", "Defensa", "Defensa", "Extremo", "Extremo", "Lanzador"],
    bench: ["Portero", "Boya", "Defensa", "Extremo", "Lanzador", "Defensa"],
    periods: QUARTERS,
  },
  rugby: {
    starters: ["Pilar", "Talonador", "Pilar", "Medio scrum", "Apertura", "Centro", "Wing"],
    bench: ["Pilar", "Medio scrum", "Centro", "Wing", "Talonador"],
    periods: HALVES,
  },
  beisbol: DIAMOND,
  sofbol: DIAMOND,
  porrismo: { starters: 16, bench: 0 },
  "natacion-artistica": { starters: 8, bench: 0 },
  tejo: { starters: 4, bench: 0 },
};
const DEFAULT_FORMAT: TeamFormat = { starters: 6, bench: 4 };

/** Semilla estable a partir de un texto (FNV-1a). */
const seedOf = (key: string) => {
  let hash = 2166136261;
  for (const char of key) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
};

const sessionsById = new Map(SESSIONS.map((s) => [s.id, s]));
const eventsById = new Map(EVENTS.map((e) => [e.id, e]));
const athleteNames = new Set(ATHLETES.map((a) => a.name));
const lineups = new Map<string, LineupPlayer[]>();

const slotsOf = (spec: string[] | number): (string | undefined)[] =>
  typeof spec === "number" ? Array.from({ length: spec }, () => undefined) : spec;

/** Nómina de una delegación en una prueba: la misma en todos sus partidos. */
export const lineupOf = (eventId: string, delegationId: string): LineupPlayer[] => {
  const key = `${eventId}:${delegationId}`;
  const cached = lineups.get(key);
  if (cached) return cached;
  const event = eventsById.get(eventId);
  if (!event) return [];

  const next = makeRandom(seedOf(key));
  const format = FORMATS[event.sportId] ?? DEFAULT_FORMAT;
  const starters = slotsOf(format.starters);
  const slots = [...starters, ...slotsOf(format.bench)];

  // Primero los inscritos, que tienen ficha; el resto se completa con nombres de ejemplo.
  const players: { name: string; athleteId?: string }[] = REGISTRATIONS
    .filter((r) => r.eventId === eventId && r.delegationId === delegationId)
    .flatMap((r) => {
      const athlete = ATHLETES.find((a) => a.id === r.athleteId);
      return athlete ? [{ name: athlete.name, athleteId: athlete.id }] : [];
    })
    .slice(0, slots.length);
  const used = new Set(players.map((p) => p.name));
  const firsts = event.gender === "Femenino" ? FIRST_F : FIRST_M;
  while (players.length < slots.length) {
    const name = `${firsts[next(firsts.length)]} ${SURNAMES[next(SURNAMES.length)]} ${SURNAMES[next(SURNAMES.length)]}`;
    if (used.has(name) || athleteNames.has(name)) continue;
    used.add(name);
    players.push({ name });
  }
  for (let i = players.length - 1; i > 0; i -= 1) {
    const j = next(i + 1);
    [players[i], players[j]] = [players[j], players[i]];
  }

  // Dorsales únicos y crecientes por puesto: el portero queda con el más bajo.
  const numbers = new Set<number>();
  while (numbers.size < slots.length) numbers.add(1 + next(slots.length + 9));
  const sorted = [...numbers].sort((a, b) => a - b);

  const lineup = slots.map((position, index) => ({
    ...players[index],
    number: sorted[index],
    ...(position && { position }),
    starter: index < starters.length,
  }));
  lineups.set(key, lineup);
  return lineup;
};

/** Reparte un total en `count` parciales al azar que suman exactamente el total. */
const split = (total: number, count: number, next: (max: number) => number) => {
  const parts: number[] = [];
  let left = total;
  for (let i = 0; i < count - 1; i += 1) {
    const part = next(Math.min(left, Math.ceil(total / count) + 1) + 1);
    parts.push(part);
    left -= part;
  }
  return [...parts, left];
};

/** Parciales del partido. En juego, solo la primera mitad de los periodos. */
export const periodsOf = (sessionId: string, etapa?: Etapa): MatchPeriod[] => {
  const session = sessionsById.get(sessionId);
  const result = datosDe(etapa).getResult(sessionId);
  const event = session && eventsById.get(session.eventId);
  const periods = event && FORMATS[event.sportId]?.periods;
  if (!periods || result?.kind !== "match") return [];

  const next = makeRandom(seedOf(sessionId));
  const count = result.provisional ? Math.ceil(periods.count / 2) : periods.count;
  const home = split(result.home.score, count, next);
  const away = split(result.away.score, count, next);
  return home.map((score, index) => ({ kind: periods.kind, n: index + 1, home: score, away: away[index] }));
};

/** Partidos con rivales definidos: los únicos que tienen página de detalle. */
export const matchSessions = (eventId?: string): Session[] =>
  SESSIONS.filter((s) => s.sides && (!eventId || s.eventId === eventId));
