import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileText,
  Ruler,
  Users,
} from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import type { BoxSelectorTone } from "@/components/UX-UI/BoxSelector";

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
  label: string;
  /** Versión corta para espacios estrechos, como el lateral del listado. */
  shortLabel: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone: BoxSelectorTone;
}

export const ACCESSES: Access[] = [
  {
    label: "Historia de los juegos",
    shortLabel: "La historia",
    href: "/historia",
    icon: BookOpen,
    tone: "greenStrong",
  },
  {
    label: "Reglas deportivas",
    shortLabel: "Reglas",
    href: "/reglamento",
    icon: Ruler,
    tone: "red",
  },
  {
    label: "Boletines técnicos",
    shortLabel: "Boletines",
    href: "/boletines",
    icon: FileText,
    tone: "yellow",
  },
  {
    label: "Formularios de permisos",
    shortLabel: "Formularios",
    href: "/formularios",
    icon: ClipboardList,
    tone: "yellow",
  },
  {
    label: "Manual de convivencia",
    shortLabel: "Convivencia",
    href: "/convivencia",
    icon: Users,
    tone: "green",
  },
  {
    label: "Cronograma",
    shortLabel: "Cronograma",
    href: "/cronograma",
    icon: CalendarDays,
    tone: "red",
  },
];
