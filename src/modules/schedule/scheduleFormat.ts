import { dayMs } from "./gamesSchedule";

// Siempre en UTC: las fechas del cronograma son días de calendario, no instantes.
const fmt = (locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** «30 mar». */
export const shortDate = (iso: string, locale: string) =>
  fmt(locale, { day: "numeric", month: "short" }).format(dayMs(iso)).replace(".", "");

/** «30 de marzo de 2027». */
export const longDate = (iso: string, locale: string) =>
  fmt(locale, { day: "numeric", month: "long", year: "numeric" }).format(dayMs(iso));

/** «30 de marzo». */
export const dayMonth = (iso: string, locale: string) =>
  fmt(locale, { day: "numeric", month: "long" }).format(dayMs(iso));

/** «Noviembre de 2027» a partir de «AAAA-MM». */
export const monthTitle = (month: string, locale: string) =>
  capitalize(fmt(locale, { month: "long", year: "numeric" }).format(dayMs(`${month}-01`)));

/** «nov 27» para la ficha de la agenda. */
export const monthYearShort = (iso: string, locale: string) =>
  `${fmt(locale, { month: "short" }).format(dayMs(iso)).replace(".", "")} ${iso.slice(2, 4)}`;

/** «jul» a partir de «AAAA-MM». */
export const monthShort = (month: string, locale: string) =>
  fmt(locale, { month: "short" }).format(dayMs(`${month}-01`)).replace(".", "");

/** Rango con el final completo; dentro del mismo mes, el inicio va solo con el día. */
export const rangeParts = (from: string, to: string, locale: string) => ({
  from: from.slice(0, 7) === to.slice(0, 7) ? String(Number(from.slice(8))) : shortDate(from, locale),
  to: longDate(to, locale),
});
