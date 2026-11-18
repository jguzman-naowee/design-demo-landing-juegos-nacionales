import type { Metadata } from "next";
import type { PostSort } from "@/content/services/contentSource";
import { NewsListView } from "@/modules/news/views/NewsListView";
import { getT } from "@/i18n/server";

export const revalidate = 300;

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getT())("page.news"),
  description:
    "Toda la actualidad de los Juegos Nacionales y Paranacionales 2027.",
});

/**
 * Parámetros de la URL, en castellano porque son visibles para quien comparte el
 * enlace. La traducción al contrato de contenido (`search`, `sort`, `authorId`…)
 * se hace aquí: los componentes no conocen los nombres de la query y la capa de
 * contenido no conoce la URL.
 */
interface NewsSearchParams {
  page?: string;
  q?: string;
  orden?: string;
  autor?: string;
  categoria?: string;
}

/** Un valor de página inválido cae a la 1 en vez de reventar. */
const toPage = (value?: string) => {
  const parsed = Number(value ?? 1);
  return Number.isFinite(parsed) && parsed > 0 ? Math.trunc(parsed) : 1;
};

/** Solo se aceptan los dos órdenes del contrato; cualquier otro se ignora. */
const toSort = (value?: string): PostSort | undefined => {
  if (value === "antiguas") return "oldest";
  if (value === "recientes") return "recent";
  return undefined;
};

/** Cadenas vacías fuera: `?autor=` no es un filtro. */
const clean = (value?: string) => value?.trim() || undefined;

/**
 * RAMA DE COPIA CONGELADA. En `main` esta página lee los filtros de la URL y la
 * vista recorta en el servidor. Pages no ejecuta nada, así que aquí se renderiza
 * la primera página sin filtrar: los controles se ven y escriben en la URL, pero
 * no reordenan la lista. Es la degradación conocida de esta variante.
 */
export default async function NewsPage() {

  return <NewsListView page={1} />;
}
