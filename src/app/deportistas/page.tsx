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

export default async function DeportistasPage({
  searchParams,
}: {
  searchParams: Promise<AthletesSearchParams>;
}) {
  const { page, q, sexo, departamento, deporte } = await searchParams;

  return (
    <AthletesListView
      page={toPage(page)}
      search={clean(q)}
      gender={clean(sexo)}
      department={clean(departamento)}
      sport={clean(deporte)}
    />
  );
}
