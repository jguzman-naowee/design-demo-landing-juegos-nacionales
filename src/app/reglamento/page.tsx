import type { Metadata } from "next";
import { SportsHubView } from "@/modules/documents/views/SportsHubView";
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
 * Entrada por el lateral de accesos: sirve la misma tabla que `/deportes`. La ruta
 * se conserva porque hay enlaces ya repartidos; los filtros llevan a `/deportes`.
 */
export default async function RegulationsPage() {
  return <SportsHubView params={null} />;
}
