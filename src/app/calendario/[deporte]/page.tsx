import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSport, listSports } from "@/modules/competition/queries";
import type { RawParams } from "@/modules/competition/selectors";
import { SportView } from "@/modules/sports/views/SportView";

export const generateStaticParams = () => listSports().map((sport) => ({ deporte: sport.id }));

type Params = Promise<{ deporte: string }>;

export const generateMetadata = async ({ params }: { params: Params }): Promise<Metadata> => {
  const sport = getSport((await params).deporte);
  return { title: sport?.name };
};

export default async function SportPage({ params, searchParams }: { params: Params; searchParams: Promise<RawParams> }) {
  const sport = getSport((await params).deporte);
  if (!sport) notFound();
  // En la copia estática no hay petición: `null` deja que el navegador lea la URL.
  return <SportView sport={sport} params={process.env.STATIC_EXPORT === "1" ? null : await searchParams} />;
}
