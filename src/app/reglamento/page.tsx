import type { Metadata } from "next";
import { MOBILE_ART_RATIO } from "@/components/UX-UI/Banner";
import { DocumentsView } from "@/modules/documents/views/DocumentsView";
import { getT } from "@/i18n/server";

export const revalidate = 300;

export const generateMetadata = async (): Promise<Metadata> => ({
  title: (await getT())("page.regulations"),
  description:
    "Reglamentos de cada deporte de los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027.",
});

/**
 * Pestañas de la página. Los slugs viajan en la URL (`?tipo=`), así que se puede
 * enlazar directamente a los para-deportes.
 *
 * Provisional: cuando el CMS gestione la clasificación, esto pasa a
 * `content.listDocumentCategories("reglamentos")`.
 */
const SPORT_KINDS = [
  { slug: "individuales", labelKey: "documents.sport.individual" },
  { slug: "conjunto", labelKey: "documents.sport.team" },
  { slug: "para", labelKey: "documents.sport.para" },
  { slug: "otro", labelKey: "documents.sport.other" },
] as const;

/** Un valor de página inválido cae a la 1 en vez de reventar. */
const toPage = (value?: string) => {
  const parsed = Number(value ?? 1);
  return Number.isFinite(parsed) && parsed > 0 ? Math.trunc(parsed) : 1;
};

/** Un tipo desconocido se ignora: equivale a "Todos". */
const toCategory = (value?: string) =>
  SPORT_KINDS.some((kind) => kind.slug === value) ? value : undefined;

export default async function RegulationsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; tipo?: string; q?: string }>;
}) {
  const t = await getT();
  const { page, tipo, q } = await searchParams;

  return (
    <DocumentsView
      group="reglamentos"
      title={t("documents.regulations.title")}
      description={t("documents.regulations.body")}
      breadcrumbLabel={t("documents.regulations.crumb")}
      href="/reglamento"
      banner={{
        src: "/images/banner-reglamento.png",
        mobileArt: {
          src: "/images/banner-reglamento-responsive.png",
          width: 1033,
          height: 993,
        },
        mobileRatio: MOBILE_ART_RATIO.regulations,
        label: t("documents.regulations.title"),
      }}
      page={toPage(page)}
      categories={SPORT_KINDS.map(({ slug, labelKey }) => ({
        slug,
        label: t(labelKey),
      }))}
      category={toCategory(tipo)}
      searchable
      search={q?.trim() || undefined}
    />
  );
}
