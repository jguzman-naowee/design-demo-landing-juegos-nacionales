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
  /**
   * Enlaces del desplegable. Con `children`, el elemento se renderiza como
   * disparador de submenú; sin ellos, como enlace normal.
   *
   * El propio `href` sigue siendo un destino válido: el submenú es un atajo a sus
   * secciones, no la única forma de llegar.
   */
  children?: { label: string; href: string }[];
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Noticias", href: "/noticias" },
  { label: "Deportistas", href: "/deportistas" },
  {
    label: "Soporte técnico",
    href: "/soporte",
    children: [
      { label: "Soporte técnico", href: "/soporte" },
      { label: "Directorio", href: "/soporte?seccion=directorio" },
      { label: "PQRS", href: "/soporte?seccion=pqrs" },
    ],
  },
];

export const MAIN_ACTION = {
  label: "Inscríbete aquí",
  href: "/inscripciones",
} as const;
