import { Banner } from "@/components/UX-UI/Banner";
import { GallerySection } from "../components/GallerySection";
import { MainAccessSection } from "../components/MainAccessSection";
import { NewsSection } from "../components/NewsSection";

/**
 * Vista de la home. Una sección por componente en `modules/home/components/`,
 * cada uno recibiendo sus datos ya en forma de dominio (`content/types`) —
 * nunca DTO del CMS.
 *
 * Los banners no tienen componente propio: son la primitiva `Banner` con props,
 * porque lo único que cambia entre uno y otro son la imagen y las medidas.
 */
export const HomeView = () => {
  return (
    <>
      {/* El h1 va oculto mientras el título viva dentro del arte del banner. */}
      <h1 className="sr-only">Juegos Paranacionales</h1>

      {/*
        Portada. Sube bajo el header con un margen negativo que escala con el
        viewport, para que el borde redondeado de la fila blanca se recorte sobre
        la imagen y no sobre el fondo de la página. El header tiene `z-40`, así
        que queda encima sin que el banner necesite z-index propio.
        `priority` porque es el LCP.

        De `md` en adelante el alto sale de la proporción del arte (1440×800), no
        de un número fijo: con alturas fijas la caja quedaba más panorámica que la
        imagen y `object-cover` recortaba por arriba y por abajo — de ahí que se
        perdiera la franja de logos del pie. Por debajo de `md` sí interesa
        recortar: a proporción nativa el banner mediría ~210px y el arte no se
        leería.
      */}
      <Banner
        src="/images/banner-temporal-1.png"
        alt=""
        label="Portada"
        rounded
        priority
        className="-mt-6 h-95 sm:-mt-12 sm:h-115 md:h-auto md:aspect-[1440/800] lg:-mt-20 xl:-mt-28"
      />

      <MainAccessSection />
      <NewsSection />

      {/*
        Naki, la mascota. Sin redondeo: no monta sobre nada y el radio dejaría
        dos triángulos de fondo. Sin `priority`: está fuera del primer
        pantallazo y competiría con el LCP de la portada.
      */}
      <Banner
        src="/images/banner-naki-v2.png"
        alt=""
        label="Naki, mascota de los Juegos"
        className="h-60 sm:h-80 lg:h-116.5"
      />

      <GallerySection />
    </>
  );
};
