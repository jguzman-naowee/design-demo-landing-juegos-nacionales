import type { Metadata } from "next";
import { GalleryView } from "@/modules/gallery/views/GalleryView";
import { getT } from "@/i18n/server";

export const revalidate = 300;

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getT())("page.gallery"),
  description:
    "Imágenes de las competencias de los Juegos Deportivos Nacionales y Paranacionales 2027.",
});

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ album?: string }>;
}) {
  const { album } = await searchParams;

  return <GalleryView albumSlug={album?.trim() || undefined} />;
}
