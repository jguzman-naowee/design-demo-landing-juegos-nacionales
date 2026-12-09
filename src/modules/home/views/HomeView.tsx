import { Banner } from "@/components/UX-UI/Banner";
import { SoloEn } from "@/shared/components/etapa/SoloEn";
import { GallerySection } from "../components/GallerySection";
import { HeroFlagMarquee } from "../components/HeroFlagMarquee";
import { HomeCountdown, HoyEnLosJuegos } from "../components/HomeEtapa";
import { buildHeroAlts } from "../components/HeroCopy";
import { HeroLayers } from "../components/HeroLayers";
import { MainAccessSection } from "../components/MainAccessSection";
import { NewsSection } from "../components/NewsSection";
import { getT } from "@/i18n/server";

/**
 * Vista de la home. Una sección por componente en `modules/home/components/`,
 * cada uno recibiendo sus datos ya en forma de dominio (`content/types`) —
 * nunca DTO del CMS.
 *
 * Los banners no tienen componente propio: son la primitiva `Banner` con props,
 * porque lo único que cambia entre uno y otro son la imagen y las medidas.
 */
export const HomeView = async () => {
  const t = await getT();

  return (
    <>
      {/* El h1 va oculto mientras el título viva dentro del arte del banner. */}
      <h1 className="sr-only">{t("home.title")}</h1>

      {/* Portada por capas, pegada al header y de alto acotado (DC-139); el fondo es el LCP. */}
      <section
        aria-label={t("home.cover")}
        className="relative -mt-3 h-72 w-full overflow-clip sm:-mt-8 sm:h-112 md:-mt-3 md:h-124 lg:h-140"
      >
        <HeroLayers
          alts={{
            titulo: t("home.hero.title"),
            deportes: t("home.hero.sports"),
            subtitulo: t("home.hero.subtitle"),
          }}
          etapaAlts={buildHeroAlts(t)}
          mascotLabel={t("home.hero.mascot")}
        >
          <HeroFlagMarquee />
        </HeroLayers>
      </section>

      {/* Propuestas por etapa: la cuenta regresiva solo antes del arranque; «Hoy» solo durante los Juegos. */}
      <SoloEn etapas={["antes"]}>
        <HomeCountdown />
      </SoloEn>
      <SoloEn etapas={["en-juego"]}>
        <HoyEnLosJuegos />
      </SoloEn>

      <MainAccessSection />
      <NewsSection />

      {/*
        Naki, la mascota. Sin redondeo: no monta sobre nada y el radio dejaría
        dos triángulos de fondo. Sin `priority`: está fuera del primer
        pantallazo y competiría con el LCP de la portada.
      */}
      <Banner
        src="/images/banner-naki-full.png"
        alt={t("home.mascot.alt")}
        label={t("home.mascot")}
        // El texto del arte está a la derecha: en móvil el centrado le comía el final de cada línea.
        objectPosition="object-[70%_50%] sm:object-center"
        className="h-60 sm:h-80 lg:h-116.5"
      />

      <GallerySection />
    </>
  );
};
