import { Eye, File } from "lucide-react";
import type { DocumentFile } from "@/content/types";
import { formatDate } from "@/lib/format";

/**
 * Fila de un documento: icono, nombre con su fecha y el enlace para abrirlo.
 *
 * El enlace envuelve toda la fila y su nombre accesible incluye el título, no solo
 * "Ver": una lista de veinte enlaces llamados "Ver" es inservible con lector de
 * pantalla, que los enumera fuera de contexto.
 *
 * Abre en pestaña nueva porque es un PDF: sustituir la página por el visor del
 * navegador obliga a volver atrás para seguir consultando la lista.
 */
export const DocumentRow = ({ document }: { document: DocumentFile }) => (
  <a
    href={document.url}
    target="_blank"
    rel="noreferrer"
    aria-label={`Ver ${document.title} (se abre en una pestaña nueva)`}
    className="group flex items-center gap-4 rounded-control p-2 transition-colors hover:bg-surface-muted"
  >
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-warning-50">
      <File aria-hidden className="size-5 text-accent-orange" strokeWidth={1.5} />
    </span>

    <span className="flex-1 text-base leading-6 text-neutral-900">
      {document.title} – {formatDate(document.publishedAt, document.locale)}
    </span>

    <span className="flex shrink-0 items-center gap-1.5 text-sm leading-[18px] text-neutral-900">
      <Eye aria-hidden className="size-5 text-green-500" strokeWidth={1.5} />
      Ver
    </span>
  </a>
);
