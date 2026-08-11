// `BookOpen`, `ClipboardList` y `Users` vuelven con sus accesos.
import { CalendarDays, FileText, Ruler } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import type { BoxSelectorTone } from "@/components/UX-UI/BoxSelector";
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
  // Ocultos a pedido de diseño (2026-08-10): la rejilla queda en Reglamentos,
  // Resoluciones y Cronograma. Sus páginas siguen existiendo y son navegables
  // por URL; solo se quita el acceso destacado.
  // {
  //   labelKey: "access.history",
  //   shortLabelKey: "access.history.short",
  //   href: "/historia",
  //   icon: BookOpen,
  //   tone: "greenStrong",
  // },
  {
    labelKey: "access.rules",
    shortLabelKey: "access.rules.short",
    href: "/reglamento",
    icon: Ruler,
    tone: "red",
  },
  {
    labelKey: "access.bulletins",
    shortLabelKey: "access.bulletins.short",
    href: "/boletines",
    icon: FileText,
    tone: "yellow",
  },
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
    href: "/cronograma",
    icon: CalendarDays,
    tone: "red",
  },
];
