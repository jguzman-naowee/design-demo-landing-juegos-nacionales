/**
 * Navegación del sitio. Fuente única para el header y la barra sticky, que
 * deben mostrar exactamente los mismos enlaces.
 *
 * Vive en código y no en el CMS porque es la estructura del sitio, no
 * contenido: el CMS Central de esta landing sirve noticias y medios.
 */

export interface NavItem {
  label: string;
  href: string;
  /** Marca el enlace que en el diseño lleva chevron de submenú. */
  hasSubmenu?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Noticias", href: "/noticias" },
  { label: "Deportistas", href: "/deportistas" },
  { label: "Soporte técnico", href: "/soporte", hasSubmenu: true },
];

export const MAIN_ACTION = {
  label: "Inscríbete aquí",
  href: "/inscripciones",
} as const;
