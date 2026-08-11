import type { Metadata } from "next";
import { DocumentsView } from "@/modules/documents/views/DocumentsView";
import { getT } from "@/i18n/server";

export const revalidate = 300;

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getT())("page.bulletins"),
  description:
    "Boletines técnicos de los deportes de los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027.",
});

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
      banner={{
        src: "/images/banner-boletines-tecnicos.png",
        label: t("documents.bulletins.title"),
      }}
      page={toPage(page)}
    />
  );
}
