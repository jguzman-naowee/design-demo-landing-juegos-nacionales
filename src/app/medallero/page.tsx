import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { MedalleroView } from "@/modules/medallero/views/MedalleroView";

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getT();

  return { title: t("medals.title"), description: t("medals.body") };
};

export default function MedalleroPage() {
  return <MedalleroView />;
}
