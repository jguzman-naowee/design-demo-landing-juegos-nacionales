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

/** Fichas de los días de la final. `hrefOf` arma el enlace de cada día. */
export const buildDayStrip = (
  t: (key: TranslationKey, values?: Record<string, string | number>) => string,
  locale: Locale,
  selected: number,
  hrefOf: (day: number) => string,
  countOf: (day: number) => number,
  hasFinalsOf: (day: number) => boolean = () => false,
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
    const today = day === CURRENT_DAY;
    const finals = hasFinalsOf(day);
    const name = `${longDayLabel(locale, day)}${today ? ` (${t("competition.today")})` : ""}`;
    return {
      day,
      href: hrefOf(day),
      weekday: part(locale, day, { weekday: "short" }),
      dayNum: part(locale, day, { day: "numeric" }),
      month: part(locale, day, { month: "short" }),
      label: count
        ? `${name}, ${t(count === 1 ? "competition.events.one" : "competition.events.other", { count })}${finals ? `, ${t("competition.finalsDay")}` : ""}`
        : `${name}, ${t("competition.noEvents")}`,
      active: day === selected,
      hasData: count > 0,
      hasFinals: finals,
      todayLabel: today ? t("competition.today") : undefined,
    };
  });
