import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Preset de los banners de páginas interiores (soporte, boletines, formularios…).
 *
 * El diseño mide **447px desde el borde inferior del header hasta el final de la
 * foto**, así que el alto de la caja es 447 más el solape que se esconde bajo el
 * header en cada breakpoint (8, 24, 40 y 56px). Si se declarara 447 a secas, la
 * parte tapada se comería ese trozo y la foto se vería más baja.
 *
 * Vive aquí y no en cada vista para que las dos medidas no se desincronicen: el
 * margen negativo y el alto tienen que cambiar juntos.
 */
export const INTERIOR_BANNER =
  "-mt-2 h-[455px] sm:-mt-6 sm:h-[471px] lg:-mt-10 lg:h-[487px] xl:-mt-14 xl:h-[503px]";

interface BannerProps {
  src: string;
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
  alt,
  label,
  className,
  rounded = false,
  priority = false,
  objectPosition = "object-center",
  quality = 75,
}: BannerProps) => (
  <section
    aria-label={label}
    className={cn(
      "relative w-full overflow-hidden",
      rounded && "rounded-container",
      className,
    )}
  >
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      quality={quality}
      sizes="100vw"
      className={cn("object-cover", objectPosition)}
    />
  </section>
);
