import { PorEtapa } from "@/shared/components/etapa/PorEtapa";
import { type DayProgramData, programOfEtapa } from "../dayProgram";
import { DayProgramPanel } from "./DayProgramPanel";

/**
 * Programación de la jornada: la de hoy o, si hoy no hay competencias, la del próximo día que las tenga.
 * Una variante por etapa, con solo las filas del día: no viaja el programa entero cuatro veces.
 */
export const DayProgram = ({ data }: { data: DayProgramData }) => (
  <PorEtapa
    clave={(etapa) => JSON.stringify(programOfEtapa(data, etapa))}
    vista={(etapa) => <DayProgramPanel {...programOfEtapa(data, etapa)} />}
  />
);
