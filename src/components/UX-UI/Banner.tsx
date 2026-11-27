import Image, { getImageProps } from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Ancho a partir del cual se sirve el arte ancho. Coincide con `md`, que es donde
 * el diseño cambia de una composición casi cuadrada a la panorámica.
 */
const WIDE_ART_FROM = "(min-width: 768px)";

/**
 * Preset de los banners de páginas interiores (soporte, boletines, formularios…).
 *
 * De `sm` en adelante el diseño mide **447px desde el borde inferior del header
 * hasta el final de la foto**, así que el alto de la caja es 447 más el solape que
 * se esconde bajo el header en cada breakpoint (24, 40 y 56px). Si se declarara
 * 447 a secas, la parte tapada se comería ese trozo y la foto se vería más baja.
 *
 * En móvil **no fija el alto**: lo pone cada página con la proporción de su propio
 * arte, y de ahí el `sm:aspect-auto` que devuelve el mando a los `h-*` en cuanto
 * hay sitio. Un alto fijo en móvil obliga a `object-cover` a escalar por el lado
 * que no cuadra, y eso recortaba los lados hasta comerse la primera letra del
 * rótulo. Con la proporción del arte no hay nada que recortar a ningún ancho.
 *
 * Usarlo así: `cn(INTERIOR_BANNER, MOBILE_ART_RATIO.soporte)`.
 *
 * Vive aquí y no en cada vista para que las medidas no se desincronicen: el margen
 * negativo y el alto tienen que cambiar juntos.
 */
/** Solape bajo el header redondeado: lo comparten `INTERIOR_BANNER` y `PageHero`. */
export const HEADER_OVERLAP = "-mt-8 lg:-mt-10 xl:-mt-14";

export const INTERIOR_BANNER = `${HEADER_OVERLAP} sm:aspect-auto sm:h-[471px] lg:h-[487px] xl:h-[503px]`;

/**
 * Proporción del arte que se sirve en móvil, por página.
 *
 * Tiene que ser la del archivo: es lo que hace que el recorte sea cero. Al cambiar
 * una pieza hay que actualizar su entrada, igual que en la portada.
 */
export const MOBILE_ART_RATIO = {
  /** `banner-soporte-tecnico-responsive.png` */
  support: "aspect-[1290/905]",
  /** `banner-reglamento-responsive.png` */
  regulations: "aspect-[1033/993]",
  /** Sin arte propio para móvil: se recorta el panorámico y se asume. */
  wideFallback: "aspect-[16/10]",
} as const;

interface BannerProps {
  src: string;
  /**
   * Arte alternativo para pantallas estrechas, con sus medidas reales.
   *
   * No es la misma imagen reescalada: el arte panorámico recortado a un móvil
   * pierde la mascota o el rótulo, así que diseño entrega una composición aparte,
   * casi cuadrada. Con esto la elección la hace el navegador y solo descarga la
   * que va a pintar.
   *
   * Las medidas son obligatorias porque son distintas en cada pieza: con un valor
   * fijo, Next genera la variante con una proporción que no es la del archivo.
   */
  mobileArt?: { src: string; width: number; height: number };
  /**
   * Texto alternativo. Cadena vacía SOLO si la imagen es decorativa: si el arte
   * lleva texto quemado, hay que describirlo o sacar el copy a HTML real.
   */
  alt: string;
  /** Nombre del landmark. Distinto en cada banner de la página. */
  label: string;
  /**
   * Alto de la sección y, si hace falta, el solape con lo anterior. Va en el
   * call site porque cada banner del diseño tiene su propia medida.
   */
  className?: string;
  /** Esquinas de 20px. Solo los banners que montan bajo el header las llevan. */
  rounded?: boolean;
  /** `true` únicamente en el banner que entra en el primer pantallazo (LCP). */
  priority?: boolean;
  /** Punto de anclaje del recorte, p. ej. `object-top`. */
  objectPosition?: string;
  /**
   * Calidad del reencodeado. Solo los valores declarados en
   * `images.qualities` de `next.config.ts`; cualquier otro devuelve 400.
   *
   * El 75 por defecto vale para foto; se sube a 90 en el arte con texto o
   * líneas finas, donde el WebP a ancho completo se nota suave.
   */
  quality?: 75 | 90;
  /** Capa decorativa encima de la foto (p. ej. el movimiento de la portada). */
  children?: ReactNode;
}

