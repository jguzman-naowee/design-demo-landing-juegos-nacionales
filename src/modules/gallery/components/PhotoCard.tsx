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

/** Todas las fotos comparten tamaño: se recortan a esta proporción en vez de seguir la del archivo. */
const RATIO = "3 / 2";

/**
 * Ficha de una foto: la imagen con proporción fija, el título y la fecha.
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
          style={{ aspectRatio: RATIO }}
          className={`group ${frame} cursor-pointer hover:border-accent-green`}
        >
          {image}
        </button>
      ) : (
        <div style={{ aspectRatio: RATIO }} className={frame}>
          {image}
        </div>
      )}

      <figcaption className="flex flex-col gap-1">
        {/* Dos líneas fijas: un pie de 3 líneas descuadra la fila de la grilla. */}
        <p className="line-clamp-2 min-h-12 text-base leading-6 font-semibold text-neutral-900">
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
