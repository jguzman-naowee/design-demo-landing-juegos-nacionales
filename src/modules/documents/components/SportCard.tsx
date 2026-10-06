"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/UX-UI/Button";
import { Card } from "@/components/UX-UI/Card";
import { isUnpublishedAsset } from "@/config/routes";
import type { DocumentFile } from "@/content/types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/LocaleProvider";
import { sportPictogram } from "../sportPictograms";

interface SportCardProps {
  /** Instructivo del deporte: de él salen el nombre, el pictograma y el PDF. */
  document: DocumentFile;
}

/**
 * Tarjeta de un deporte que se voltea.
 *
 * Delante, el pictograma, el nombre y «Ver manual». Detrás, el deporte, el tipo
 * de manual, su fecha y el botón que abre el PDF.
 *
 * Se voltea al hacer clic en cualquier punto de la tarjeta, no al pasar el
 * cursor: así sirve igual con ratón, dedo y teclado. Para que toda la tarjeta
 * sea clicable sin anidar controles, el único elemento interactivo es el botón
 * «Ver manual», que con un `::after` se estira sobre la cara entera. Volver:
 * clic en el reverso (fuera del enlace), Escape, o sacar el foco de la tarjeta.
 *
 * El hover vive en el botón: con el cursor sobre la tarjeta —no solo sobre su
 * texto— se subraya y se oscurece, que es lo que avisa de que hay algo que
 * pulsar.
 *
 * La cara de atrás sale del orden de tabulación y de los lectores de pantalla
 * mientras no se ve: `inert` la apaga. La de delante NO se apaga al voltear: le
 * quitaría el foco en el acto y la tarjeta se cerraría sola.
 *
 * Con `prefers-reduced-motion` no hay giro: la cara cambia de golpe.
 */
export const SportCard = ({ document }: SportCardProps) => {
  const t = useT();
  const [flipped, setFlipped] = useState(false);

  const name = document.sportName ?? document.title;
  const picture = sportPictogram(document.sportSlug);
  const pending = isUnpublishedAsset(document.url);

  // Las dos caras comparten celda de la rejilla en vez de ir en `absolute`: la
  // tarjeta mide lo que mida su contenido y la fila se iguala a la más alta, así
  // que un nombre de tres líneas no queda pegado al borde ni los cortos flotan
  // en una caja de alto fijo.
  const face = "col-start-1 row-start-1 [backface-visibility:hidden]";

  return (
    <div
      className="h-full [perspective:1000px]"
      onKeyDown={(event) => {
        if (event.key === "Escape") setFlipped(false);
      }}
      onBlur={(event) => {
        // El foco que pasa de un botón a otro dentro de la tarjeta no la cierra.
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFlipped(false);
        }
      }}
    >
      <div
        className={cn(
          "grid h-full [transform-style:preserve-3d]",
          "motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out",
          flipped && "[transform:rotateY(180deg)]",
        )}
      >
        {/* Delante */}
        <Card
          className={cn(
            face,
            "group relative flex flex-col items-center justify-center gap-3 px-4 py-4 text-center",
          )}
        >
          {/* Decorativo: el nombre de debajo ya dice el deporte. */}
          {picture && (
            <Image
              src={picture}
              alt=""
              width={160}
              height={160}
              // Zoom in sutil al pasar el cursor por la tarjeta. `motion-safe`: con
              // «reducir movimiento» la imagen se queda quieta.
              className="aspect-square w-full max-w-40 object-contain motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover:scale-105"
            />
          )}
          {/* Nombre y botón juntos: separados por el `gap` de la cara se leían
              como dos cosas distintas. */}
          <div className="flex flex-col items-center">
            <span className="text-sm leading-[18px] font-bold text-neutral-900">
              {name}
            </span>
            {/* Sin fondo: es un enlace de texto, no el botón principal. */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setFlipped(true)}
              aria-label={t("sports.manualOf", { sport: name })}
              // `after:` estira el área de clic a toda la tarjeta; `group-hover:`
              // aplica el hover del botón al pasar por cualquier parte de ella.
              className={cn(
                "h-auto cursor-pointer px-1 py-0.5 text-neutral-600",
                "after:absolute after:inset-0 after:content-['']",
                "hover:bg-transparent hover:text-neutral-900 hover:underline",
                "group-hover:text-neutral-900 group-hover:underline",
              )}
            >
              {t("sports.manual")}
            </Button>
          </div>
        </Card>

        {/* Detrás */}
        <div
          inert={!flipped}
          // Clic en el reverso, fuera del enlace al PDF, la devuelve.
          onClick={(event) => {
            if (!(event.target as Element).closest("a")) setFlipped(false);
          }}
          className={cn(face, "[transform:rotateY(180deg)]")}
        >
          <Card className="flex size-full flex-col items-center justify-center gap-3 p-4 text-center">
            {/* Jerarquía: deporte (título), tipo de documento (subtítulo) y
                fecha (apoyo). El nombre del deporte no se repite. */}
            <div className="flex flex-col items-center gap-1">
              <span className="text-xl leading-6 font-bold text-neutral-900">
                {name}
              </span>
              <span className="text-sm leading-[18px] font-semibold text-neutral-900">
                {t("sports.manualKind")}
              </span>
              <span className="text-xs leading-4 text-neutral-600">
                {formatDate(document.publishedAt, document.locale)}
              </span>
            </div>

            {pending ? (
              <span className="text-sm text-neutral-600">
                {t("comingSoon.label")}
              </span>
            ) : (
              <Button
                variant="success"
                size="sm"
                // El PDF no es una página: sin esto Next intenta precargarlo.
                prefetch={false}
                href={document.url}
                target="_blank"
                rel="noreferrer"
                aria-label={t("documents.open", { title: document.title })}
              >
                {t("sports.viewPdf")}
              </Button>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
