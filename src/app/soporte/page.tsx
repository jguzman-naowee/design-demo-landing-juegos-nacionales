import type { Metadata } from "next";
import {
  DEFAULT_SUPPORT_SECTION,
  DEFAULT_SUPPORT_TAB,
  SUPPORT_SECTIONS,
  SUPPORT_TABS,
} from "@/modules/support/constants";
import { SupportView } from "@/modules/support/views/SupportView";
import { getT } from "@/i18n/server";

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getT())("page.support"),
  description:
    "Formulario de soporte de los Juegos Deportivos Nacionales y Paranacionales 2027.",
});

/** Un valor desconocido en la URL cae a la sección o pestaña por defecto. */
const pick = (value: string | undefined, allowed: string[], fallback: string) =>
  value && allowed.includes(value) ? value : fallback;

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{ seccion?: string; tab?: string }>;
}) {
  const { seccion, tab } = await searchParams;

  return (
    <SupportView
      section={pick(
        seccion,
        SUPPORT_SECTIONS.map((item) => item.slug),
        DEFAULT_SUPPORT_SECTION,
      )}
      tab={pick(
        tab,
        SUPPORT_TABS.map((item) => item.slug),
        DEFAULT_SUPPORT_TAB,
      )}
    />
  );
}
