import type { Metadata } from "next";
import { MascotaView } from "@/modules/mascota/views/MascotaView";
import { getT } from "@/i18n/server";
import { MASCOTA } from "@/modules/mascota/data";

export const revalidate = 300;

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getT())("page.mascot"),
  description: MASCOTA.paragraphs[0],
});

/** «Conoce a la mascota», sección propia dentro de «Los Juegos» (HU-CO-10). */
export default function MascotaPage() {
  return <MascotaView />;
}
