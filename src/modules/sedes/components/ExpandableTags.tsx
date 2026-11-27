"use client";

import { X } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useT } from "@/i18n/LocaleProvider";
import { lockBodyScroll } from "@/lib/scrollLock";

/** Separación entre etiquetas, en px: la misma que `gap-2`. */
const GAP = 8;

const CHIP =
  "flex h-8 flex-none items-center rounded-full bg-surface-muted px-2.5 text-xs font-semibold text-neutral-900";

/**
 * Etiquetas en una sola línea. Las que no caben se esconden y en su lugar sale
 * una etiqueta «+N»; al pulsarla se abre una ventana (pop-up) con TODOS los
 * elementos, agrupados. La tarjeta no cambia de tamaño.
 *
 * La ventana es un `<dialog>` modal nativo: el navegador atrapa el foco, cierra
 * con Escape y deja el fondo inerte. Se cierra también con la X o pulsando fuera.
 * Etiquetas y contenido de la ventana llegan ya pintados por el servidor.
 */
export const ExpandableTags = ({
  items,
  title,
  description,
  children,
}: {
  items: ReactNode[];
  /** Título de la ventana. */
  title: string;
  description: string;
  /** Contenido de la ventana. */
  children: ReactNode;
}) => {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLUListElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  /** La ventana se está cerrando: corre su animación de salida antes de quitarla. */
  const [closing, setClosing] = useState(false);
  /** Cuántas caben. `null` hasta medir: se pintan todas, recortadas. */
  const [fit, setFit] = useState<number | null>(null);
  const total = items.length;

  useLayoutEffect(() => {
    const container = box.current;
    const ghost = measure.current;
    if (!container || !ghost) return;

    const cells = [...ghost.children] as HTMLElement[];
    // La última es una «+99» de muestra, para reservar su ancho.
    const widths = cells.slice(0, -1).map((cell) => cell.offsetWidth);
    const plus = cells[cells.length - 1].offsetWidth;

    const count = () => {
      const room = container.clientWidth;
      const all =
        widths.reduce((sum, width) => sum + width, 0) + GAP * (total - 1);
      if (all <= room) return setFit(total);

      let used = 0;
      let k = 0;
      for (const width of widths) {
        const next = used + (k ? GAP : 0) + width;
        if (next + GAP + plus > room) break;
        used = next;
        k += 1;
      }
      setFit(k);
    };

    count();
    const observer = new ResizeObserver(count);
    observer.observe(container);
    return () => observer.disconnect();
  }, [total]);

  const hidden = fit === null ? 0 : total - fit;
  const visible = fit === null ? items : items.slice(0, fit);

  const requestClose = () => setClosing(true);
  // Cerrar el `dialog` antes de quitarlo y devolver el foco al «+N»: si no, cae en `<body>`.
  const finishClose = () => {
    dialog.current?.close();
    trigger.current?.focus({ preventScroll: true });
    setOpen(false);
    setClosing(false);
  };

  useEffect(() => {
    // Red de seguridad: si la animación no avisa de que acabó, se quita igual.
    if (!closing) return;
    const timer = setTimeout(finishClose, 400);
    return () => clearTimeout(timer);
  }, [closing]);

  useEffect(() => {
    // Fondo quieto mientras la ventana está abierta (ver `lib/scrollLock`).
    if (!open) return;
    return lockBodyScroll();
  }, [open]);

  return (
    <div ref={box} className="relative mt-2">
      <ul className="flex list-none flex-nowrap items-center gap-2 overflow-hidden [&>li]:flex-none">
        {visible}
        {hidden > 0 && (
          <li>
            <button
              ref={trigger}
              type="button"
              aria-expanded={open}
              aria-haspopup="dialog"
              aria-label={t("stages.sportsMore", { n: hidden })}
              onClick={() => setOpen((value) => !value)}
              className={`${CHIP} relative min-w-11 cursor-pointer justify-center transition-colors after:absolute after:-inset-y-2 after:inset-x-0 after:content-[''] hover:bg-neutral-200 ${open ? "bg-neutral-200" : ""}`}
            >
              +{hidden}
            </button>
          </li>
        )}
      </ul>

      {open && (
        <dialog
          ref={(node) => {
            dialog.current = node;
            if (node && !node.open) node.showModal();
          }}
          aria-labelledby="sports-dialog-title"
          data-closing={closing || undefined}
          // Escape: se frena el cierre inmediato del navegador para animarlo.
          onCancel={(event) => {
            event.preventDefault();
            requestClose();
          }}
          onAnimationEnd={(event) => {
            if (event.target !== event.currentTarget || !closing) return;
            finishClose();
          }}
          onClick={(event) => {
            // Pulsar el fondo oscuro: el clic cae en el propio `dialog`.
            if (event.target === event.currentTarget) requestClose();
          }}
          className="dialog-animated m-auto max-h-[88vh] w-[min(92vw,32rem)] overflow-y-auto rounded-container border-0 bg-surface p-5 text-neutral-900 shadow-[0_24px_64px_rgba(40,40,52,0.35)] backdrop:bg-neutral-900/55 backdrop:backdrop-blur-sm sm:p-7"
        >
          <div className="flex items-start justify-between gap-6">
            <div>
              <h2
                id="sports-dialog-title"
                className="font-display text-title-lg font-bold"
              >
                {title}
              </h2>
              <p className="mt-1 text-sm text-neutral-600">{description}</p>
            </div>
            <button
              type="button"
              onClick={requestClose}
              aria-label={t("action.close")}
              className="flex size-11 flex-none items-center justify-center rounded-full text-neutral-900 transition-colors hover:bg-surface-muted"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-5">{children}</div>
        </dialog>
      )}

      {/* Copia invisible, solo para medir. */}
      <ul
        ref={measure}
        aria-hidden
        className="pointer-events-none invisible absolute top-0 left-0 flex h-0 w-max list-none gap-2 overflow-hidden [&>li]:flex-none"
      >
        {items}
        <li className={CHIP}>+99</li>
      </ul>
    </div>
  );
};
