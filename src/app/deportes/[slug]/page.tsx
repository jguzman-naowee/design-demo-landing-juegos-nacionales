import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSport, listSports } from "@/modules/competition/queries";
import { SportProfileView } from "@/modules/sports/views/SportProfileView";

/** Ficha de cada deporte. Prerenderizada: un slug desconocido responde 404. */
export const dynamicParams = false;

export const generateStaticParams = () => listSports().map((sport) => ({ slug: sport.id }));

type Params = Promise<{ slug: string }>;

export const generateMetadata = async ({ params }: { params: Params }): Promise<Metadata> => ({
  title: getSport((await params).slug)?.name,
});

export default async function SportProfilePage({ params }: { params: Params }) {
  const sport = getSport((await params).slug);
  if (!sport) notFound();
  return <SportProfileView sport={sport} />;
}
