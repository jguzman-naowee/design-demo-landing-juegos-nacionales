import type { Metadata } from "next";
import { SedesView } from "@/modules/sedes/views/SedesView";
import { getT } from "@/i18n/server";

export const revalidate = 300;

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getT();

  return {
    title: t("page.venues"),
    description: t("venues.body"),
  };
};

/** «Sedes y escenarios», sección propia dentro de «Los Juegos». */
export default function SedesPage() {
  return <SedesView />;
}
