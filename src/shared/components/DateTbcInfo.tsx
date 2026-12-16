"use client";

import { Info, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

interface DateTbcInfoProps {
  className?: string;
  /** `games`: inauguración y fechas de los Juegos. `inscription`: cierres que dependen de ella. */
  kind: "games" | "inscription";
}

/**
 * Botón de información junto a una fecha estimada. Abre un diálogo corto
 * («Fecha por confirmar»); late tres veces al entrar en pantalla y se detiene.
 */
export const DateTbcInfo = ({ className, kind }: DateTbcInfoProps) => {
  const t = useT();
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const [pulses, setPulses] = useState(false);

  useEffect(() => {
    const node = dot.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setPulses(true);
      observer.disconnect();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={t("dateTbc.label")}
        onClick={() => dialog.current?.showModal()}
        className={cn(
          "inline-flex size-11 flex-none cursor-pointer items-center justify-center rounded-full align-middle text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand-primary",
          className,
        )}
      >
        <span
          ref={dot}
          data-pulsa={pulses || undefined}
          className="fecha-pulso relative flex size-6 items-center justify-center rounded-full"
        >
          <Info aria-hidden className="relative size-6" />
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(event) => event.target === dialog.current && dialog.current?.close()}
        className="dialog-animated m-auto w-[min(92vw,24rem)] rounded-container border-0 bg-surface p-5 text-ink shadow-[0_24px_64px_rgba(40,40,52,0.35)] backdrop:bg-neutral-900/55 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-lg leading-6 font-extrabold">
            {t("dateTbc.title")}
          </h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={t("action.close")}
            className="-mt-2 -mr-2 flex size-11 flex-none items-center justify-center rounded-full hover:bg-surface-muted"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <p className="mt-2 text-base leading-6 text-ink-soft">
          {t(kind === "games" ? "dateTbc.games" : "dateTbc.inscription")}
        </p>
      </dialog>
    </>
  );
};
