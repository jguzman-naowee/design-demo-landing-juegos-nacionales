import type { CompetitionQueries } from "./core";
import type { Session } from "./types";

export interface SportBucket<T> {
  sportId: string;
  name: string;
  rows: T[];
}

/** Agrupa filas por deporte, en el orden en que aparece cada uno. */
export const groupBySport = <T extends { session: Session }>(
  rows: T[],
  { getEvent, getSport }: Pick<CompetitionQueries, "getEvent" | "getSport">,
): SportBucket<T>[] => {
  const buckets = new Map<string, SportBucket<T>>();
  for (const row of rows) {
    const sportId = getEvent(row.session.eventId)?.sportId;
    if (!sportId) continue;
    const bucket = buckets.get(sportId) ?? { sportId, name: getSport(sportId)?.name ?? sportId, rows: [] };
    bucket.rows.push(row);
    buckets.set(sportId, bucket);
  }
  return [...buckets.values()];
};
