import { Suspense } from "react";
import { AccessAside } from "@/components/layout/AccessAside";
import { Container } from "@/components/UX-UI/Container";
import { content } from "@/content/services";
import type { PostSort } from "@/content/services/contentSource";
import { EmptyState } from "@/shared/components/EmptyState";
import { SoloEn } from "@/shared/components/etapa/SoloEn";
import { PageHero } from "@/shared/components/PageHero";
import { NewsFilters } from "../components/NewsFilters";
import { NewsListCard } from "../components/NewsListCard";
import { getT } from "@/i18n/server";
import { crumb, ROUTES } from "@/config/routes";

const PAGE_SIZE = 6;
const CON_CONTENIDO = ["antes", "en-juego", "despues"] as const;

export interface NewsListFilters {
  page: number;
  /** Texto libre de búsqueda. */
  search?: string;
  authorId?: string;
  categorySlug?: string;
  sort?: PostSort;
}

/**
 * Listado de noticias.
 *
 * Server Component: los filtros llegan desde la URL ya normalizados y los datos
 * se resuelven aquí, así que el cliente no carga ni el catálogo de categorías ni
 * las notas. La única parte interactiva es la barra de filtros, y solo escribe en
 * la URL.
 *
 * Las opciones de los desplegables se piden a la fuente, no se derivan de la
 * página actual: filtrar por una categoría que solo aparece en la página 3 tiene
 * que poder hacerse desde la 1.
 */
export const NewsListView = async ({
  page,
  search,
  authorId,
  categorySlug,
  sort,
}: NewsListFilters) => {
  const t = await getT();
  const [result, categories, authors] = await Promise.all([
    content.listPosts({
      page,
      limit: PAGE_SIZE,
      search,
      authorId,
      categorySlug,
      sort,
    }),
    content.listCategories(),
    content.listAuthors(),
  ]);

  const hasFilters = Boolean(search || authorId || categorySlug);

  const title = t(ROUTES.news.labelKey);

  return (
    <>
    <PageHero
      crumbs={[crumb(t, "home", "nav.home"), { label: title }]}
      title={title}
      description={t("news.subtitle")}
    />
    <Container className="flex gap-6 pt-10 pb-24 md:pt-14 md:pb-32">
      <div className="flex min-w-0 flex-1 flex-col gap-3">

        {/* `Suspense` es requisito de Next para `useSearchParams` en la copia congelada. */}
        <SoloEn etapas={CON_CONTENIDO}>
          <Suspense fallback={<div className="h-11" />}>
            <NewsFilters
              page={result.page}
              totalPages={result.totalPages}
              categories={categories.map((category) => ({
                value: category.slug,
                label: category.name,
              }))}
              authors={authors.map((author) => ({
                value: author.id,
                label: author.name,
              }))}
            />
          </Suspense>
        </SoloEn>

        {/* El encabezado y los filtros se conservan con el listado vacío: sin
            ellos no habría forma de deshacer el filtro que lo dejó así. */}
        {/* Encabezado de sección: las tarjetas no deben saltar de h1 a h3. */}
        <h2 className="sr-only">{t("news.listHeading")}</h2>

        {/* `sin-contenido` = nada cargado: las notas de relleno no se muestran. */}
        <SoloEn etapas={["sin-contenido"]}>
          <EmptyState className="mt-8" message="Aún no hay noticias publicadas." />
        </SoloEn>
        <SoloEn etapas={CON_CONTENIDO}>
          {result.items.length === 0 ? (
            <EmptyState
              className="mt-8"
              message={
                hasFilters
                  ? "No hay noticias para los filtros seleccionados."
                  : "Aún no hay noticias publicadas."
              }
            />
          ) : (
            <ul className="flex flex-col gap-8 pt-8">
              {result.items.map((post, index) => (
                <li key={post.id}>
                  <NewsListCard post={post} priority={index === 0} />
                </li>
              ))}
            </ul>
          )}
        </SoloEn>
      </div>

      <AccessAside className="mt-0" />
    </Container>
    </>
  );
};
