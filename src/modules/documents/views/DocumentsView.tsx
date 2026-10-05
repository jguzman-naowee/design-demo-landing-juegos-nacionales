import { Suspense, type ComponentType } from "react";
import { AccessAside } from "@/components/layout/AccessAside";
import {
  Banner,
  INTERIOR_BANNER,
  MOBILE_ART_RATIO,
} from "@/components/UX-UI/Banner";
import { Breadcrumb } from "@/components/UX-UI/Breadcrumb";
import { Container } from "@/components/UX-UI/Container";
import { content } from "@/content/services";
import { cn } from "@/lib/utils";
import {
  DocumentsBrowser,
  type DocumentsBrowserProps,
} from "../components/DocumentsBrowser";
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
  /** Pestañas de clasificación. Sin ellas no se renderiza la fila. */
  categories?: DocumentCategory[];
  /** Muestra el buscador. */
  searchable?: boolean;
  /**
   * Cuerpo del listado. Por defecto la lista de documentos; `/deportes` lo
   * sustituye por uno que añade la vista de pictogramas sin tocar el resto de la
   * página (portada, migas, título y lateral).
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
  banner,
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

        <AccessAside activeHref={href} />
      </Container>
    </>
  );
};
