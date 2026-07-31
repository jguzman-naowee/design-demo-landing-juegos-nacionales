/**
 * Configuración de este sitio. Fuente única de verdad para todo lo que
 * identifica a la landing frente al CMS Central y frente al SEO.
 */

/**
 * Slug de esta landing en la collection `landings` del CMS.
 *
 * El CMS usa un pool de contenido compartido: las noticias y medios existen
 * una sola vez y se marca en qué landings salen. Este valor es el que se manda
 * en el filtro `where[landings][in]=` de toda consulta pública.
 * Ver "CMS Central §6.7".
 */
export const LANDING_SLUG = "national-para-games";

export const siteConfig = {
  name: "Juegos Paranacionales",
  shortName: "Paranacionales",
  description:
    "Sitio oficial de los Juegos Paranacionales: noticias, calendario, resultados y medallería.",
  /** Se rellena en F4, cuando exista el dominio definitivo. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "es_CO",
} as const;

/**
 * Ancho máximo del contenido. Es token de Tailwind (`max-w-site`) y se declara
 * en globals.css; se repite aquí solo para código que necesite el número.
 */
export const SITE_MAX_WIDTH = 1240;
