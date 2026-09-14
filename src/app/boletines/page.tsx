import type { Metadata } from "next";
import { DocumentsView } from "@/modules/documents/views/DocumentsView";
import { getT } from "@/i18n/server";

export const revalidate = 300;

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getT();

  return {
    title: t("page.bulletins"),
    description: t("documents.bulletins.body"),
  };
};

/** Un valor de página inválido cae a la 1 en vez de reventar. */
const toPage = (value?: string) => {
  const parsed = Number(value ?? 1);
  return Number.isFinite(parsed) && parsed > 0 ? Math.trunc(parsed) : 1;
};

export default async function BulletinsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const t = await getT();
  const { page } = await searchParams;

  return (
    <DocumentsView
      group="boletines"
      title={t("documents.bulletins.title")}
      description={t("documents.bulletins.body")}
      breadcrumbLabel={t("documents.bulletins.crumb")}
      href="/boletines"
      // Sin portada a pedido de diseño (2026-08-11): el listado arranca bajo el
      // header. La ruta sigue siendo `/boletines` aunque la sección se llame
      // Documentación; cambiarla pide un redirect y no toca hoy.
      page={toPage(page)}
    />
  );
}
