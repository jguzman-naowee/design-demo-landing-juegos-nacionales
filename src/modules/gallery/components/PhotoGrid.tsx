"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { Button } from "@/components/UX-UI/Button";
import { Lightbox } from "@/components/UX-UI/Lightbox";
import type { Photo } from "@/content/types";
import { formatDate } from "@/lib/format";
import { loadPhotosPage } from "../actions";
import { PhotoCard } from "./PhotoCard";
import { useT } from "@/i18n/LocaleProvider";

/** Cuántas fotos se cargan sin diferir: aproximadamente el primer pantallazo. */
const EAGER_COUNT = 4;

interface PhotoGridProps {
  /** Primera página, ya resuelta en el servidor. */
  initialPhotos: Photo[];
  /** Quedan páginas por traer. */
  initialHasMore: boolean;
  /** Álbum activo, para que las páginas siguientes pidan lo mismo. */
  albumSlug?: string;
}

/**
 * Rejilla en mampostería con visor y carga por páginas.
 *
 * Está hecha con `columns` de CSS y no con `grid`. Con `grid` habría que fijar
 * filas y las fotos verticales obligarían a recortar; con columnas, el navegador
 * reparte y cada tarjeta mide lo que mida su imagen. El coste es que el orden se
 * lee **por columnas**, no por filas — aceptable en una galería, donde no hay una
 * secuencia que seguir, y descartable en cualquier listado donde sí la haya.
 *
 * La primera página llega renderizada del servidor; las siguientes las trae una
 * Server Action, tanto al pulsar "Ver más fotos" como al llegar al final dentro
 * del visor. Así la galería no se cierra ni salta cuando se sigue navegando con
 * las flechas.
 */
export const PhotoGrid = ({
  initialPhotos,
  initialHasMore,
  albumSlug,
}: PhotoGridProps) => {
  const t = useT();
  const [photos, setPhotos] = useState(initialPhotos);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const current = openIndex === null ? undefined : photos[openIndex];

  /** Trae la página siguiente y devuelve cuántas fotos había antes. */
  const loadMore = async () => {
    const next = page + 1;
    const result = await loadPhotosPage(next, albumSlug);
    setPhotos((previous) => [...previous, ...result.photos]);
    setPage(next);
    setHasMore(result.hasMore);
    return result.photos.length > 0;
  };

  const goNext = () => {
    if (openIndex === null) return;

    const isLast = openIndex === photos.length - 1;
    if (!isLast) {
      setOpenIndex(openIndex + 1);
      return;
    }

    // En la última foto: si quedan páginas se trae la siguiente y se avanza a su
    // primera foto; si no, se vuelve al principio.
    if (!hasMore) {
      setOpenIndex(0);
      return;
    }

    startTransition(async () => {
      const added = await loadMore();
      if (added) setOpenIndex(openIndex + 1);
    });
  };

  const goPrev = () => {
    if (openIndex === null) return;
    setOpenIndex((openIndex - 1 + photos.length) % photos.length);
  };

  return (
    <>
      <div className="columns-2 gap-6 sm:columns-3 lg:columns-4 [&>*]:mb-6">
        {photos.map((photo, index) => (
          <PhotoCard
            key={photo.id}
            photo={photo}
            priority={index < EAGER_COUNT}
            onOpen={() => setOpenIndex(index)}
          />
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center pt-10">
          <Button
            variant="success"
            size="lg"
            className="h-12 px-6 text-sm"
            disabled={isPending}
            // El envoltorio descarta el valor de retorno: `startTransition` no
            // acepta una función que devuelva algo.
            onClick={() =>
              startTransition(async () => {
                await loadMore();
              })
            }
          >
            {isPending ? "Cargando…" : "Ver más fotos"}
          </Button>
        </div>
      )}

      <Lightbox
        label={t("gallery.viewer")}
        index={openIndex}
        count={photos.length}
        onClose={() => setOpenIndex(null)}
        onPrev={goPrev}
        onNext={goNext}
      >
        {current && (
          // `key` por foto: al cambiar, la figura se remonta y su animación de
          // entrada vuelve a correr, así el cambio se ve.
          <figure
            key={current.id}
            className="lightbox-slide flex h-full max-h-full flex-col items-center justify-center gap-4"
          >
            {/*
              La caja de la foto mide siempre lo mismo, aunque la foto no la
              llene. Sin ella, cada diapositiva cambiaba el alto de la fila y con
              él la posición del pie y de las flechas: pasar fotos movía los
              controles bajo el cursor.
            */}
            <div className="flex h-[58vh] w-full items-center justify-center md:h-[66vh]">
              {/*
                Sin fondo bajo la imagen: con `object-contain` el hueco entre la
                foto y la caja se veía como esquinas blancas. El radio va en la
                propia imagen, que es la que tiene la forma real.
              */}
              <Image
                src={current.media.url}
                alt={current.media.alt}
                width={current.media.width ?? 1600}
                height={current.media.height ?? 1200}
                sizes="(min-width: 768px) 80vw, 100vw"
                // Medidas reales para que no haya salto de layout; los límites en
                // CSS para que quepa en cualquier pantalla.
                //
                // `min-h` es lo que rescata a las fotos de baja resolución: sin
                // él se pintaban a su tamaño real y una de 320px se veía como un
                // sello en medio de la pantalla. El mínimo es deliberadamente
                // corto: subirlo más las ampliaba tanto que el pixelado pesaba
                // más que el tamaño ganado. `max-w` evita que una panorámica se
                // salga por los lados al forzarle el alto.
                className="max-h-full min-h-[28vh] w-auto max-w-full rounded-container object-contain sm:min-h-[34vh]"
              />
            </div>

            <figcaption className="flex flex-col items-center gap-1 text-center text-white">
              <p className="text-base leading-6 font-semibold">
                {current.title}
              </p>
              <p className="text-sm leading-5 text-white/70">
                {formatDate(current.publishedAt, current.locale)} ·{" "}
                {/* La posición también en texto: los puntos son decorativos. */}
                {`${(openIndex ?? 0) + 1} de ${photos.length}`}
                {hasMore ? "+" : ""}
              </p>
            </figcaption>
          </figure>
        )}
      </Lightbox>
    </>
  );
};
