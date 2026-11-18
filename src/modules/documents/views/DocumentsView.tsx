import { Suspense, type ComponentType } from "react";
import { AccessAside } from "@/components/layout/AccessAside";
import { Container } from "@/components/UX-UI/Container";
import { content } from "@/content/services";
import { PageHero } from "@/shared/components/PageHero";
import {
  DocumentsBrowser,
  type DocumentsBrowserProps,
} from "../components/DocumentsBrowser";
import { getT } from "@/i18n/server";
import { crumb } from "@/config/routes";

const PAGE_SIZE = 8;

export interface DocumentCategory {
  slug: string;
  label: string;
}

export interface DocumentsViewProps {
  /** Agrupación que se lista: `boletines`, `reglamentos`… */
  group: string;
  title: string;
  description: string;
  /** Etiqueta del último nivel de las migas. */
  breadcrumbLabel: string;
  /** Ruta propia, para marcar el acceso activo en el lateral. */
  href: string;
  /** Pestañas de clasificación. Sin ellas no se renderiza la fila. */
  categories?: DocumentCategory[];
  /** Muestra el buscador. */
  searchable?: boolean;
  /**
   * Cuerpo del listado. Por defecto la lista de documentos; `/deportes` lo
   * sustituye por uno que añade la vista de pictogramas sin tocar el resto de la
   * página (encabezado y lateral).
   */
  browser?: ComponentType<DocumentsBrowserProps>;
}

/**
 * Listado de documentos descargables.
 *
 * Server Component y genérico a propósito: boletines, reglamentos y formularios
 * son la misma pantalla con otra agrupación, otros textos y —opcionalmente—
 * pestañas y buscador. Cada ruta la monta con sus props en vez de duplicar la
 * vista.
 */
export const DocumentsView = async ({
  group,
  title,
  description,
  breadcrumbLabel,
  href,
  categories,
  searchable,
  browser: Browser = DocumentsBrowser,
}: DocumentsViewProps) => {
  const t = await getT();
  // Se pide el grupo entero, sin recortar: filtrar y paginar es tarea del
  // navegador en esta variante (ver `DocumentsBrowser`).
  const result = await content.listDocuments({ page: 1, limit: 1000, group });

  return (
    <>
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), { label: breadcrumbLabel }]}
        title={title}
        description={description}
      />

      <Container className="flex gap-6 pt-10 pb-24 md:pt-14 md:pb-32">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {/* `Suspense` es requisito de Next: `DocumentsBrowser` lee la URL con
              `useSearchParams` y sin frontera el prerenderizado falla. */}
          <Suspense fallback={<div className="mt-8 h-64" />}>
            <Browser
              documents={result.items}
              categories={categories}
              categoriesLabel={t("documents.types")}
              allLabel={t("documents.all")}
              href={href}
              pageSize={PAGE_SIZE}
              searchable={searchable}
            />
          </Suspense>
        </div>

        <AccessAside activeHref={href} className="mt-0" />
      </Container>
    </>
  );
};
