import type { GamesSchedule, PhaseFamily } from "./gamesSchedule";

/** Clases por familia, escritas enteras para que Tailwind las genere. */
export const PHASE_COLOR: Record<PhaseFamily, { solid: string; soft: string; border: string; text: string }> = {
  intent: { solid: "bg-phase-intent", soft: "bg-phase-intent-50", border: "border-phase-intent", text: "text-phase-intent" },
  numeric: { solid: "bg-brand-primary", soft: "bg-brand-primary-50", border: "border-brand-primary", text: "text-brand-primary" },
  longList: { solid: "bg-phase-longlist", soft: "bg-phase-longlist-50", border: "border-phase-longlist", text: "text-phase-longlist" },
  nominal: { solid: "bg-phase-nominal", soft: "bg-phase-nominal-50", border: "border-phase-nominal", text: "text-phase-nominal" },
  volunteers: { solid: "bg-phase-volunteers", soft: "bg-phase-volunteers-50", border: "border-phase-volunteers", text: "text-phase-volunteers" },
  games: { solid: "bg-phase-games", soft: "bg-phase-games-50", border: "border-phase-games", text: "text-phase-games" },
  para: { solid: "bg-para", soft: "bg-para-50", border: "border-para", text: "text-para" },
};

export interface BandMember {
  start: string;
  end: string;
  trackShort?: string;
}

/** Franja del mes: una familia de fase, o el periodo de competencia de una rama. */
export interface PhaseBand {
  id: string;
  family: PhaseFamily;
  name: string;
  members: BandMember[];
  competition: boolean;
}

/** Fases agrupadas por familia (Lista larga N y P = una franja) más los Juegos. */
export const phaseBands = (schedule: GamesSchedule, names: { national: string; para: string }): PhaseBand[] => {
  const bands: PhaseBand[] = [];
  for (const p of schedule.phases) {
    const band = bands.find((b) => b.family === p.family);
    const member = { start: p.start, end: p.end, trackShort: p.trackShort };
    if (band) band.members.push(member);
    else bands.push({ id: `band-${p.family}`, family: p.family, name: p.title, members: [member], competition: false });
  }
  for (const [family, para] of [["games", false], ["para", true]] as const) {
    const items = schedule.competitions.filter((c) => c.para === para);
    if (!items.length) continue;
    bands.push({
      id: `band-${family}`,
      family,
      name: para ? names.para : names.national,
      members: [{ start: items.map((c) => c.start).sort()[0], end: items.map((c) => c.end).sort().at(-1)! }],
      competition: true,
    });
  }
  return bands;
};
