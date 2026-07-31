import { BookOpen, Info, Phone } from "lucide-react";
import type { ComponentType, SVGProps } from "react";

/**
 * Secciones de la página de soporte. Cada una es una URL propia
 * (`/soporte?seccion=…`), así que se puede enlazar directamente a PQRS.
 */
export interface SupportSection {
  /** Valor en la URL. La sección por defecto no lleva parámetro. */
  slug: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

export const SUPPORT_SECTIONS: SupportSection[] = [
  { slug: "tecnico", label: "Soporte Técnico", icon: Info },
  { slug: "directorio", label: "Directorio", icon: Phone },
  { slug: "pqrs", label: "PQRS", icon: BookOpen },
];

export const DEFAULT_SUPPORT_SECTION = "tecnico";

/** Pestañas dentro de Soporte Técnico. */
export const SUPPORT_TABS = [
  { slug: "generar", label: "Generar solicitud" },
  { slug: "consultar", label: "Consultar solicitud" },
];

export const DEFAULT_SUPPORT_TAB = "generar";

/**
 * Tipos de solicitud del formulario.
 *
 * Provisional: cuando el CMS o la mesa de ayuda expongan su catálogo, esto pasa a
 * venir de la fuente de contenido. Se deja como constante para que el reemplazo
 * sea de una línea.
 */
export const REQUEST_TYPES = [
  { value: "acceso", label: "Problemas de acceso a la plataforma" },
  { value: "inscripcion", label: "Inscripciones y registro" },
  { value: "acreditacion", label: "Acreditaciones" },
  { value: "resultados", label: "Resultados y marcadores" },
  { value: "otro", label: "Otro" },
];
