import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { DeportistasView } from "@/modules/deportistas/views/DeportistasView";

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getT();

  return {
    title: t("athletes.title"),
    description: t("athletes.body"),
  };
};

export default function DeportistasPage() {
  return <DeportistasView />;
}
