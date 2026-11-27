import { DEFAULT_LOCALE, type Locale } from "@/i18n/locales";

const INTL_LOCALE: Record<Locale, string> = {
  es: "es-CO",
  en: "en-US",
};

/** Palabras de 3 letras o más con inicial mayúscula; «de», «y» y siglas como «BMX» quedan como están. */
export const titleCase = (text: string) =>
  text
    .split(" ")
    .map((word) => (word.length >= 3 && /^\p{L}/u.test(word) ? word[0].toUpperCase() + word.slice(1) : word))
    .join(" ");

/** "12 de marzo de 2026" */
export const formatDate = (
  value: string | Date,
  locale: Locale = DEFAULT_LOCALE,
): string => {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};

/**
 * "Viernes, mayo 16 de 2025" — encabezado de nota y tarjetas del listado.
 *
 * `Intl` en español da "viernes, 16 de mayo de 2025"; el diseño pide el mes
 * delante y el día en mayúscula, así que se recomponen las partes en vez de
 * parsear la cadena formateada.
 */
export const formatLongDate = (
  value: string | Date,
  locale: Locale = DEFAULT_LOCALE,
): string => {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";

  const parts = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  const weekday = get("weekday");
  const capitalized = weekday.charAt(0).toUpperCase() + weekday.slice(1);

  return `${capitalized}, ${get("month")} ${get("day")} de ${get("year")}`;
};

/** "12 mar" — para agendas y tarjetas compactas. */
export const formatShortDate = (
  value: string | Date,
  locale: Locale = DEFAULT_LOCALE,
): string => {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: "numeric",
    month: "short",
  }).format(date);
};

/** "14:30" */
export const formatTime = (
  value: string | Date,
  locale: Locale = DEFAULT_LOCALE,
): string => {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

export const formatNumber = (
  value: number,
  locale: Locale = DEFAULT_LOCALE,
): string => new Intl.NumberFormat(INTL_LOCALE[locale]).format(value);

/** Corta en el último espacio para no partir palabras. */
export const truncate = (text: string, max: number): string => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
};

/**
 * Slug ASCII. Los slugs son únicos globalmente en el CMS (riesgo declarado del
 * pool compartido), así que aquí solo se usa para anclas y rutas locales.
 */
export const slugify = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
