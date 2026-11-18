import type { Metadata } from "next";
import { SupportView } from "@/modules/support/views/SupportView";
import { getT } from "@/i18n/server";

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getT())("page.support"),
  description:
    "Formulario de soporte de los Juegos Deportivos Nacionales y Paranacionales 2027.",
});

/**
 * RAMA DE COPIA CONGELADA. En `main` la página lee `?seccion=` y `?tab=` y la
 * vista renderiza solo lo que toca. Aquí el servidor pinta las tres secciones y
 * elige el navegador (ver `SupportSections`): las URLs no cambian, así que el
 * enlace del menú al directorio sigue llevando donde debe.
 */
export default async function SupportPage() {
  return <SupportView />;
}
