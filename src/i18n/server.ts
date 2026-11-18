import { cookies } from "next/headers";
import { LOCALE_COOKIE } from "./cookie";
import { getTranslations } from "./dictionary";
import { DEFAULT_LOCALE, isLocale, type Locale } from "./locales";

/**
 * El idioma se resuelve de una cookie y no de `localStorage` —que es lo que usa
 * `suite-web-v2`— porque allí la aplicación entera se renderiza en el navegador: cada
 * usuario tiene su propia instancia, así que una variable de módulo con el idioma es
 * suya y nadie más la ve.
 *
 * Aquí el texto lo renderiza el servidor, y ese módulo es compartido entre
 * peticiones: un usuario cambiando a inglés se lo cambiaría a todos los que
 * estuvieran navegando. `localStorage`, además, no viaja con la petición, así que el
 * servidor no puede saber qué idioma quiere quien pregunta. La cookie sí viaja.
 */

/**
 * Idioma de esta petición.
 *
 * Un valor que no reconozcamos cae al idioma por defecto en vez de reventar: la
 * cookie la puede editar cualquiera desde el navegador.
 */
export const getLocale = async (): Promise<Locale> => {
  // En la copia congelada para Pages no hay petición de la que leer cookies, y
  // `cookies()` ahí es un error de compilación: se sirve el idioma por defecto.
  // El selector de idioma del header deja de tener efecto en esa variante.
  if (process.env.STATIC_EXPORT === "1") return DEFAULT_LOCALE;

  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return value && isLocale(value) ? value : DEFAULT_LOCALE;
};

/**
 * Función de traducción de esta petición, para Server Components.
 *
 * Los componentes que la usan pasan a ser `async`. Es la única forma de que el
 * idioma llegue sin colgarlo de una variable de módulo, que en el servidor se
 * compartiría entre peticiones.
 */
export const getT = async () => getTranslations(await getLocale());
