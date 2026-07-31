import type { Metadata } from "next";
import { DocumentsView } from "@/modules/documents/views/DocumentsView";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Boletines técnicos",
  description:
    "Boletines técnicos de los deportes de los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027.",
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
  const { page } = await searchParams;

  return (
    <DocumentsView
      group="boletines"
      title="Boletines técnicos"
      description="Boletines técnicos de los deportes de los Juegos Deportivos Nacionales y Paranacionales."
      breadcrumbLabel="Boletines"
      href="/boletines"
      banner={{
        src: "/images/banner-boletines-tecnicos.png",
        label: "Boletines técnicos",
      }}
      page={toPage(page)}
    />
  );
}
