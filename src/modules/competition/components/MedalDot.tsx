import { Medal } from "@/shared/components/competition/Medal";
import type { MedalType } from "../types";

/** Medalla real (la misma de toda la landing). El metal siempre se nombra también en texto. */
export const MedalDot = ({ type, className }: { type: MedalType; className?: string }) => (
  <Medal type={type} size={22} label="" className={className} />
);
