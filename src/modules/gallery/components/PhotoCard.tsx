"use client";

import Image from "next/image";
import type { Photo } from "@/content/types";
import { formatDate } from "@/lib/format";
import { useT } from "@/i18n/LocaleProvider";

interface PhotoCardProps {
  photo: Photo;
  /** Abre el visor. Sin él, la ficha no es pulsable. */
  onOpen?: () => void;
  /** Marca las primeras fotos visibles para que no entren en carga diferida. */
  priority?: boolean;
}

/** Proporción por defecto cuando el medio no declara medidas. */
const FALLBACK_RATIO = "3 / 4";

/**
 * Ficha de una foto: la imagen con su proporción real, el título y la fecha.
 *
 * El alto lo decide la proporción del archivo, no una medida fija. Es lo que hace
 * que la rejilla mezcle verticales y horizontales sin recortar el motivo de cada
 * foto — que en una galería es justamente el contenido.
 *
 * Lo pulsable es solo la imagen, no la ficha entera: un `<button>` únicamente
 * admite contenido de frase, así que envolver la `<figure>` con su pie sería
 * marcado inválido. El pie queda fuera, donde además se puede seleccionar.
 *
 * `sizes` declara el ancho real de la columna en cada breakpoint. Sin eso,
 * `next/image` sirve la variante de ancho completo y la galería descarga varias
 * veces lo necesario.
 */
export const PhotoCard = ({ photo, onOpen, priority }: PhotoCardProps) => {
  const t = useT();
  const { media } = photo;
  const ratio =
    media.width && media.height
      ? `${media.width} / ${media.height}`
      : FALLBACK_RATIO;

  const image = (
    <Image
      src={media.url}
      alt={media.alt}
      fill
      priority={priority}
      sizes="(min-width: 1024px) 216px, (min-width: 640px) 33vw, 50vw"
      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );

  const frame =
    "relative w-full overflow-hidden rounded-control border border-dark-blue-100 bg-surface-muted";

  return (
    <figure className="flex break-inside-avoid flex-col gap-2">
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          aria-label={t("gallery.enlarge", { title: photo.title })}
          style={{ aspectRatio: ratio }}
          className={`group ${frame} cursor-pointer hover:border-accent-green`}
        >
          {image}
        </button>
      ) : (
        <div style={{ aspectRatio: ratio }} className={frame}>
          {image}
        </div>
      )}

      <figcaption className="flex flex-col gap-1">
        <p className="text-xs leading-4 font-semibold text-neutral-900">
          {photo.title}
        </p>
        <time
          dateTime={photo.publishedAt}
          className="text-xs leading-4 text-neutral-900"
        >
          {formatDate(photo.publishedAt, photo.locale)}
        </time>
      </figcaption>
    </figure>
  );
};
