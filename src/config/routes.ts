import { FOOTER_COLUMNS } from "@/components/layout/footerNavigation";
import { MAIN_ACTION, NAV_ITEMS } from "@/components/layout/navigation";
import { ACCESSES } from "@/config/access";
import type { TranslationKey } from "@/i18n/dictionary";

/**
 * Secciones que el sitio enlaza pero todavía no tiene construidas.
 *
 * El 404 es la respuesta correcta para una dirección escrita a mano, pero pulsar un
 * enlace del propio sitio y aterrizar en "página no encontrada" dice que algo está
 * roto, cuando lo que pasa es que esa sección aún no está publicada. Estas rutas se
 * atienden con un aviso de "Próximamente"; cualquier otra sigue dando 404.
 *
 * La lista no se escribe a mano: se deriva de la navegación. Así no hay dos
 * inventarios que mantener sincronizados, y un enlace nuevo hacia una sección sin
 * construir queda cubierto sin tocar nada.
 */

/** Rutas con página propia en `app/`. Al añadir una, añadirla aquí. */
const LIVE_ROUTES = new Set([
  "/",
  "/boletines",
  "/cronograma",
  "/delegaciones",
  "/deportes",
  "/deportistas",
  "/escenarios",
  "/galeria",
  "/historia",
  "/mascota",
  "/medallero",
  "/noticias",
  "/reglamento",
  "/sedes",
  "/soporte",
  // `/bloqueo` queda fuera a propósito: es una pantalla de sistema, no navegación.
]);

/** Quita query y fragmento, y normaliza la barra final: `/x/?a=1` → `/x`. */
const toPath = (href: string) =>
  href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";

/**
 * Secciones pendientes que no salen de la navegación, porque el enlace vive dentro
 * del texto de una página.
 *
 * La clave es la ruta; el valor, el nombre con el que titular el aviso.
 */
const EXTRA_PENDING_SECTIONS: [string, TranslationKey][] = [
  // Enlazado desde el texto de `/soporte`.
  ["/tutoriales", "page.tutorials"],
];

/**
 * Carpetas de archivos que el sitio enlaza y todavía no tienen nada dentro.
 *
 * `public/documentos/` no existe: los PDF de boletines y reglamentos no se han
 * subido, así que cada enlace abría una pestaña nueva con un error. Se quita esta
 * entrada el día que los archivos estén.
 */
const UNPUBLISHED_ASSET_PATHS = ["/documentos/"];

/** Si un archivo enlazado todavía no está publicado. */
export const isUnpublishedAsset = (url: string) =>
  UNPUBLISHED_ASSET_PATHS.some((path) => url.startsWith(path));

/**
 * Todos los destinos internos de la navegación, con la CLAVE de su rótulo.
 *
 * Se guarda la clave y no el texto porque el aviso de "Próximamente" se titula con el
 * nombre del enlace, y ese nombre tiene que salir en el idioma de quien lo lee.
 */
const NAVIGATION_TARGETS: { href: string; labelKey: TranslationKey }[] = [
  ...ACCESSES.map(({ href, labelKey }) => ({ href, labelKey })),
  ...NAV_ITEMS.flatMap((item) => [
    { href: item.href, labelKey: item.labelKey },
    ...(item.children ?? []),
  ]),
  { href: MAIN_ACTION.href, labelKey: MAIN_ACTION.labelKey },
  ...FOOTER_COLUMNS.flatMap((column) => column.links),
];

/**
 * Ruta pendiente → nombre de la sección, para poder titular el aviso con el mismo
 * nombre del enlace que se ha pulsado.
 *
 * Una ruta anidada cuyo tramo padre ya existe no se considera pendiente: la sirve
 * la página de ese tramo.
 */
const PENDING_SECTIONS = new Map<string, TranslationKey>([
  ...NAVIGATION_TARGETS.filter(({ href }) => {
    if (!href.startsWith("/")) return false;

    const path = toPath(href);
    if (LIVE_ROUTES.has(path)) return false;

    return ![...LIVE_ROUTES].some(
      (route) => route !== "/" && path.startsWith(`${route}/`),
    );
  }).map(({ href, labelKey }) => [toPath(href), labelKey] as [string, TranslationKey]),
  ...EXTRA_PENDING_SECTIONS,
]);

/** Clave del nombre de la sección pendiente, o `undefined` si no lo está. */
export const pendingSection = (path: string) => PENDING_SECTIONS.get(toPath(path));

/** Todas las rutas pendientes. La usa la ruta comodín para prerenderizarlas. */
export const pendingRoutes = () => [...PENDING_SECTIONS.keys()];
