"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef } from "react";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

interface FilterSheetProps {
  /** Controles de filtro que viven dentro de la hoja, apilados. */
  children: ReactNode;
  /** Filtros aplicados dentro de la hoja: sale en el botón y en su nombre accesible. */
  active: number;
  /** Quita todos los filtros. */
  onClear: () => void;
  /** Por defecto, «Limpiar» se habilita con algún filtro activo. */
  canClear?: boolean;
  /** Se aplica al botón: ahí va el `lg:hidden` de quien la use. */
  className?: string;
}

/**
 * Hoja lateral de filtros para pantallas estrechas: botón «Filtros» y un
 * `<dialog>` nativo (atrapa el foco, cierra con Esc). Los filtros se aplican
 * al momento; «Ver resultados» solo la cierra.
 */
export const FilterSheet = ({ children, active, onClear, canClear, className }: FilterSheetProps) => {
  const t = useT();
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  // Si se ensancha la ventana y el botón desaparece, la hoja abierta no puede quedar tapando la página.
  useEffect(() => {
    const close = () => {
      if (trigger.current?.getClientRects().length === 0) dialog.current?.close();
    };
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, []);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        aria-label={active ? t("explorer.filtersActive", { count: active }) : t("explorer.filters")}
        className={cn(
          "relative flex h-11 shrink-0 items-center gap-2 rounded-full border border-border-field bg-surface px-4 text-sm font-bold text-ink",
          className,
        )}
      >
        <SlidersHorizontal aria-hidden className="size-4 text-brand-primary" />
        {t("explorer.filters")}
        {active > 0 && (
          <span className="rounded-full bg-brand-primary px-2 py-0.5 text-xs font-extrabold text-white">{active}</span>
        )}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(event) => event.target === dialog.current && dialog.current?.close()}
        className="m-0 ml-auto h-dvh max-h-none w-[min(22rem,90vw)] max-w-none bg-surface p-0 shadow-2xl sheet-right backdrop:bg-ink/50 open:flex open:flex-col"
      >
        <div className="flex items-center justify-between border-b border-border-soft px-5 py-4">
          <h2 id={titleId} className="text-xl font-extrabold text-ink">{t("explorer.filters")}</h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={t("explorer.filtersClose")}
            className="flex size-11 items-center justify-center rounded-full bg-surface-muted text-ink"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">{children}</div>
        <div className="grid grid-cols-2 gap-3 border-t border-border-soft p-5">
          <button
            type="button"
            disabled={!(canClear ?? active > 0)}
            onClick={onClear}
            className="h-11 rounded-full border border-border-field text-sm font-bold text-ink disabled:text-neutral-400"
          >
            {t("explorer.clear")}
          </button>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="h-11 rounded-full bg-brand-primary text-sm font-bold text-white"
          >
            {t("explorer.filtersApply")}
          </button>
        </div>
      </dialog>
    </>
  );
};
