import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { content } from "@/content/services";
import { PostDetailView } from "@/modules/news/views/PostDetailView";

export const revalidate = 300;

/**
 * En `main` esto va en `true`: un slug no pre-generado se renderiza bajo demanda
 * y se cachea, que es lo que permite publicar una noticia sin redesplegar.
 *
 * Aquí va en `false` porque la copia congelada no tiene servidor que renderice
 * bajo demanda, y Next exige un booleano literal —no acepta leer la variable de
 * entorno—. Es una de las dos líneas que esta rama NO puede devolver a `main`.
 */
export const dynamicParams = false;

/**
 * Slugs a pre-generar. Solo hace falta para la copia congelada: sin esto, Next
 * no sabe qué noticias existen y no escribe ninguna página de detalle.
 */
export const generateStaticParams = async () => {
  if (process.env.STATIC_EXPORT !== "1") return [];

  const { items } = await content.listPosts({ page: 1, limit: 500 });
  return items.map((post) => ({ slug: post.slug }));
};

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await content.getPostBySlug(slug);
  if (!post) return {};

  return {
    title: post.seo?.title ?? post.title,
    description: post.seo?.description ?? post.excerpt,
    robots: post.seo?.noIndex ? { index: false } : undefined,
    openGraph: {
      type: "article",
      title: post.seo?.title ?? post.title,
      description: post.seo?.description ?? post.excerpt,
      publishedTime: post.publishedAt,
      images: post.seo?.image?.url ?? post.hero?.url,
    },
  };
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await content.getPostBySlug(slug);

  if (!post) notFound();

  return <PostDetailView post={post} />;
}
