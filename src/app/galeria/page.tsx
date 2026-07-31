import type { Metadata } from "next";
import { GalleryView } from "@/modules/gallery/views/GalleryView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Galería de fotos",
  description:
    "Imágenes de las competencias de los Juegos Deportivos Nacionales y Paranacionales 2027.",
};

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ album?: string }>;
}) {
  const { album } = await searchParams;

  return <GalleryView albumSlug={album?.trim() || undefined} />;
}
