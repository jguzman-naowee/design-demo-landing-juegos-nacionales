import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { ScheduleView } from "@/modules/schedule/views/ScheduleView";

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getT();

  return {
    title: t("page.schedule"),
    description: t("schedule.intro"),
  };
};

/**
 * Leer `searchParams` vuelve la ruta dinámica: «hoy» es el de la petición y la
 * vista (`?vista=mes`) sale ya pintada. La copia estática la resuelve en el navegador.
 */
export default async function SchedulePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (process.env.STATIC_EXPORT !== "1") await searchParams;
  return <ScheduleView />;
}
