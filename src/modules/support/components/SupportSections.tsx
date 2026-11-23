"use client";

import type { ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { SegmentedControl } from "@/components/UX-UI/SegmentedControl";
import { Tabs } from "@/components/UX-UI/Tabs";
import {
  DEFAULT_SUPPORT_SECTION,
  DEFAULT_SUPPORT_TAB,
  SUPPORT_SECTIONS,
  SUPPORT_TABS,
} from "../constants";
import { useT } from "@/i18n/LocaleProvider";

interface SupportSectionsProps {
  /** Las tres secciones, ya pintadas por el servidor. Aquí solo se elige una. */
  tramites: ReactNode;
  tramitesVacio: ReactNode;
  directorio: ReactNode;
  preguntas: ReactNode;
}

/** Construye la URL de una sección, omitiendo los valores por defecto. */
const sectionHref = (slug: string) =>
  slug === DEFAULT_SUPPORT_SECTION ? "/soporte" : `/soporte?seccion=${slug}`;

const tabHref = (section: string, slug: string) => {
  const params = new URLSearchParams();
  if (section !== DEFAULT_SUPPORT_SECTION) params.set("seccion", section);
  if (slug !== DEFAULT_SUPPORT_TAB) params.set("tab", slug);
  const query = params.toString();
  return query ? `/soporte?${query}` : "/soporte";
};

/**
 * Selector de sección de la página de soporte.
 *
 * RAMA DE COPIA CONGELADA. En `main` esto no existe: la página lee `?seccion=` y
 * `?tab=` en el servidor y renderiza solo lo que toca. Pages sirve un único HTML
 * por ruta, así que el servidor pinta las tres secciones y este componente elige
 * cuál mostrar leyendo la URL en el navegador.
 *
 * Las URLs no cambian —`/soporte`, `/soporte?seccion=directorio`— así que el
 * enlace del menú al directorio sigue llevando donde debe. El coste es que el
 * HTML trae las tres secciones aunque solo se vea una; son tres bloques de texto
 * y un formulario, así que no pesa.
 */
export const SupportSections = ({
  tramites,
  tramitesVacio,
  directorio,
  preguntas,
}: SupportSectionsProps) => {
  const t = useT();
  const params = useSearchParams();

  const allowed = SUPPORT_SECTIONS.map((item) => item.slug);
  const raw = params.get("seccion") ?? "";
  const section = allowed.includes(raw) ? raw : DEFAULT_SUPPORT_SECTION;

  const allowedTabs = SUPPORT_TABS.map((item) => item.slug);
  const rawTab = params.get("tab") ?? "";
  const tab = allowedTabs.includes(rawTab) ? rawTab : DEFAULT_SUPPORT_TAB;

  return (
    <>
      {/* Con una sola sección el selector no elige nada: reaparece solo cuando hay más. */}
      {SUPPORT_SECTIONS.length > 1 && (
        <SegmentedControl
          label={t("support.sections")}
          items={SUPPORT_SECTIONS.map((item) => ({
            label: t(item.labelKey),
            href: sectionHref(item.slug),
            active: item.slug === section,
            icon: item.icon,
          }))}
        />
      )}

      {section === DEFAULT_SUPPORT_SECTION ? (
        <>
          <Tabs
            label={t("support.procedures")}
            items={SUPPORT_TABS.map((item) => ({
              label: t(item.labelKey),
              href: tabHref(section, item.slug),
              active: item.slug === tab,
            }))}
          />

          {tab === DEFAULT_SUPPORT_TAB ? tramites : tramitesVacio}
        </>
      ) : section === "directorio" ? (
        directorio
      ) : (
        preguntas
      )}
    </>
  );
};