/**
 * Banner a sangre: la imagen es el fondo de la sección y la rellena con
 * `object-cover`.
 *
 * El alto lo fija la sección y no la proporción de la imagen. Con la proporción
 * nativa, un banner de 1440×800 mide ~210px en un móvil de 375px y el arte se
 * vuelve ilegible; así el recorte lo asume la imagen y la altura la decide el
 * diseño en cada breakpoint.
 */
export const Banner = ({
  src,
  mobileArt,
  alt,
  label,
  className,
  rounded = false,
  priority = false,
  objectPosition = "object-center",
  quality = 75,
  children,
}: BannerProps) => (
  <section
    aria-label={label}
    className={cn(
      "relative w-full overflow-hidden",
      rounded && "rounded-container",
      className,
    )}
  >
    {mobileArt ? (
      <ArtDirectedImage
        src={src}
        mobileArt={mobileArt}
        alt={alt}
        priority={priority}
        quality={quality}
        objectPosition={objectPosition}
      />
    ) : (
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        quality={quality}
        sizes="100vw"
        className={cn("object-cover", objectPosition)}
      />
    )}
    {children}
  </section>
);

interface ArtDirectedImageProps {
  src: string;
  mobileArt: { src: string; width: number; height: number };
  alt: string;
  priority: boolean;
  quality: 75 | 90;
  objectPosition: string;
}

/**
 * Dos artes distintos, uno por tramo de ancho.
 *
 * Es un `<picture>` con `getImageProps`, no dos `<Image>` con `hidden`: con dos
 * elementos en el DOM el navegador puede descargar los dos aunque uno esté
 * oculto, y aquí eso son megas de más en el móvil, que es justo donde menos
 * sobran. Con `<source media>` la elección la hace el navegador antes de pedir
 * nada, y sigue pasando por el optimizador de Next —de ahí `getImageProps`, que
 * devuelve el `srcSet` ya generado en vez de la URL cruda.
 *
 * `width` y `height` son nominales: la imagen se posiciona con `absolute` y se
 * estira con `object-cover`, como haría `fill`. Lo que importa de esos números es
 * la proporción con la que Next genera cada variante.
 */
const ArtDirectedImage = ({
  src,
  mobileArt,
  alt,
  priority,
  quality,
  objectPosition,
}: ArtDirectedImageProps) => {
  const common = { alt, sizes: "100vw", quality, priority };

  // Las medidas del arte ancho son nominales: los tres banners panorámicos
  // comparten proporción (3.167), y con `object-cover` lo único que cuenta de
  // estos números es esa relación.
  const {
    props: { srcSet: wide },
  } = getImageProps({ ...common, src, width: 3648, height: 1152 });

  const {
    props: { srcSet: narrow, ...rest },
  } = getImageProps({ ...common, ...mobileArt });

  return (
    <picture>
      <source media={WIDE_ART_FROM} srcSet={wide} />
      {/*
        `alt` va explícito aunque `rest` ya lo traiga: si no, la regla de
        accesibilidad del lint no puede verlo y no hay quien garantice que
        ninguna imagen se quede sin texto alternativo.

        La prioridad de carga también se declara a mano. `getImageProps` no la
        traduce —`priority` quedó deprecado en Next 16 y su relevo, `preload`,
        inserta un `<link>` que solo pone el componente `<Image>`—, así que el
        banner de portada de una página interior, que es su LCP, se quedaba sin
        marcar y el navegador lo trataba como una imagen cualquiera.
      */}
      <img
        {...rest}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        srcSet={narrow}
        className={cn(
          "absolute inset-0 h-full w-full object-cover",
          objectPosition,
        )}
      />
    </picture>
  );
};
