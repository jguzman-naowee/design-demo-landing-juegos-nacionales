import type { TranslationKey } from "@/i18n/dictionary";

/**
 * Navegación del sitio. Fuente única para el header y la barra sticky, que
 * deben mostrar exactamente los mismos enlaces.
 *
 * Vive en código y no en el CMS porque es la estructura del sitio, no
 * contenido: el CMS Central de esta landing sirve noticias y medios.
 */

export interface NavItem {
  /** Clave del diccionario, no el texto: el rótulo se traduce al pintarlo. */
  labelKey: TranslationKey;
  href: string;
  /**
   * Enlaces del desplegable. Con `children`, el elemento se renderiza como
   * disparador de submenú; sin ellos, como enlace normal.
   *
   * El propio `href` sigue siendo un destino válido: el submenú es un atajo a sus
   * secciones, no la única forma de llegar.
   */
  children?: { labelKey: TranslationKey; href: string }[];
}

/**
 * El orden y el reparto de apartados los fija «Estructura de botones del header»
 * (Danna, revisión del 2026-08-21), que manda sobre el texto de las historias
 * cuando discrepan: es el documento al que ellas remiten.
 *
 * Cinco de estos destinos todavía no tienen página. No es un descuido: `config/
 * routes.ts` los detecta como pendientes y los atiende con el aviso de
 * «Próximamente», titulado con el mismo rótulo del enlace. Así el apartado ya se
 * navega y se ve completo mientras el contenido se define.
 */
export const NAV_ITEMS: NavItem[] = [
  {
    labelKey: "nav.games",
    // El disparador es un `<button>` (ver `NavDropdown`): este `href` no navega,
    // solo actúa de identificador estable del apartado. A diferencia de Deportes
    // y Contacto, «Los Juegos» no tiene página propia — sus categorías SON el
    // menú, así que no se repite un enlace al apartado como primera entrada.
    href: "/los-juegos",
    children: [
      { labelKey: "nav.gamesHistory", href: "/historia" },
      { labelKey: "nav.venues", href: "/sedes" },
      { labelKey: "nav.delegations", href: "/delegaciones" },
      { labelKey: "nav.mascot", href: "/mascota" },
      // Es la sección que hasta ahora se llamaba «Resoluciones y boletines
      // técnicos»: mismo destino, rótulo nuevo. El visual no conserva aquel
      // nombre y ningún otro apartado recoge `/boletines`, que sí tiene
      // documentos publicados.
      { labelKey: "nav.documentation", href: "/boletines" },
    ],
  },
  {
    // Ocupa el lugar que dejó «Deportistas» (HU-CO-01), retirado por privacidad.
    labelKey: "nav.sports",
    href: "/deportes",
    children: [
      { labelKey: "nav.sportsAndManuals", href: "/deportes" },
      // El calendario se muda aquí desde «Los Juegos»: la página no cambia.
      { labelKey: "nav.calendar", href: "/cronograma" },
      { labelKey: "nav.athletes", href: "/deportistas" },
      { labelKey: "nav.medals", href: "/medallero" },
      { labelKey: "nav.results", href: "/resultados" },
    ],
  },
  {
    // Antes «Soporte técnico». Pasa a ser «Contacto» y agrupa dos secciones
    // (HU-CO-02): el Directorio va primero, para orientar hacia la organización
    // antes que hacia el soporte.
    labelKey: "nav.contact",
    href: "/soporte",
    children: [
      { labelKey: "nav.directory", href: "/soporte?seccion=directorio" },
      { labelKey: "nav.support", href: "/soporte" },
      // Oculto a pedido de diseño (2026-08-10).
      // { labelKey: "nav.pqrs", href: "/soporte?seccion=pqrs" },
    ],
  },
  { labelKey: "nav.news", href: "/noticias" },
];

/**
 * Acción principal del header. Lleva fuera del sitio, a la plataforma deportiva
 * donde se inicia sesión, así que su `href` es absoluto y no una ruta de aquí.
 *
 * Entra por el gateway con `login_type`/`event_id` para que Keycloak muestre el
 * login personalizado del evento (banner + nombre) en vez del genérico.
 */
export const MAIN_ACTION = {
  labelKey: "nav.login",
  href: "https://sandbox-api.naoweesuite.com/public-gateway/v1/auth/login?redirect_to=https://sandbox-sports.naoweesuite.com/&login_type=events&event_id=30600cb2-e389-4031-b477-22a8f3c7f98e",
} as const;
