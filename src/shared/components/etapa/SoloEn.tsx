import type { ReactNode } from "react";
import type { Etapa } from "@/modules/competition/etapa";

/**
 * Variante que solo se ve en esas etapas. Las demás quedan en el HTML pero ocultas por
 * `html[data-etapa]`, que el script del layout fija antes de pintar: sin parpadeo ni espera a hidratar.
 */
export const SoloEn = ({ etapas, children }: { children: ReactNode; etapas: readonly Etapa[] }) => (
  <div data-etapa-solo={etapas.join(" ")}>{children}</div>
);
