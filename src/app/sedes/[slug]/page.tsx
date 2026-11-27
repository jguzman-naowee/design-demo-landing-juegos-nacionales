import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VENUES } from "@/modules/sedes/data";
import { SedeProfileView } from "@/modules/sedes/views/SedeProfileView";

/** Ficha de cada sede. Prerenderizada: un slug desconocido responde 404. */
export const dynamicParams = false;

export const generateStaticParams = () => VENUES.map((sede) => ({ slug: sede.slug }));

type Params = Promise<{ slug: string }>;

export const generateMetadata = async ({ params }: { params: Params }): Promise<Metadata> => {
  const { slug } = await params;
  return { title: VENUES.find((sede) => sede.slug === slug)?.name };
};

export default async function SedeProfilePage({ params }: { params: Params }) {
  const { slug } = await params;
  const sede = VENUES.find((v) => v.slug === slug);
  if (!sede) notFound();
  return <SedeProfileView sede={sede} />;
}
