"use client";

import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";
import { useImageViewer } from "./ImageViewer";

interface ZoomableImageProps extends Omit<ImageProps, "onClick"> {
  /** Posición de esta imagen dentro del visor del artículo. */
  index: number;
  /** Clases del marco. La imagen se posiciona dentro con `fill`. */
  frameClassName?: string;
  /** Texto del botón para lectores de pantalla. */
  zoomLabel: string;
}

/**
 * Imagen que abre el visor al pulsarla.
 *
 * Fuera de un `ImageViewer` se pinta igual pero sin botón: el artículo se ve
 * completo aunque el visor no esté montado, y una imagen suelta no anuncia una
 * acción que no existe.
 *
 * El botón envuelve solo la imagen, nunca la `<figure>` con su pie: un `button`
 * solo admite contenido de frase. Es el mismo criterio de `PhotoCard`.
 */
export const ZoomableImage = ({
  index,
  frameClassName,
  zoomLabel,
  className,
  ...imageProps
}: ZoomableImageProps) => {
  const viewer = useImageViewer();

  const image = (
    <Image
      {...imageProps}
      alt={imageProps.alt}
      className={cn(
        "object-cover",
        viewer && "transition-transform duration-300 group-hover:scale-[1.02]",
        className,
      )}
    />
  );

  if (!viewer) return <div className={frameClassName}>{image}</div>;

  return (
    <button
      type="button"
      onClick={() => viewer.open(index)}
      aria-label={zoomLabel}
      className={cn(
        "group cursor-pointer hover:border-accent-green",
        frameClassName,
      )}
    >
      {image}
    </button>
  );
};
