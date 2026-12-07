import { ROUTES, type RouteId, routeHref } from "@/config/routes";
import type { TranslationKey } from "@/i18n/dictionary";
import type { Etapa } from "@/modules/competition/etapa";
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
  /** Etapas en las que no sale del menú (`data-etapa-oculta`); la ruta sigue viva. */
  ocultaEn?: readonly Etapa[];
}

export interface NavItem {
  /** Identificador estable del apartado; con `children` no navega. */
  id: string;
  labelKey: TranslationKey;
  /** Destino propio, solo en los apartados sin desplegable. */
  entry?: NavEntry;
  children?: NavEntry[];
  /** Un apartado con hijos se oculta cuando todos sus hijos lo están. */
  ocultaEn?: readonly Etapa[];
}

// Sin contenido cargado se esconde lo que quedaría vacío; antes del arranque no hay medallas que mostrar.
const OCULTA_EN: Partial<Record<RouteId, readonly Etapa[]>> = {
  scheduleResults: ["sin-contenido"],
  medals: ["sin-contenido", "antes"],
  sports: ["sin-contenido"],
  athletes: ["sin-contenido"],
  delegations: ["sin-contenido"],
  venues: ["sin-contenido"],
  news: ["sin-contenido"],
};

const entry = (id: RouteId): NavEntry => {
  const { href, labelKey, hintKey } = ROUTES[id] as { href: string; labelKey: TranslationKey; hintKey?: TranslationKey };
  return { id, href, labelKey, hintKey, ocultaEn: OCULTA_EN[id] };
};

const group = (id: string, labelKey: TranslationKey, routes: RouteId[]): NavItem => {
  const children = routes.map(entry);
  const ocultaEn = children.reduce<readonly Etapa[] | undefined>(
    (comun, child) => (comun ?? child.ocultaEn ?? []).filter((etapa) => child.ocultaEn?.includes(etapa)),
    undefined,
  );
  return { id, labelKey, children, ocultaEn };
};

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
  { id: "news", labelKey: "nav.news", entry: entry("news"), ocultaEn: OCULTA_EN.news },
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

/** Valor del atributo `data-etapa-oculta` (sin atributo si no se oculta en ninguna etapa). */
export const ocultaAttr = (ocultaEn?: readonly Etapa[]) => (ocultaEn?.length ? ocultaEn.join(" ") : undefined);

/** Lo mismo para un acceso destacado, que solo conoce su `href` (home y lateral de noticias). */
export const ocultaAttrDeHref = (href: string) => {
  const id = (Object.keys(OCULTA_EN) as RouteId[]).find((key) => routeHref(key) === href);
  return ocultaAttr(id && OCULTA_EN[id]);
};
