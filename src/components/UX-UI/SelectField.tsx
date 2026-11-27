"use client";

import { Check, ChevronDown, X } from "lucide-react";
import { createPortal } from "react-dom";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useT } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  /** Dibujo a la izquierda del texto (p. ej. el pictograma del deporte). */
  icon?: ReactNode;
}

interface SelectFieldProps {
  /** Etiqueta accesible; en el diseño no hay `<label>` visible. */
  label: string;
  /** Texto de la opción vacía, que equivale a "sin filtrar". */
  placeholder: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  /** Mismo criterio que `SearchBox`: `sm` compacto, `md` de 44px y en píldora. */
  size?: "sm" | "md" | "compact";
  /**
   * Etiqueta accesible del botón «×». Con ella, un valor elegido se puede
   * deshacer de un clic sin abrir la lista; sin ella no hay botón.
   */
  clearLabel?: string;
  className?: string;
}

const SIZES = {
  sm: {
    box: "h-8 rounded-lg py-1 pr-7 pl-1.5 text-xs leading-4",
    chevron: "right-1.5 size-4",
  },
  md: {
    box: "h-11 rounded-full py-2 pr-11 pl-4 text-sm leading-5",
    chevron: "right-4 size-5",
  },
  /** Paneles densos, solo más angosto que `md`. Alto de 44px: el mínimo táctil. */
  compact: {
    box: "h-11 rounded-full py-1.5 pr-10 pl-4 text-sm leading-5",
    chevron: "right-3.5 size-4",
  },
} as const;

/**
 * Desplegable de filtro a medida (patrón combobox + listbox de ARIA): botón que
 * abre una lista con la opción vacía arriba. Teclado: flechas, Inicio/Fin,
 * Enter o espacio para elegir, Escape para cerrar y letras para saltar.
 */
