import type { Metadata } from "next";
import { DocumentsView } from "@/modules/documents/views/DocumentsView";
import { getT } from "@/i18n/server";
import { ROUTES } from "@/config/routes";

export const revalidate = 300;

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getT();

  return {
    title: t("page.bulletins"),
    description: t("documents.bulletins.body"),
  };
};

/**
 * RAMA DE COPIA CONGELADA. En `main` esta página lee los filtros de la URL y se
 * los pasa a la vista, que recorta en el servidor. Aquí no puede: Pages sirve
 * archivos, no ejecuta nada. Los filtros los lee `DocumentsBrowser` en el
 * navegador, así que la página ya no recibe `searchParams`.
 */
export default async function BulletinsPage() {
  const t = await getT();
  const title = t(ROUTES.documentation.labelKey);

  // La ruta sigue siendo `/boletines` aunque la sección se llame Documentación:
  // cambiarla pide un redirect y no toca hoy.
  return (
    <DocumentsView
      group="boletines"
      title={title}
      description={t("documents.bulletins.body")}
      breadcrumbLabel={title}
      href="/boletines"
    />
  );
}
