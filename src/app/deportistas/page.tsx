import type { Metadata } from "next";
import { AthletesListView } from "@/modules/athletes/views/AthletesListView";
import { getT } from "@/i18n/server";

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getT())("page.athletes"),
  description:
    "Directorio de deportistas de los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales.",
});

/**
 * Parámetros de la URL, en castellano porque son visibles para quien comparte
 * el enlace. La traducción al contrato de la fuente se hace aquí: los
 * componentes no conocen los nombres de la query.
 */
interface AthletesSearchParams {
  page?: string;
  q?: string;
  sexo?: string;
  departamento?: string;
  deporte?: string;
}

/** Un valor de página inválido cae a la 1 en vez de reventar. */
const toPage = (value?: string) => {
  const parsed = Number(value ?? 1);
  return Number.isFinite(parsed) && parsed > 0 ? Math.trunc(parsed) : 1;
};

/** Cadenas vacías fuera: `?deporte=` no es un filtro. */
const clean = (value?: string) => value?.trim() || undefined;

/**
 * RAMA DE COPIA CONGELADA. En `main` esta página lee los filtros de la URL y la
 * vista recorta en el servidor. Pages no ejecuta nada, así que aquí se renderiza
 * la primera página sin filtrar: los controles se ven y escriben en la URL, pero
 * no reordenan la lista. Es la degradación conocida de esta variante.
 */
export default async function DeportistasPage() {

  return <AthletesListView page={1} />;
}
