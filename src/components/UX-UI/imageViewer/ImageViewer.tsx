"use client";

import Image from "next/image";
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { Lightbox } from "../Lightbox";

export interface ViewerImage {
  url: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

interface ViewerContextValue {
  open: (index: number) => void;
  /** Cuántas imágenes conoce el visor. Cero = no hay nada que ampliar. */
  count: number;
}

const ViewerContext = createContext<ViewerContextValue | null>(null);

/**
 * Devuelve el visor si hay uno arriba en el árbol.
 *
 * Nulo fuera de un `ImageViewer` y eso es a propósito: una imagen que se usa en
 * un sitio sin visor se pinta igual, solo que no se puede ampliar. Así el mismo
 * componente sirve dentro y fuera de un artículo.
 */
export const useImageViewer = () => useContext(ViewerContext);

/**
 * Visor de las imágenes de un artículo.
 *
 * Es el mismo `Lightbox` de la galería, con la misma navegación por flechas y
 * teclado. La diferencia es de dónde salen las imágenes: en la galería son las
 * fotos de una consulta paginada, y aquí son la foto de portada más las que el
 * editor insertó en el cuerpo, en el orden en que aparecen en la nota.
 *
 * Este componente es el único cliente de la vista; el artículo entero se sigue
 * renderizando en el servidor y entra aquí como `children`.
 */
export const ImageViewer = ({
  images,
  label,
  children,
}: {
  images: ViewerImage[];
  label: string;
  children: ReactNode;
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const current = openIndex === null ? undefined : images[openIndex];

  // Sin imágenes no hay visor: se evita montar el diálogo y el contexto queda
  // en `count: 0`, con lo que ninguna imagen se vuelve pulsable.
  const value: ViewerContextValue = {
    open: (index) => setOpenIndex(index),
    count: images.length,
  };

  const move = (step: number) => {
    if (openIndex === null || images.length === 0) return;
    setOpenIndex((openIndex + step + images.length) % images.length);
  };

  return (
    <ViewerContext.Provider value={value}>
      {children}

      <Lightbox
        label={label}
        index={openIndex}
        count={images.length}
        onClose={() => setOpenIndex(null)}
        onPrev={() => move(-1)}
        onNext={() => move(1)}
      >
        {current && (
          // `key` por índice: al cambiar de imagen la figura se remonta y su
          // animación de entrada vuelve a correr. Mismo criterio que la galería.
          <figure
            key={openIndex}
            className="lightbox-slide flex h-full max-h-full flex-col items-center justify-center gap-4"
          >
            {/* Caja de alto fijo y mínimo de la imagen: mismo criterio que la
                galería, para que el pie y las flechas no se muevan al pasar de
                imagen y las de baja resolución no se vean diminutas. */}
            <div className="flex h-[58vh] w-full items-center justify-center md:h-[66vh]">
              <Image
                src={current.url}
                alt={current.alt}
                width={current.width ?? 1600}
                height={current.height ?? 1200}
                sizes="(min-width: 768px) 80vw, 100vw"
                className="max-h-full min-h-[28vh] w-auto max-w-full rounded-container object-contain sm:min-h-[34vh]"
              />
            </div>

            <figcaption className="flex flex-col items-center gap-1 text-center text-white">
              {(current.caption || current.alt) && (
                <p className="text-base leading-6 font-semibold">
                  {current.caption || current.alt}
                </p>
              )}
              {images.length > 1 && (
                <p className="text-sm leading-5 text-white/70">
                  {`${(openIndex ?? 0) + 1} de ${images.length}`}
                </p>
              )}
            </figcaption>
          </figure>
        )}
      </Lightbox>
    </ViewerContext.Provider>
  );
};
