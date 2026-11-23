// `BookOpen` vuelve cuando se reactive PQRS.
import { Info, Phone } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import type { TranslationKey } from "@/i18n/dictionary";

/**
 * Secciones de la página de soporte. Cada una es una URL propia
 * (`/soporte?seccion=…`), así que se puede enlazar directamente a PQRS.
 */
export interface SupportSection {
  /** Valor en la URL. La sección por defecto no lleva parámetro. */
  slug: string;
  /** Clave del diccionario: el rótulo se traduce al pintarlo. */
  labelKey: TranslationKey;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

/** Directorio oculto hasta que su contenido esté completo. Un solo valor lo reactiva. */
export const SHOW_DIRECTORY = false;

export const SUPPORT_SECTIONS: SupportSection[] = [
  { slug: "tecnico", labelKey: "support.section.technical", icon: Info },
  ...(SHOW_DIRECTORY
    ? [{ slug: "directorio", labelKey: "nav.directory" as const, icon: Phone }]
    : []),
  // Oculto a pedido de diseño (2026-08-10). La sección y sus preguntas
  // frecuentes siguen existiendo; solo se quita el acceso desde la pestaña.
  // { slug: "pqrs", labelKey: "nav.pqrs", icon: BookOpen },
];

export const DEFAULT_SUPPORT_SECTION = "tecnico";

/** Pestañas dentro de Soporte Técnico. */
export const SUPPORT_TABS: { slug: string; labelKey: TranslationKey }[] = [
  { slug: "generar", labelKey: "support.tab.create" },
  { slug: "consultar", labelKey: "support.tab.check" },
];

export const DEFAULT_SUPPORT_TAB = "generar";

/**
 * Tipos de solicitud del formulario.
 *
 * Provisional: cuando el CMS o la mesa de ayuda expongan su catálogo, esto pasa a
 * venir de la fuente de contenido. Se deja como constante para que el reemplazo
 * sea de una línea.
 */
export const REQUEST_TYPES: { value: string; labelKey: TranslationKey }[] = [
  { value: "acceso", labelKey: "support.type.access" },
  { value: "inscripcion", labelKey: "support.type.registration" },
  { value: "acreditacion", labelKey: "support.type.accreditation" },
  { value: "resultados", labelKey: "support.type.results" },
  { value: "otro", labelKey: "support.type.other" },
];
