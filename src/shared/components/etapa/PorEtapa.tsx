import type { ReactNode } from "react";
import { type Etapa, ETAPAS } from "@/modules/competition/etapa";
import { SoloEn } from "./SoloEn";

/**
 * Pinta la vista de cada etapa, pero una sola vez por cada juego distinto de datos: las etapas
 * cuya `clave` coincide comparten HTML (así el export no se multiplica por cuatro).
 * `clave` debe cambiar con TODO lo que la vista muestre distinto entre etapas.
 */
export const PorEtapa = ({ clave, vista }: { clave: (etapa: Etapa) => string; vista: (etapa: Etapa) => ReactNode }) => {
  const grupos = new Map<string, Etapa[]>();
  for (const etapa of ETAPAS) {
    const key = clave(etapa);
    grupos.set(key, [...(grupos.get(key) ?? []), etapa]);
  }
  return (
    <>
      {[...grupos.values()].map((etapas) => (
        <SoloEn key={etapas.join()} etapas={etapas}>
          {vista(etapas[0])}
        </SoloEn>
      ))}
    </>
  );
};
