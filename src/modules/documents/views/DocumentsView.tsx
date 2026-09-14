import { AccessAside } from "@/components/layout/AccessAside";
import {
  Banner,
  INTERIOR_BANNER,
  MOBILE_ART_RATIO,
} from "@/components/UX-UI/Banner";
import { Breadcrumb } from "@/components/UX-UI/Breadcrumb";
import { Container } from "@/components/UX-UI/Container";
import { Tabs } from "@/components/UX-UI/Tabs";
import { content } from "@/content/services";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/shared/components/EmptyState";
import { DocumentRow } from "../components/DocumentRow";
import { sportIcon } from "../sportIcons";
import { DocumentsFilters } from "../components/DocumentsFilters";
import { getT } from "@/i18n/server";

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
  /**
   * Portada de la página. Opcional: sin ella el listado arranca directamente bajo
   * el header, que es como diseño quiere las páginas puramente documentales.
   *
   * `mobileArt` solo donde diseño haya entregado una pieza aparte para móvil, y
   * `mobileRatio` con su proporción: sin ella la caja recorta el arte.
   */
  banner?: {
    src: string;
    mobileArt?: { src: string; width: number; height: number };
    mobileRatio?: string;
    label: string;
    /**
     * Texto alternativo del arte. Se omite solo cuando la pieza es decorativa;
     * si lleva rótulo quemado hay que describirlo, o quien no ve la imagen se
     * queda sin ese texto (no está en ningún otro sitio de la página).
     */
    alt?: string;
  };
  page: number;
  /** Pestañas de clasificación. Sin ellas no se renderiza la fila. */
  categories?: DocumentCategory[];
  /** Categoría activa. Sin valor, "Todos". */
  category?: string;
  /** Muestra el buscador. */
  searchable?: boolean;
  search?: string;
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
  banner,
  page,
  categories,
  category,
  searchable,
  search,
}: DocumentsViewProps) => {
  const t = await getT();
  const result = await content.listDocuments({
    page,
    limit: PAGE_SIZE,
    group,
    category,
    search,
  });

  /** Enlace de una pestaña, conservando la búsqueda y volviendo a la página 1. */
  const categoryHref = (slug?: string) => {
    const params = new URLSearchParams();
    if (slug) params.set("tipo", slug);
    if (search) params.set("q", search);
    const query = params.toString();
    return query ? `${href}?${query}` : href;
  };

  return (
    <>
      {banner && (
        <Banner
          src={banner.src}
          mobileArt={banner.mobileArt}
          alt={banner.alt ?? ""}
          label={banner.label}
          rounded
          priority
          className={cn(
            INTERIOR_BANNER,
            banner.mobileRatio ?? MOBILE_ART_RATIO.wideFallback,
          )}
        />
      )}

      {/* Sin portada hace falta aire propio arriba: el `pt` de siempre se calculó
          contando con que encima hubiera una imagen, y el título quedaba pegado al
          canto del header. */}
      <Container
        className={cn(
          "flex gap-6 pb-24 md:pb-32",
          banner ? "pt-14 md:pt-22" : "pt-10 md:pt-14",
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <Breadcrumb
            items={[{ label: t("breadcrumb.home"), href: "/" }, { label: breadcrumbLabel }]}
          />

          <div className="flex flex-col">
            <h1 className="font-display text-display-sm text-neutral-900">
              {title}
            </h1>
            <p className="text-title-lg text-blue-900">{description}</p>
          </div>

          {categories && categories.length > 0 && (
            <Tabs
              label={t("documents.types")}
              className="mt-8"
              items={[
                { label: t("documents.all"), href: categoryHref(), active: !category },
                ...categories.map((item) => ({
                  label: item.label,
                  href: categoryHref(item.slug),
                  active: item.slug === category,
                })),
              ]}
            />
          )}

          <div className="pt-6">
            <DocumentsFilters
              page={result.page}
              totalPages={result.totalPages}
              searchable={searchable}
            />
          </div>

          {/* Encabezado, pestañas y filtros se conservan con la lista vacía: son
              la única forma de deshacer el filtro que la dejó así. */}
          {result.items.length === 0 ? (
            <EmptyState
              className="mt-8"
              message={
                search || category
                  ? "No hay documentos para los filtros seleccionados."
                  : "Aún no hay documentos publicados."
              }
            />
          ) : (
            // Separadores entre filas y no bordes por fila: son elementos de una
            // misma lista, no tarjetas independientes.
            <ul className="mt-4 divide-y divide-dark-blue-100">
              {result.items.map((document) => (
                <li key={document.id} className="py-2">
                  {/* El catálogo de iconos se resuelve aquí y no dentro de la
                      fila: es el call site quien sabe qué se está listando. */}
                  <DocumentRow
                    document={document}
                    icon={sportIcon(document.sportSlug)}
                  />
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
