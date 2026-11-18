import { Section } from "@/components/UX-UI/Section";
import { Title } from "@/components/UX-UI/Title";
import { Cierre2027 } from "../components/Cierre2027";
import { HistoriaHero } from "../components/HistoriaHero";
import { TimelineRail } from "../components/TimelineRail";

/** Propuesta A de «Historia de los juegos»: la línea del tiempo va en riel horizontal. */
export const HistoriaViewA = () => (
  <>
    <HistoriaHero />

    <Section id="linea-del-tiempo" tone="alt">
      <Title as="h2" className="mb-10 text-center text-balance md:mb-12">
        Línea del tiempo de los juegos
      </Title>
      <TimelineRail />
    </Section>

    <Cierre2027 />
  </>
);
