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
 * Entrada por el menú principal. Comparte vista con `/reglamento`, al que se
 * llega desde el lateral de accesos.
 */
export default async function SportsManualsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; tipo?: string; q?: string }>;
}) {
  const { page, tipo, q } = await searchParams;

  return <SportsManualsView href="/deportes" page={page} tipo={tipo} q={q} />;
}
