import type { Metadata } from "next";
import { SportsManualsView } from "@/modules/documents/views/SportsManualsView";
import { getT } from "@/i18n/server";

export const revalidate = 300;

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getT();

  return {
    title: t("page.sportsManuals"),
    description: t("documents.sportsManuals.body"),
  };
};

/**
 * Entrada por el lateral de accesos: listado de instructivos. `/deportes` ya no
 * comparte esta vista (tiene la suya, con pictogramas y programación). La ruta se
 * conserva porque cambiarla rompería los enlaces ya repartidos.
 */
export default async function RegulationsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; tipo?: string; q?: string }>;
}) {
  const { page, tipo, q } = await searchParams;

  return <SportsManualsView href="/reglamento" page={page} tipo={tipo} q={q} />;
}
