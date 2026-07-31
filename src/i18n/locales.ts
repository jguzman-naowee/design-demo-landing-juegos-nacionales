/**
 * Idiomas de la landing.
 *
 * Hoy la landing se sirve solo en español, pero el CMS arranca con
 * `localization` activo en `es` y `en` (condición 1 del análisis: activarlo
 * después, sobre contenido ya creado, es una migración cara). Por eso el locale
 * es un parámetro explícito en toda la capa de contenido desde el día 1, aunque
 * todavía no haya rutas `/[locale]`.
 *
 * Cuando entre `en`, el cambio es: añadir el segmento `[locale]` en `app/`, un
 * middleware de detección, y pasar `params.locale` donde hoy va DEFAULT_LOCALE.
 * Ni el modelo de datos ni los servicios cambian.
 */
export const LOCALES = ["es", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "es";

export const isLocale = (value: string): value is Locale =>
  (LOCALES as readonly string[]).includes(value);
