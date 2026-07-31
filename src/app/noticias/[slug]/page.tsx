import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { content } from "@/content/services";
import { PostDetailView } from "@/modules/news/views/PostDetailView";

export const revalidate = 300;

/**
 * Con `false`, un slug no pre-generado se renderiza bajo demanda y se cachea.
 * Es lo que permite que una noticia recién publicada exista sin redeploy.
 */
export const dynamicParams = true;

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
