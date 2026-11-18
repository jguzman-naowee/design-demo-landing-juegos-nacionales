import type { LucideIcon } from "lucide-react";
import { CalendarDays } from "lucide-react";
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
  children?: { labelKey: TranslationKey; href: string; icon?: LucideIcon; featured?: boolean }[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    labelKey: "nav.games",
    // El disparador es un `<button>` (ver `NavDropdown`): este `href` no navega,
    // solo actúa de identificador estable del apartado. A diferencia de Soporte,
    // «Los Juegos» no tiene página propia — sus categorías SON el menú, así que no
    // se repite un enlace al apartado como primera entrada.
    href: "/los-juegos",
    children: [
      { labelKey: "nav.gamesHistory", href: "/historia" },
      { labelKey: "nav.healthManuals", href: "/manuales-salud" },
      // Los manuales de competencia viven en «Deportes»: repetirlos aquí encendía
      // los dos apartados a la vez en `/deportes`.
      { labelKey: "nav.resolutionsBulletins", href: "/boletines" },
      { labelKey: "nav.enrollmentSchedule", href: "/cronograma", icon: CalendarDays, featured: true },
    ],
  },
  // Una sola vista: según el estado de cada prueba muestra programación o resultado.
  { labelKey: "nav.scheduleResults", href: "/calendario-resultados" },
  // Deportes con pictograma, manual y programación (`/calendario/[deporte]`).
  { labelKey: "nav.sports", href: "/deportes" },
  { labelKey: "nav.athletes", href: "/deportistas" },
  {
    labelKey: "nav.support",
    href: "/soporte",
    children: [
      { labelKey: "nav.support", href: "/soporte" },
      { labelKey: "nav.directory", href: "/soporte?seccion=directorio" },
      // Oculto a pedido de diseño (2026-08-10).
      // { labelKey: "nav.pqrs", href: "/soporte?seccion=pqrs" },
    ],
  },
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
