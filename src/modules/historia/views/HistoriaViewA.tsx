import { Cierre2027 } from "../components/Cierre2027";
import { HistoriaHero } from "../components/HistoriaHero";
import { TimelineRail } from "../components/TimelineRail";

/** Propuesta A de «Historia de los juegos»: la línea del tiempo va en riel horizontal. */
export const HistoriaViewA = () => (
  <>
    <HistoriaHero />
    <TimelineRail title="Línea del tiempo de los juegos" />
    <Cierre2027 />
  </>
);
