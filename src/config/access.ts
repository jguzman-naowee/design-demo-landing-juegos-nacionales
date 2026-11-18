// `ClipboardList`, `Ruler` y `Users` vuelven con sus accesos.
import { BookOpen, CalendarDays, FileText } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import type { BoxSelectorTone } from "@/components/UX-UI/BoxSelector";
import { routeHref } from "@/config/routes";
import type { TranslationKey } from "@/i18n/dictionary";

/**
 * Accesos destacados del sitio.
 *
 * Fuente única: los usan la home (rejilla de tres columnas) y el lateral del
 * listado de noticias. Estaban duplicados en la home; separarlos evita que las
 * dos vistas enlacen a sitios distintos.
 *
 * Es navegación fija, no contenido editable: vive en código hasta que el CMS
 * gestione algo más que noticias y medios.
 */

export interface Access {
  /** Claves del diccionario, no el texto: los rótulos se traducen al pintarlos. */
  labelKey: TranslationKey;
  /** Versión corta para espacios estrechos, como el lateral del listado. */
  shortLabelKey: TranslationKey;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone: BoxSelectorTone;
}

export const ACCESSES: Access[] = [
  // Ocultos a pedido de diseño. Sus páginas siguen existiendo y son navegables
  // por URL; solo se quita el acceso destacado.
  //
  // - Historia, Formularios y Convivencia, el 2026-08-10.
  // - Reglamentos, en la revisión del visual del header: la rejilla pasa a
  //   Calendario, Documentación y Deportes y manuales, que son los tres
  //   apartados que el menú destaca. `/reglamento` sigue sirviendo la misma
  //   vista que `/deportes`, así que no se pierde nada por quitarlo de aquí.
  // {
  //   labelKey: "access.history",
  //   shortLabelKey: "access.history.short",
  //   href: "/historia",
  //   icon: BookOpen,
  //   tone: "greenStrong",
  // },
  // {
  //   labelKey: "access.rules",
  //   shortLabelKey: "access.rules.short",
  //   href: "/reglamento",
  //   icon: Ruler,
  //   tone: "red",
  // },
  // {
  //   labelKey: "access.forms",
  //   shortLabelKey: "access.forms.short",
  //   href: "/formularios",
  //   icon: ClipboardList,
  //   tone: "yellow",
  // },
  // {
  //   labelKey: "access.conduct",
  //   shortLabelKey: "access.conduct.short",
  //   href: "/convivencia",
  //   icon: Users,
  //   tone: "green",
  // },
  {
    labelKey: "access.schedule",
    shortLabelKey: "access.schedule.short",
    href: routeHref("enrollmentSchedule"),
    icon: CalendarDays,
    tone: "red",
  },
  // Mismo destino y mismo rótulo que «Documentación» en «Los Juegos»: es la
  // sección que antes se destacaba aquí como «Resoluciones».
  {
    labelKey: "access.bulletins",
    shortLabelKey: "access.bulletins.short",
    href: routeHref("documentation"),
    icon: FileText,
    tone: "yellow",
  },
  {
    labelKey: "access.sportsManuals",
    shortLabelKey: "access.sportsManuals.short",
    href: routeHref("sports"),
    icon: BookOpen,
    tone: "red",
  },
];
