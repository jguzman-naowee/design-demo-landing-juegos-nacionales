import {
  Banner,
  INTERIOR_BANNER,
  MOBILE_ART_RATIO,
} from "@/components/UX-UI/Banner";
import { Section } from "@/components/UX-UI/Section";
import { Title } from "@/components/UX-UI/Title";
import { cn } from "@/lib/utils";
import { Cierre2027 } from "../components/Cierre2027";
import { HistoriaHero } from "../components/HistoriaHero";
import { TimelineRail } from "../components/TimelineRail";

/**
 * Propuesta A de la página «Historia de los juegos».
 *
 * Banner a sangre (patrón de páginas interiores) + encabezado con migas y título
 * + línea del tiempo como riel horizontal navegable + cierre de la edición 2027.
 */
export const HistoriaViewA = () => (
  <>
    {/* Portada a sangre, como reglamento/soporte: el arte ya lleva el rótulo
        quemado, así que `alt=""` (decorativo) y el título real va en el `h1` del
        encabezado. Sin arte propio para móvil: se recorta el panorámico. */}
    <Banner
      src="/images/banner-historia.png"
      alt=""
      label="Conoce la historia de los juegos"
      rounded
      priority
      quality={90}
      className={cn(INTERIOR_BANNER, MOBILE_ART_RATIO.wideFallback)}
    />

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
