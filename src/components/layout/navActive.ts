import type { NavItem } from "./navigation";

// Rutas hijas que cuentan como «estar en» el apartado aunque no cuelguen de su href.
const EXTRA_PREFIXES: Record<string, string[]> = {
  "nav.scheduleResults": ["/calendario-resultados", "/resultados"],
  "nav.sports": ["/deportes", "/calendario"],
};

const matches = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

/** Ruta sin query: los hijos del menú pueden llevar `?seccion=`. */
export const hrefPath = (href: string) => href.split("?")[0];

export const isHrefActive = (pathname: string, href: string) => matches(pathname, hrefPath(href));

/** El apartado está activo si la ruta es la suya, la de un hijo o una de sus extras. */
export const isNavItemActive = (item: NavItem, pathname: string) =>
  [...(item.children?.map((c) => c.href) ?? [item.href]), ...(EXTRA_PREFIXES[item.labelKey] ?? [])].some(
    (href) => isHrefActive(pathname, href),
  );
