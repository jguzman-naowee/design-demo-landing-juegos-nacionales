import type { Metadata } from "next";
import { DelegacionesView } from "@/modules/delegaciones/views/DelegacionesView";
import { getT } from "@/i18n/server";

export const revalidate = 300;

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getT();

  return {
    title: t("page.delegations"),
    description: t("delegations.body"),
  };
};

/** «Delegaciones», sección propia dentro de «Los Juegos». */
export default function DelegacionesPage() {
  return <DelegacionesView />;
}
