/**
 * Nombre y vida de la cookie del idioma.
 *
 * En su propio módulo, sin nada de `next/headers`, porque la leen los dos lados: el
 * servidor para resolver el idioma de la petición y el conmutador —que es cliente—
 * para escribirla. Importar `i18n/server` desde el cliente arrastraría `next/headers`
 * y rompería la compilación.
 */
export const LOCALE_COOKIE = "locale";

/** Un año: la elección de idioma no caduca en una sesión. */
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
