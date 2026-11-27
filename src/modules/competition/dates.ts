import { listSessions } from "./queries";

/** Primer y último día con competencia de un deporte («AAAA-MM-DD»); `null` si no hay sesiones. */
export const sportDateRange = (sportId: string): { start: string; end: string } | null => {
  const dates = listSessions({ sportId }).map((session) => session.date).sort();
  return dates.length ? { start: dates[0], end: dates[dates.length - 1] } : null;
};

/** «12 nov – 17 nov», o un solo día si empieza y termina el mismo. */
export const formatDateRange = (locale: string, range: { start: string; end: string }) => {
  const fmt = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
  const part = (date: string) => fmt.format(new Date(`${date}T00:00:00Z`)).replace(".", "");
  return range.start === range.end ? part(range.start) : `${part(range.start)} – ${part(range.end)}`;
};
