import type { Venue } from "@/modules/competition/types";
import { VENUES } from "./data";

/** Perfil de un escenario: solo existe si su sede está publicada (como en `allStages`). */
export const venueHref = (venue?: Pick<Venue, "id" | "sedeId">): string | undefined =>
  venue?.sedeId && VENUES.some((s) => s.slug === venue.sedeId) ? `/escenarios/${venue.id}` : undefined;
