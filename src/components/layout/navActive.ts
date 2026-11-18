import { type RouteId, toPath } from "@/config/routes";
import { type NavEntry, type NavItem, NAV_ITEMS } from "./navigation";

// Rutas que cuentan como «estar en» una entrada aunque no cuelguen de su href.
const EXTRA_PREFIXES: Partial<Record<RouteId, string[]>> = {
  scheduleResults: ["/resultados"],
  // La programación de un deporte vuelve a `/deportes`; `/reglamento` sirve esa vista.
  sports: ["/calendario", "/reglamento"],
  venues: ["/escenarios"],
};

const matches = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

const matchesEntry = (pathname: string, entry: NavEntry) =>
  [toPath(entry.href), ...(EXTRA_PREFIXES[entry.id] ?? [])].some((prefix) => matches(pathname, prefix));

// Rutas que comparten hijos distinguidos solo por query (`/soporte` y su `?seccion=`).
const SHARED_PATHS = new Set(
  NAV_ITEMS.flatMap((item) => item.children ?? [])
    .filter((entry) => entry.href.includes("?"))
    .map((entry) => toPath(entry.href)),
);

/** El header no lee la query: ahí no marca ningún hijo, para no anunciar el equivocado. */
export const isEntryActive = (pathname: string, entry: NavEntry) =>
  !SHARED_PATHS.has(toPath(entry.href)) && matchesEntry(pathname, entry);

/** El apartado está activo si lo está su destino o cualquiera de sus hijos. */
export const isNavItemActive = (item: NavItem, pathname: string) =>
  [...(item.children ?? []), ...(item.entry ? [item.entry] : [])].some((entry) =>
    matchesEntry(pathname, entry),
  );
