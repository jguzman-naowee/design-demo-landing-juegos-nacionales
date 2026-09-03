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
 * Entrada por el lateral de accesos. Comparte vista con `/deportes`, al que se
 * llega desde el menú principal: son la misma página vista desde dos sitios. La
 * ruta se conserva aunque la sección ya no se llame Reglamentos — cambiarla pide
 * un redirect y rompería los enlaces ya repartidos.
 */
export default async function RegulationsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; tipo?: string; q?: string }>;
}) {
  const { page, tipo, q } = await searchParams;

  return <SportsManualsView href="/reglamento" page={page} tipo={tipo} q={q} />;
}
