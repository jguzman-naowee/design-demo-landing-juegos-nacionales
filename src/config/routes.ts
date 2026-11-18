import type { TranslationKey } from "@/i18n/dictionary";

/**
 * Registro único de rutas: menú, pie, accesos y migas leen el `href` de aquí.
 * `npm run check:routes` lo contrasta con `src/app` y con el diccionario.
 * Este módulo solo importa tipos: lo carga el script de Node sin compilar.
 */

export interface RouteDef {
  href: string;
  /** Rótulo del enlace (clave del diccionario, no el texto). */
  labelKey: TranslationKey;
  /** Subtítulo corto bajo el rótulo en el menú. */
  hintKey?: TranslationKey;
  /** Enlazada pero sin página: la sirve `[...slug]` con «Próximamente». */
  pending?: true;
}

export const ROUTES = {
  home: { href: "/", labelKey: "breadcrumb.home" },

  // Los Juegos
  history: { href: "/historia", labelKey: "nav.gamesHistory" },
  venues: { href: "/sedes", labelKey: "nav.venues" },
  delegations: { href: "/delegaciones", labelKey: "nav.delegations" },
  mascot: { href: "/mascota", labelKey: "nav.mascot" },
  documentation: { href: "/boletines", labelKey: "nav.documentation" },
  enrollmentSchedule: { href: "/cronograma", labelKey: "nav.enrollmentSchedule" },

  // Competencia
  scheduleResults: {
    href: "/calendario-resultados",
    labelKey: "nav.scheduleResults",
    hintKey: "nav.scheduleResults.hint",
  },
  medals: { href: "/medallero", labelKey: "nav.medals", hintKey: "nav.medals.hint" },
  sports: { href: "/deportes", labelKey: "nav.sportsAndManuals", hintKey: "nav.sportsAndManuals.hint" },
  athletes: { href: "/deportistas", labelKey: "nav.athletes", hintKey: "nav.athletes.hint" },

  news: { href: "/noticias", labelKey: "nav.news" },

  // Soporte técnico
  directory: { href: "/soporte?seccion=directorio", labelKey: "nav.directory" },
  support: { href: "/soporte", labelKey: "nav.support" },

  // Con página pero fuera del menú.
  gallery: { href: "/galeria", labelKey: "page.gallery" },
  sportsManuals: { href: "/reglamento", labelKey: "page.sportsManuals" },

  // Pendientes: enlazadas desde el pie o desde el texto de `/soporte`.
  tutorials: { href: "/tutoriales", labelKey: "page.tutorials", pending: true },
  committee: { href: "/comite", labelKey: "footer.committee.general", pending: true },
  committeeHistory: { href: "/comite/historia", labelKey: "footer.committee.history", pending: true },
  committeePresident: { href: "/comite/presidente", labelKey: "footer.committee.president", pending: true },
  committeeFederations: { href: "/comite/federaciones", labelKey: "footer.committee.federations", pending: true },
  committeeCycle: { href: "/comite/ciclo-olimpico", labelKey: "footer.committee.cycle", pending: true },
  olympismEducation: { href: "/olimpismo/educacion", labelKey: "footer.olympism.education", pending: true },
  olympismAcademy: { href: "/olimpismo/academia", labelKey: "footer.olympism.academy", pending: true },
  olympismCoubertin: {
    href: "/olimpismo/pierre-de-coubertin",
    labelKey: "footer.olympism.coubertin",
    pending: true,
  },
  programmesAthletes: { href: "/programas/atletas", labelKey: "footer.programmes.athletes", pending: true },
  programmesEquity: { href: "/programas/equidad", labelKey: "footer.programmes.equity", pending: true },
  programmesSustainability: {
    href: "/programas/sostenibilidad",
    labelKey: "footer.programmes.sustainability",
    pending: true,
  },
  programmesValues: { href: "/programas/valores", labelKey: "footer.programmes.values", pending: true },
} as const satisfies Record<string, RouteDef>;

export type RouteId = keyof typeof ROUTES;

const route = (id: RouteId): RouteDef => ROUTES[id];

export const routeHref = (id: RouteId) => route(id).href;

/** Miga de pan de una ruta; `labelKey` cuando la página se nombra distinto que el menú. */
export const crumb = (
  t: (key: TranslationKey) => string,
  id: RouteId,
  labelKey: TranslationKey = route(id).labelKey,
) => ({ label: t(labelKey), href: route(id).href });

/** Quita query y fragmento, y normaliza la barra final: `/x/?a=1` → `/x`. */
export const toPath = (href: string) =>
  href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";

/**
 * Carpetas de archivos que el sitio enlaza y todavía no tienen nada dentro.
 * `public/documentos/` no existe aún: se quita la entrada cuando lleguen los PDF.
 */
const UNPUBLISHED_ASSET_PATHS = ["/documentos/"];

/** Si un archivo enlazado todavía no está publicado. */
export const isUnpublishedAsset = (url: string) =>
  UNPUBLISHED_ASSET_PATHS.some((path) => url.startsWith(path));

const PENDING_SECTIONS = new Map<string, TranslationKey>(
  Object.values(ROUTES as Record<string, RouteDef>)
    .filter((def) => def.pending)
    .map((def) => [toPath(def.href), def.labelKey]),
);

/** Clave del nombre de la sección pendiente, o `undefined` si no lo está. */
export const pendingSection = (path: string) => PENDING_SECTIONS.get(toPath(path));

/** Todas las rutas pendientes. La usa la ruta comodín para prerenderizarlas. */
export const pendingRoutes = () => [...PENDING_SECTIONS.keys()];
