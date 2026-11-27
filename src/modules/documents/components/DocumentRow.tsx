"use client";

import { Clock, Eye } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { isUnpublishedAsset } from "@/config/routes";
import type { DocumentFile } from "@/content/types";
import { formatDate } from "@/lib/format";
import { publicPath } from "@/lib/publicPath";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/LocaleProvider";

/**
 * Fila de un documento: icono, nombre con su fecha y el enlace para abrirlo.
 *
 * El icono llega como componente desde el call site, igual que en `BoxSelector`
 * y por el mismo motivo: así el catálogo de iconos no entra aquí. En la lista de
 * instructivos es el del deporte de cada fila (HU-CO-07); en boletines y
 * formularios, el archivo genérico.
 *
 * El enlace envuelve toda la fila y su nombre accesible incluye el título, no solo
 * "Ver": una lista de veinte enlaces llamados "Ver" es inservible con lector de
 * pantalla, que los enumera fuera de contexto.
 *
 * Abre en pestaña nueva porque es un PDF: sustituir la página por el visor del
 * navegador obliga a volver atrás para seguir consultando la lista.
 *
 * Mientras el archivo no esté subido la fila no es pulsable: enlazar a un PDF que
 * no está abría una pestaña nueva con un error, que es la peor forma de contarlo
 * —la lista se queda atrás y el error aparece sin contexto—.
 *
 * RAMA DE COPIA CONGELADA. En `main` es un Server Component que traduce con
 * `getT`. Aquí cuelga de `DocumentsBrowser`, que filtra en el navegador, así que
 * pasa a cliente y traduce con `useT`. Lo que pinta es idéntico.
 */
export const DocumentRow = ({
  document,
  icon: Icon,
}: {
  document: DocumentFile;
  /** Componente de icono (lucide-react o cualquier SVG que acepte className). */
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}) => {
  const t = useT();
  const pending = isUnpublishedAsset(document.url);

  const frame = "group flex min-h-11 items-center gap-4 rounded-control p-2";

  const body = (
    <>
      {/* Decorativo: el estado lo dice el texto de la derecha, no el icono, y
          el deporte lo dice el título de la fila. Un documento pendiente lleva
          el reloj y no su deporte: ahí lo que importa es que todavía no está. */}
      <span
        aria-hidden
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full",
          pending ? "bg-surface-muted" : "bg-warning-50",
        )}
      >
        {pending ? (
          <Clock className="size-5 text-neutral-600" strokeWidth={1.5} />
        ) : (
          <Icon className="size-5 text-accent-orange" strokeWidth={1.5} />
        )}
      </span>

      <span className="flex flex-1 flex-col gap-1">
        <span
          className={cn(
            "text-base leading-6",
            pending ? "text-neutral-600" : "text-neutral-900",
          )}
        >
          {document.title}
        </span>
        <time
          dateTime={document.publishedAt}
          className="text-sm leading-[18px] text-neutral-600"
        >
          {formatDate(document.publishedAt, document.locale)}
        </time>
      </span>

      {pending ? (
        <span className="shrink-0 text-sm leading-[18px] text-neutral-600">
          {t("comingSoon.label")}
        </span>
      ) : (
        <span className="flex shrink-0 items-center gap-1.5 text-sm leading-[18px] text-neutral-900">
          <Eye aria-hidden className="size-5 text-green-500" strokeWidth={1.5} />
          {t("documents.view")}
        </span>
      )}
    </>
  );

  if (pending) return <div className={frame}>{body}</div>;

  return (
    <a
      href={publicPath(document.url)}
      target="_blank"
      rel="noreferrer"
      aria-label={t("documents.open", { title: document.title })}
      className={cn(frame, "transition-colors hover:bg-surface-muted")}
    >
      {body}
    </a>
  );
};
