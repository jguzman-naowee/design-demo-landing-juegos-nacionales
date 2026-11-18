import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getEvent, getSport, listEvents } from "@/modules/competition/queries";
import { EventView } from "@/modules/results/views/EventView";

export const generateStaticParams = () => listEvents().map((event) => ({ prueba: event.id }));

type Params = Promise<{ prueba: string }>;

export const generateMetadata = async ({ params }: { params: Params }): Promise<Metadata> => {
  const event = getEvent((await params).prueba);
  if (!event) return {};
  return { title: `${event.name} · ${getSport(event.sportId)?.name}` };
};

export default async function EventPage({ params }: { params: Params }) {
  const event = getEvent((await params).prueba);
  if (!event) notFound();
  return <EventView event={event} />;
}
