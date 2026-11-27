import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDelegation, listDelegations } from "@/modules/competition/queries";
import { DelegationProfileView } from "@/modules/delegaciones/views/DelegationProfileView";

/** Ficha de cada delegación. Prerenderizada: un slug desconocido responde 404. */
export const dynamicParams = false;

export const generateStaticParams = () => listDelegations().map((d) => ({ slug: d.id }));

type Params = Promise<{ slug: string }>;

export const generateMetadata = async ({ params }: { params: Params }): Promise<Metadata> => ({
  title: getDelegation((await params).slug)?.name,
});

export default async function DelegationProfilePage({ params }: { params: Params }) {
  const delegation = getDelegation((await params).slug);
  if (!delegation) notFound();
  return <DelegationProfileView delegation={delegation} />;
}
