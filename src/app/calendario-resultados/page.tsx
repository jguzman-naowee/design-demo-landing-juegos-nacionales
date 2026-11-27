import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import type { ExplorerRaw } from "@/modules/competition/explorerModel";
import { CalendarView } from "@/modules/schedule/views/CalendarView";

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getT();
  return { title: t("calendar.title"), description: t("competition.expandHint") };
};

/**
 * Parámetros en castellano, visibles al compartir el enlace. Un valor inválido se ignora.
 * En la copia estática no hay petición: `null` deja que el navegador lea la URL.
 */
export default async function CalendarResultsPage({ searchParams }: { searchParams: Promise<ExplorerRaw> }) {
  return <CalendarView params={process.env.STATIC_EXPORT === "1" ? null : await searchParams} />;
}
