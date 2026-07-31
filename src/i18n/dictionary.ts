import { DEFAULT_LOCALE, type Locale } from "./locales";

/**
 * Textos de interfaz (chrome del sitio: navegación, botones, estados vacíos).
 *
 * Aquí NO va contenido editorial — eso vive en el CMS. Esto es solo lo que un
 * editor nunca va a tocar. La forma es un objeto plano con claves con punto
 * para que migrar a next-intl o a un catálogo del CMS sea un cambio de fuente,
 * no de call sites.
 */
const dictionaries = {
  es: {
    "nav.home": "Inicio",
    "nav.news": "Noticias",
    "nav.calendar": "Calendario",
    "nav.results": "Resultados",
    "nav.medals": "Medallería",
    "nav.about": "Acerca de",

    "action.readMore": "Leer más",
    "action.seeAll": "Ver todo",
    "action.back": "Volver",
    "action.retry": "Reintentar",

    "state.empty": "Aún no hay contenido para mostrar.",
    "state.emptyFiltered": "No hay resultados para los filtros seleccionados.",
    "state.loading": "Cargando…",
    "state.error": "No pudimos cargar esta sección.",

    "error.notFoundTitle": "Página no encontrada",
    "error.notFoundBody": "La página que buscas no existe o fue movida.",

    "footer.rights": "Todos los derechos reservados.",
  },
  en: {
    "nav.home": "Home",
    "nav.news": "News",
    "nav.calendar": "Schedule",
    "nav.results": "Results",
    "nav.medals": "Medals",
    "nav.about": "About",

    "action.readMore": "Read more",
    "action.seeAll": "See all",
    "action.back": "Back",
    "action.retry": "Retry",

    "state.empty": "There is no content to show yet.",
    "state.emptyFiltered": "No results for the selected filters.",
    "state.loading": "Loading…",
    "state.error": "We could not load this section.",

    "error.notFoundTitle": "Page not found",
    "error.notFoundBody": "The page you are looking for does not exist.",

    "footer.rights": "All rights reserved.",
  },
} as const;

export type TranslationKey = keyof (typeof dictionaries)["es"];

/**
 * Devuelve la función de traducción de un locale. Server-safe: no usa contexto
 * de React, así que funciona igual en Server y Client Components.
 */
export const getTranslations = (locale: Locale = DEFAULT_LOCALE) => {
  const dictionary = dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
  return (key: TranslationKey): string => dictionary[key] ?? key;
};

/** Atajo para el locale por defecto; el 99% de los call sites de hoy. */
export const t = getTranslations(DEFAULT_LOCALE);
