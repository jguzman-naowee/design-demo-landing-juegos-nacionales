import type { Metadata } from "next";
import { DocumentsView } from "@/modules/documents/views/DocumentsView";
import { getT } from "@/i18n/server";

export const revalidate = 300;

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getT();

  return {
    title: t("page.healthManuals"),
    description: t("documents.healthManuals.body"),
  };
};

/**
 * Manuales de salud.
 *
 * Mismo listado documental que Manuales e instructivos de competencia, con dos
 * diferencias, ambas por falta de insumo y no por diseño:
 *
 * - Sin portada: no hay arte entregado para esta sección. En cuanto exista se
 *   añade el prop `banner`, como en `SportsManualsView`.
 * - Sin pestañas: la clasificación de deportes (individuales, de conjunto,
 *   para-deportes) no aplica aquí, y no se conoce todavía con qué se agrupan
 *   estos manuales. Queda el buscador, que sí sirve desde el primer documento.
 *
 * El grupo `salud` aún no tiene documentos, así que la página se ve con su
 * `EmptyState` — encabezado y buscador se conservan, que es la regla.
 */
/**
 * RAMA DE COPIA CONGELADA. En `main` esta página lee los filtros de la URL y se
 * los pasa a la vista, que recorta en el servidor. Aquí no puede: Pages sirve
 * archivos, no ejecuta nada. Los filtros los lee `DocumentsBrowser` en el
 * navegador, así que la página ya no recibe `searchParams`.
 */
export default async function HealthManualsPage() {
  const t = await getT();

  return (
    <DocumentsView
      group="salud"
      title={t("documents.healthManuals.title")}
      description={t("documents.healthManuals.body")}
      breadcrumbLabel={t("documents.healthManuals.crumb")}
      href="/manuales-salud"
      searchable
    />
  );
}