export const SelectField = ({
  label,
  placeholder,
  value,
  options,
  onChange,
  size = "sm",
  clearLabel,
  className,
}: SelectFieldProps) => {
  const listId = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  // Dónde se pinta la lista; se resuelve al abrir, en un evento, no al renderizar.
  const [host, setHost] = useState<Element | null>(null);

  // Sin opción vacía en la lista: lo elegido se quita con la «×» de fuera (o Suprimir en el teclado).
  const items: SelectOption[] = options;
  const selectedIndex = Math.max(
    0,
    items.findIndex((item) => item.value === value),
  );
  const t = useT();
  const clearText = clearLabel ?? t("explorer.clear");
  // Con una sola opción no hay nada que elegir: se muestra el valor y el control queda bloqueado.
  const locked = options.length === 1;
  const clearable = !!value && !locked;

  const openList = () => {
    setHost(root.current?.closest("dialog") ?? document.body);
    setCursor(selectedIndex);
    setOpen(true);
  };
  const choose = (next: string) => {
    onChange(next);
    setOpen(false);
    trigger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!root.current?.contains(target) && !list.current?.contains(target))
        setOpen(false);
    };
    // Al desplazar la página la lista se cierra: si no, quedaría suelta bajo el encabezado pegado.
    const closeOnScroll = (event: Event) => {
      if (!list.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    window.addEventListener("scroll", closeOnScroll, {
      capture: true,
      passive: true,
    });
    const closeOnResize = () => setOpen(false);
    window.addEventListener("resize", closeOnResize);
    return () => {
      document.removeEventListener("pointerdown", close);
      window.removeEventListener("scroll", closeOnScroll, { capture: true });
      window.removeEventListener("resize", closeOnResize);
    };
  }, [open]);

  // La lista va fuera de la tarjeta, con posición fija, para que ningún `overflow` la recorte;
  // dentro de un `<dialog>` modal, en él: el resto de la página queda inerte y tapado.
  useLayoutEffect(() => {
    const box = trigger.current?.getBoundingClientRect();
    const el = list.current;
    if (!open || !box || !el) return;
    const below = window.innerHeight - box.bottom - 12;
    const above = box.top - 12;
    const up = below < 200 && above > below;
    el.style.minWidth = `${box.width}px`;
    el.style.maxHeight = `${Math.min(288, up ? above : below)}px`;
    const left = Math.max(
      8,
      Math.min(box.left, window.innerWidth - el.offsetWidth - 8),
    );
    el.style.left = `${left}px`;
    el.style.top = `${up ? box.top - el.offsetHeight - 2 : box.bottom + 2}px`;
  }, [open]);

  useEffect(() => {
    if (open)
      list.current?.children[cursor]?.scrollIntoView({ block: "nearest" });
  }, [open, cursor]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = items.length - 1;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) openList();
        else setCursor(Math.min(cursor + 1, last));
        break;
      case "ArrowUp":
        event.preventDefault();
        if (!open) openList();
        else setCursor(Math.max(cursor - 1, 0));
        break;
      case "Home":
        if (open) {
          event.preventDefault();
          setCursor(0);
        }
        break;
      case "End":
        if (open) {
          event.preventDefault();
          setCursor(last);
        }
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (open && items[cursor]) choose(items[cursor].value);
        else openList();
        break;
      case "Escape":
        if (open) {
          event.preventDefault();
          setOpen(false);
        }
        break;
      case "Delete":
      case "Backspace":
        if (value && !open) {
          event.preventDefault();
          onChange("");
        }
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        if (event.key.length === 1 && /\S/.test(event.key)) {
          const needle = event.key.toLocaleLowerCase();
          const from = open ? cursor + 1 : selectedIndex + 1;
          const hit = [...items.slice(from), ...items.slice(0, from)].findIndex(
            (item) => item.label.toLocaleLowerCase().startsWith(needle),
          );
          if (hit >= 0) {
            if (!open) setHost(root.current?.closest("dialog") ?? document.body);
            if (!open) setOpen(true);
            setCursor((from + hit) % items.length);
          }
        }
    }
  };

  return (
    <div ref={root} className={cn("relative", className)}>
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${cursor}` : undefined}
        disabled={locked}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={cn(
          "flex w-full cursor-pointer items-center border border-border-field bg-surface text-left outline-none",
          "transition-[border-color,padding] duration-150",
          "hover:border-neutral-600 focus-visible:border-neutral-900",
          SIZES[size].box,
          // Con el «×» encima, el texto deja sitio para él además del chevron.
          clearable &&
            (size === "sm" ? "pr-12" : size === "md" ? "pr-20" : "pr-16"),
          open && "border-neutral-900",
          locked &&
            "cursor-default !border !border-border-field !bg-surface-muted font-semibold !text-neutral-900",
          // Sin valor el control muestra el placeholder, como texto secundario.
          value ? "text-neutral-900" : "text-neutral-600",
        )}
      >
        {(locked ? options[0].icon : value && items[selectedIndex]?.icon) && (
          <span className="mr-2 flex flex-none">
            {locked ? options[0].icon : items[selectedIndex].icon}
          </span>
        )}
        <span className="truncate">
          {locked
            ? options[0].label
            : value
              ? (items[selectedIndex]?.label ?? placeholder)
              : placeholder}
        </span>
      </button>

      {clearable && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={clearText}
          className={cn(
            "animate-pop-in absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full",
            "bg-surface text-neutral-900 transition-colors hover:bg-surface-muted",
            size === "md"
              ? "right-11 size-7"
              : size === "compact"
                ? "right-9 size-6"
                : "right-7 size-5",
            // Zona táctil de 44px sin agrandar el círculo visible.
            size !== "sm" && "after:absolute after:-inset-2 after:content-['']",
          )}
        >
          <X aria-hidden className={size === "sm" ? "size-3" : "size-4"} />
        </button>
      )}

      <ChevronDown
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-neutral-900 transition-transform duration-200 motion-reduce:transition-none",
          SIZES[size].chevron,
          open && "rotate-180",
          locked && "hidden",
        )}
      />

      {open &&
        createPortal(
          <ul
            ref={list}
            id={listId}
            role="listbox"
            aria-label={label}
            className={cn(
              "animate-pop-in fixed z-[80] w-max max-w-[min(24rem,90vw)] overflow-auto rounded-2xl border border-border bg-surface p-1.5 shadow-[0_12px_32px_rgba(24,30,71,0.16)]",
            )}
          >
            {items.map((item, index) => {
              const selected = item.value === value;
              return (
                <li
                  key={item.value || "__all"}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={selected}
                  onPointerEnter={() => setCursor(index)}
                  onClick={() => choose(item.value)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm leading-5",
                    index === cursor && "bg-surface-muted",
                    selected
                      ? "font-bold text-brand-primary-dark"
                      : item.value
                        ? "text-neutral-900"
                        : "text-neutral-600",
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon && (
                      <span className="flex size-6 flex-none items-center justify-center">
                        {item.icon}
                      </span>
                    )}
                    {item.label}
                  </span>
                  {selected && (
                    <Check aria-hidden className="size-4 flex-none" />
                  )}
                </li>
              );
            })}
          </ul>,
          host ?? document.body,
        )}
    </div>
  );
};
