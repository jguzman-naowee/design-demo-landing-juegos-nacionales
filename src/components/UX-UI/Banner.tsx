import Image from "next/image";
import { cn } from "@/lib/utils";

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
      sizes="100vw"
      className={cn("object-cover", objectPosition)}
    />
  </section>
);
