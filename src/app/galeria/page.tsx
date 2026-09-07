import type { Metadata } from "next";
import { GalleryView } from "@/modules/gallery/views/GalleryView";
import { getT } from "@/i18n/server";

export const revalidate = 300;

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getT())("page.gallery"),
  description:
    "Imágenes de las competencias de los Juegos Deportivos Nacionales y Paranacionales 2027.",
});

/**
 * RAMA DE COPIA CONGELADA. En `main` esta página lee los filtros de la URL y la
 * vista recorta en el servidor. Pages no ejecuta nada, así que aquí se renderiza
 * la primera página sin filtrar: los controles se ven y escriben en la URL, pero
 * no reordenan la lista. Es la degradación conocida de esta variante.
 */
export default async function GalleryPage() {

  return <GalleryView />;
}
