import { redirect } from "next/navigation";
import { listSports } from "@/modules/competition/queries";

export const generateStaticParams = () => listSports().map((sport) => ({ deporte: sport.id }));

type Params = Promise<{ deporte: string }>;

// La programación de cada deporte vive en su ficha. 307: la estructura aún puede moverse.
export default async function SportCalendarRedirect({ params }: { params: Params }) {
  redirect(`/deportes/${(await params).deporte}#calendario`);
}
