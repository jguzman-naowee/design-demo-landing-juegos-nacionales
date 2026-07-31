import { Section } from "@/components/UX-UI/Section";
import { content } from "@/content/services";
import { EmptyState } from "@/shared/components/EmptyState";
import { Pagination } from "@/shared/components/Pagination";
import { PostCard } from "../components/PostCard";

const PAGE_SIZE = 9;

interface NewsListViewProps {
  page?: number;
  categorySlug?: string;
}

/**
 * Listado de noticias. Es un Server Component: obtiene los datos en el servidor
 * y la página se cachea con ISR, sin JavaScript de datos en el cliente.
 */
export const NewsListView = async ({
  page = 1,
  categorySlug,
}: NewsListViewProps) => {
  const result = await content.listPosts({
    page,
    limit: PAGE_SIZE,
    categorySlug,
  });

  const buildHref = (target: number) =>
    target === 1 ? "/noticias" : `/noticias?page=${target}`;

  return (
    <Section title="Noticias" eyebrow="Actualidad">
      {result.items.length === 0 ? (
        <EmptyState
          message={
            categorySlug
              ? "No hay noticias en esta categoría."
              : "Aún no hay noticias publicadas."
          }
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((post, index) => (
              <PostCard key={post.id} post={post} priority={index === 0} />
            ))}
          </div>
          <Pagination
            className="mt-12"
            buildHref={buildHref}
            state={{
              page: result.page,
              limit: result.limit,
              total: result.total,
              totalPages: result.totalPages,
            }}
          />
        </>
      )}
    </Section>
  );
};
