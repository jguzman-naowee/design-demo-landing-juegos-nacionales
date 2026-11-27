import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDelegation, getEvent, getSport, listSessions, matchSessions } from "@/modules/competition/queries";
import { MatchView } from "@/modules/results/views/MatchView";

// Solo partidos con rivales definidos; con la exportación estática, cualquier otro es 404.
export const dynamicParams = false;

// Da los dos segmentos: el de `[prueba]` está en su page.tsx y no se hereda.
export const generateStaticParams = () =>
  matchSessions().map((session) => ({ prueba: session.eventId, partido: session.id }));

type Params = Promise<{ prueba: string; partido: string }>;

const find = async (params: Params) => {
  const { prueba, partido } = await params;
  const event = getEvent(prueba);
  const session = listSessions({ eventId: prueba }).find((s) => s.id === partido && s.sides);
  return event && session ? { event, session } : null;
};

export const generateMetadata = async ({ params }: { params: Params }): Promise<Metadata> => {
  const found = await find(params);
  if (!found) return {};
  const [home, away] = found.session.sides!.map((id) => getDelegation(id)?.name ?? id);
  return { title: `${home} vs. ${away} · ${found.session.round} · ${getSport(found.event.sportId)?.name}` };
};

export default async function MatchPage({ params }: { params: Params }) {
  const found = await find(params);
  if (!found) notFound();
  return <MatchView event={found.event} session={found.session} />;
}
