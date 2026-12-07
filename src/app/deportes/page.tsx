import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import type { SportsRawParams } from "@/modules/documents/sportsCatalog";
import { SportsHubView } from "@/modules/documents/views/SportsHubView";

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getT();
  return { title: t("sportsHub.title"), description: t("sportsHub.body") };
};

/**
 * Índice unificado de deportes: pictograma, manual y programación. Parámetros en castellano.
 * En la copia estática no hay petición: `null` deja que el navegador lea la URL.
 */
export default async function SportsPage({ searchParams }: { searchParams: Promise<SportsRawParams> }) {
  return <SportsHubView params={process.env.STATIC_EXPORT === "1" ? null : await searchParams} vaciaSinContenido />;
}
