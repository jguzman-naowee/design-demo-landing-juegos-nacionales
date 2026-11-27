import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allStages, findStage } from "@/modules/sedes/model";
import { StageProfileView } from "@/modules/sedes/views/StageProfileView";

/** Ficha de cada escenario, de todas las sedes. Prerenderizada: un id desconocido responde 404. */
export const dynamicParams = false;

export const generateStaticParams = () => allStages().map(({ stage }) => ({ id: stage.id }));

type Params = Promise<{ id: string }>;

export const generateMetadata = async ({ params }: { params: Params }): Promise<Metadata> => ({
  title: findStage((await params).id)?.stage.name,
});

export default async function StageProfilePage({ params }: { params: Params }) {
  const found = findStage((await params).id);
  if (!found) notFound();
  return <StageProfileView stage={found.stage} sede={found.sede} />;
}
