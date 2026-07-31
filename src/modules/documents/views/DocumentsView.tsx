import { AccessAside } from "@/components/layout/AccessAside";
import { Banner, INTERIOR_BANNER } from "@/components/UX-UI/Banner";
import { Breadcrumb } from "@/components/UX-UI/Breadcrumb";
import { Container } from "@/components/UX-UI/Container";
import { content } from "@/content/services";
import { EmptyState } from "@/shared/components/EmptyState";
import { DocumentRow } from "../components/DocumentRow";
import { DocumentsPager } from "../components/DocumentsPager";

const PAGE_SIZE = 8;

export interface DocumentsViewProps {
  /** Agrupación que se lista: `boletines`, `formularios`… */
  group: string;
  title: string;
  description: string;
  /** Etiqueta del último nivel de las migas. */
  breadcrumbLabel: string;
  /** Ruta propia, para marcar el acceso activo en el lateral. */
  href: string;
  banner: { src: string; label: string };
  page: number;
}

/**
 * Listado de documentos descargables.
 *
 * Server Component y genérico a propósito: boletines, formularios y reglamentos
 * son la misma pantalla con otra agrupación y otros textos. Cada ruta la monta con
 * sus props en vez de duplicar la vista.
 */
export const DocumentsView = async ({
  group,
  title,
  description,
  breadcrumbLabel,
  href,
  banner,
  page,
}: DocumentsViewProps) => {
  const result = await content.listDocuments({
    page,
    limit: PAGE_SIZE,
    group,
  });

  return (
    <>
      <Banner
        src={banner.src}
        alt=""
        label={banner.label}
        rounded
        priority
        className={INTERIOR_BANNER}
      />

      <Container className="flex gap-6 pt-14 pb-24 md:pt-22 md:pb-32">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <Breadcrumb
            items={[{ label: "Home", href: "/" }, { label: breadcrumbLabel }]}
          />

          <div className="flex flex-col">
            <h1 className="font-display text-display-sm text-neutral-900">
              {title}
            </h1>
            <p className="text-title-lg text-blue-900">{description}</p>
          </div>

          {/* El paginador va arriba, alineado a la derecha, como en el diseño. */}
          {result.totalPages > 1 && (
            <div className="flex justify-end pt-6">
              <DocumentsPager
                page={result.page}
                totalPages={result.totalPages}
              />
            </div>
          )}

          {result.items.length === 0 ? (
            <EmptyState
              className="mt-8"
              message="Aún no hay documentos publicados."
            />
          ) : (
            // Separadores entre filas y no bordes por fila: son elementos de una
            // misma lista, no tarjetas independientes.
            <ul className="mt-4 divide-y divide-dark-blue-100">
              {result.items.map((document) => (
                <li key={document.id} className="py-2">
                  <DocumentRow document={document} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <AccessAside activeHref={href} />
      </Container>
    </>
  );
};
