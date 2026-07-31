import type { Metadata } from "next";
import { NewsListView } from "@/modules/news/views/NewsListView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Noticias",
  description: "Toda la actualidad de los Juegos Paranacionales.",
};

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const parsed = Number(page ?? 1);
  const current = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;

  return <NewsListView page={current} />;
}
