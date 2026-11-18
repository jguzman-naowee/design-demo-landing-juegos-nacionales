import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ATHLETES } from "@/modules/athletes/fixtures";
import { getAthlete } from "@/modules/competition/queries";
import { AthleteProfileView } from "@/modules/deportistas/views/AthleteProfileView";

/**
 * Ficha de cada deportista. Se prerenderiza entera: con la compilación estática
 * no hay servidor que atienda un id desconocido, y `dynamicParams` en `false`
 * hace que cualquier otro responda 404.
 */
export const dynamicParams = false;

export const generateStaticParams = () =>
  ATHLETES.map((athlete) => ({ id: athlete.id }));

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> => {
  const athlete = getAthlete((await params).id);
  return { title: athlete?.name ?? "Deportistas" };
};

export default async function AthletePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const athlete = getAthlete((await params).id);
  if (!athlete) notFound();

  return <AthleteProfileView athlete={athlete} />;
}
