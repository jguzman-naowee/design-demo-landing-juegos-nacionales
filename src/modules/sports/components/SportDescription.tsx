"use client";

import { X } from "lucide-react";
import { type ReactNode, useId, useRef } from "react";
import { useT } from "@/i18n/LocaleProvider";

interface SportDescriptionProps {
  /** Nombre del deporte: título del modal y nombre accesible del botón. */
  sport: string;
  /** Resumen de la ficha, ya renderizado. Se corta a 3 líneas. */
  summary: ReactNode;
  /** Texto completo del modal, ya renderizado. */
  full: ReactNode;
}

/**
 * Descripción del deporte con largo fijo (3 líneas) y «Ver más» que abre el
 * texto completo en un `<dialog>` nativo: atrapa el foco, cierra con Esc y
 * devuelve el foco al botón.
 */
export const SportDescription = ({ sport, summary, full }: SportDescriptionProps) => {
  const t = useT();
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <div className="max-w-xl text-ink-soft">
      <div className="[&_p]:line-clamp-3">{summary}</div>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        aria-label={t("sportPage.seeMoreAbout", { sport })}
        className="mt-1 inline-flex min-h-11 items-center text-sm font-extrabold text-brand-primary hover:underline"
      >
        {t("sportPage.seeMore")}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(event) => event.target === dialog.current && dialog.current?.close()}
        className="m-auto max-h-[85dvh] w-[min(40rem,92vw)] overflow-hidden rounded-container bg-surface p-0 text-ink shadow-2xl backdrop:bg-ink/50 open:flex open:flex-col"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border-soft px-5 py-4 md:px-6">
          <h2 id={titleId} className="font-display text-title-lg font-bold text-neutral-900">
            {sport}
          </h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={t("action.close")}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-muted text-ink"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 py-5 md:px-6">{full}</div>
      </dialog>
    </div>
  );
};
