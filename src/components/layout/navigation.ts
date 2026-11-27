import { ROUTES, type RouteId } from "@/config/routes";
import type { TranslationKey } from "@/i18n/dictionary";
import { SHOW_DIRECTORY } from "@/modules/support/constants";

/**
 * Navegación del sitio (opción A del lienzo de Jorge, 2026-11). Solo dice qué
 * rutas van en cada grupo; `href`, rótulo y subtítulo salen de `config/routes`.
 */

export interface NavEntry {
  id: RouteId;
  href: string;
  labelKey: TranslationKey;
  hintKey?: TranslationKey;
}

export interface NavItem {
  /** Identificador estable del apartado; con `children` no navega. */
  id: string;
  labelKey: TranslationKey;
  /** Destino propio, solo en los apartados sin desplegable. */
  entry?: NavEntry;
  children?: NavEntry[];
}

const entry = (id: RouteId): NavEntry => {
  const { href, labelKey, hintKey } = ROUTES[id] as { href: string; labelKey: TranslationKey; hintKey?: TranslationKey };
  return { id, href, labelKey, hintKey };
};

const group = (id: string, labelKey: TranslationKey, routes: RouteId[]): NavItem => ({
  id,
  labelKey,
  children: routes.map(entry),
});

export const NAV_ITEMS: NavItem[] = [
  group("games", "nav.games", [
    "enrollmentSchedule",
    "history",
    "venues",
    "delegations",
    "documentation",
    "mascot",
  ]),
  // Cada entrada lleva subtítulo (`hintKey`): son las secciones de datos en vivo.
  group("competition", "nav.competition", ["scheduleResults", "medals", "sports", "athletes"]),
  { id: "news", labelKey: "nav.news", entry: entry("news") },
  { id: "volunteers", labelKey: "nav.volunteers", entry: entry("volunteers") },
  // El Directorio va primero, para orientar hacia la organización antes que al soporte.
  group("support", "nav.techSupport", SHOW_DIRECTORY ? ["directory", "support"] : ["support"]),
];

/**
 * Acción principal del header: sale a la plataforma deportiva, por el gateway con
 * `login_type`/`event_id` para que Keycloak muestre el login del evento.
 */
export const MAIN_ACTION = {
  labelKey: "nav.login",
  href: "https://sandbox-api.naoweesuite.com/public-gateway/v1/auth/login?redirect_to=https://sandbox-sports.naoweesuite.com/&login_type=events&event_id=30600cb2-e389-4031-b477-22a8f3c7f98e",
} as const;
