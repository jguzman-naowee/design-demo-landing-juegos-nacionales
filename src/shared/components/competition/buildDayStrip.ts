import type { TranslationKey } from "@/i18n/dictionary";
import type { Locale } from "@/i18n/locales";
import { CURRENT_DAY, FINAL_DAYS, FINAL_START_DATE } from "@/modules/competition/constants";
import type { DayStripItem } from "./DayStrip";

// Días vacíos a cada lado para que la tira no deje huecos en pantallas anchas.
const PAD_DAYS = 4;

const dateOf = (day: number) => {
  const date = new Date(`${FINAL_START_DATE}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + day - 1);
  return date;
};

// UTC: el día de la final no debe depender de dónde se lea.
const part = (locale: Locale, day: number, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(dateOf(day)).replace(".", "");

/** «Lunes 15 de noviembre»: sin la coma que mete Intl tras el día de la semana. */
export const longDayLabel = (locale: Locale, day: number) => {
  const text = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })
    .formatToParts(dateOf(day))
    .map((p) => (p.type === "literal" ? p.value.replace(",", "") : p.value))
    .join("")
    .replace(/\s+/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** Las piezas de la hoja de calendario: «NOV», «15», «Lunes». */
export const calendarLeaf = (locale: Locale, day: number) => {
  const weekday = part(locale, day, { weekday: "long" });
  return {
    month: part(locale, day, { month: "short" }).toUpperCase(),
    day: part(locale, day, { day: "numeric" }),
    weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1),
  };
};

/** Fichas de los días de la final. `hrefOf` arma el enlace de cada día. */
export const buildDayStrip = (
  t: (key: TranslationKey, values?: Record<string, string | number>) => string,
  locale: Locale,
  selected: number,
  hrefOf: (day: number) => string,
  countOf: (day: number) => number,
  finalsOf: (day: number) => number = () => 0,
  sportFocus = false,
  /** Día marcado como «Hoy»; 0 si ningún día de la final lo es. */
  currentDay: number = CURRENT_DAY,
): DayStripItem[] =>
  Array.from({ length: FINAL_DAYS + PAD_DAYS * 2 }, (_, i) => {
    const day = i + 1 - PAD_DAYS;
    if (day < 1 || day > FINAL_DAYS) {
      return {
        day,
        href: "",
        weekday: part(locale, day, { weekday: "short" }),
        dayNum: part(locale, day, { day: "numeric" }),
        month: part(locale, day, { month: "short" }),
        label: longDayLabel(locale, day),
        active: false,
        disabled: true,
      };
    }
    const count = countOf(day);
    const today = day === currentDay;
    const medals = finalsOf(day);
    const name = `${longDayLabel(locale, day)}${today ? ` (${t("competition.today")})` : ""}`;
    return {
      day,
      href: hrefOf(day),
      weekday: part(locale, day, { weekday: "short" }),
      dayNum: part(locale, day, { day: "numeric" }),
      month: part(locale, day, { month: "short" }),
      label: count
        ? `${name}, ${t(count === 1 ? "competition.events.one" : "competition.events.other", { count })}${medals ? `, ${t(medals === 1 ? "competition.finals.one" : "competition.finals.other", { count: medals })}` : ""}`
        : `${name}, ${t("competition.noEvents")}`,
      active: day === selected,
      hasData: count > 0,
      inSport: sportFocus && count > 0,
      finalsCount: medals,
      finalsLabel: medals ? t(medals === 1 ? "competition.finals.one" : "competition.finals.other", { count: medals }) : undefined,
      todayLabel: today ? t("competition.today") : undefined,
    };
  });
