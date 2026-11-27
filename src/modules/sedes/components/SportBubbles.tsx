"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SportPictogram } from "@/components/UX-UI/SportIcon/SportPictogram";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

export interface SportBubble {
  id: string;
  name: string;
}

/**
 * Pictogramas de los deportes de una sede o escenario, en círculos. Los que no
 * caben se resumen en «+N». Cualquiera de los dos abre el `<dialog>` modal con todos
 * (el navegador atrapa el foco y cierra con Escape).
 */
export const SportBubbles = ({
  sports,
  name,
  max = 4,
  size = "md",
  onDark = false,
}: {
  sports: SportBubble[];
  /** Sede o escenario al que pertenecen: rotula el botón y la ventana. */
  name: string;
  max?: number;
  size?: "md" | "lg";
  /** Sobre fondo oscuro (hero): círculos blancos y botón con borde blanco. */
  onDark?: boolean;
}) => {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(max);
  const shown = sports.slice(0, fit);
  const extra = sports.length - shown.length;
  const box = "size-11";
  const icon = size === "lg" ? 32 : 28;

  // Sin salto de línea: se pintan las burbujas que caben y el resto va al «+N».
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const item = 44 + 8;
    const button = 62;
    const measure = () => {
      let k = Math.min(max, sports.length);
      while (
        k > 0 &&
        k * item + (k < sports.length ? button : 0) > el.clientWidth + 6
      )
        k -= 1;
      setFit(k);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [max, size, sports.length]);

  return (
    <div ref={row} className="flex flex-nowrap items-center gap-2">
      {shown.map((sport) => (
        <button
          key={sport.id}
          type="button"
          title={sport.name}
          onClick={() => dialog.current?.showModal()}
          aria-label={t("sedes.sportsMore", { count: sports.length, name })}
          className={cn(
            "relative flex flex-none cursor-pointer items-center justify-center rounded-full ",
            onDark ? "bg-white" : "bg-brand-primary-50",
            box,
          )}
        >
          <SportPictogram
            sportId={sport.id}
            name={sport.name}
            size={icon}
            className="object-contain"
          />
        </button>
      ))}

      {sports.length > 0 && (
        <>
          {extra > 0 && (
            <button
              type="button"
              onClick={() => dialog.current?.showModal()}
              aria-label={t("sedes.sportsMore", { count: sports.length, name })}
              className={cn(
                "inline-flex h-11 min-w-11 flex-none cursor-pointer items-center justify-center rounded-full border px-2.5 text-sm font-extrabold transition-colors",
                onDark
                  ? "border-2 border-white text-white hover:bg-white/15"
                  : "border-green-500 bg-surface text-brand-primary-dark hover:bg-brand-primary-50",
              )}
            >
              +{extra}
            </button>
          )}

          <dialog
            ref={dialog}
            aria-labelledby={`sports-${name}`}
            onClick={(event) =>
              event.target === dialog.current && dialog.current.close()
            }
            className="m-auto w-full max-w-160 rounded-3xl bg-surface p-0 text-neutral-900 backdrop:bg-black/60"
          >
            <div className="max-h-[80vh] overflow-auto p-7">
              <div className="mb-5 flex items-start justify-between gap-4">
                <h2
                  id={`sports-${name}`}
                  className="text-2xl leading-8 text-neutral-900"
                >
                  <span className="font-black">
                    {t("sedes.sportsTitle", { count: sports.length })}
                  </span>{" "}
                  <span className="font-light">
                    {t("sedes.sportsIn", { name })}
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={() => dialog.current?.close()}
                  aria-label={t("sedes.close")}
                  className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border border-border-soft bg-surface"
                >
                  <X aria-hidden className="size-5" />
                </button>
              </div>
              <ul className="list-none divide-y divide-border-soft">
                {sports.map((sport) => (
                  <li key={sport.id} className="flex items-center gap-3.5 py-2.5">
                    <span className="flex size-11 flex-none items-center justify-center rounded-full bg-brand-primary-50">
                      <SportPictogram sportId={sport.id} name={sport.name} size={32} className="object-contain" />
                    </span>
                    <span className="text-base font-extrabold">{sport.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </dialog>
        </>
      )}
    </div>
  );
};
