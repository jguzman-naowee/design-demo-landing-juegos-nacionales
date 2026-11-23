import type { Metadata } from "next";
import { HistoriaViewA } from "@/modules/historia/views/HistoriaViewA";
import { getT } from "@/i18n/server";

export const revalidate = 300;

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getT())("page.history"),
  description:
    "Casi un siglo de los Juegos Deportivos Nacionales y Paranacionales de Colombia, de 1928 a la edición Córdoba–Sucre 2027 y su personaje Naki.",
});

/** Propuesta A — riel horizontal navegable. */
export default function HistoriaPage() {
  return <HistoriaViewA />;
}
