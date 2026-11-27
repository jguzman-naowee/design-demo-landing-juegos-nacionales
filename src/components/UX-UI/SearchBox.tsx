"use client";

import { Search, X } from "lucide-react";
import {
  type KeyboardEvent,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import type { SelectOption } from "./SelectField";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/LocaleProvider";

interface SearchBoxProps {
  /** Valor inicial, normalmente el que viene en la URL. */
  defaultValue?: string;
  placeholder?: string;
  /** Etiqueta accesible: el campo no lleva `<label>` visible en el diseño. */
  label: string;
  /** Se llama con el texto ya reposado (ver `DEBOUNCE_MS`). */
  onSearch: (value: string) => void;
  /**
   * `sm` (por defecto) es el control compacto de las barras de filtro densas,
   * como la de Noticias. `md` es el control de 44px —el mínimo recomendado para
   * tocar con el dedo— y en forma de píldora, para barras con más aire.
   */
  size?: "sm" | "md";
  /** `id` de un texto de ayuda que el lector de pantalla debe leer con el campo. */
  describedBy?: string;
  /** Opciones seleccionables mientras se escribe (lista nativa del navegador). */
  suggestions?: SelectOption[];
  className?: string;
}

const SIZES = {
  sm: { box: "h-8 gap-2 px-1.5", input: "text-xs leading-4" },
  md: { box: "h-11 gap-2.5 px-4", input: "text-sm leading-5" },
} as const;

/**
 * Espera antes de avisar del cambio. Cada aviso navega y vuelve a pedir datos al
 * servidor: sin esta pausa, escribir "escenarios" dispara once consultas.
 */
const DEBOUNCE_MS = 350;

/**
 * Campo de búsqueda.
 *
 * Es un `<form>` con `role="search"`: así el Enter envía sin esperar al debounce
 * y los lectores de pantalla anuncian la región de búsqueda.
 */
export const SearchBox = ({
  defaultValue = "",
  placeholder = "Buscar…",
  label,
  onSearch,
  size = "sm",
  describedBy,
  suggestions,
  className,
}: SearchBoxProps) => {
  const t = useT();
  const listId = useId();
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [host, setHost] = useState<Element | null>(null);
  const [cursor, setCursor] = useState(-1);
  const [value, setValue] = useState(defaultValue);
  /** Último valor que este campo mandó a la URL. */
  const lastSent = useRef(defaultValue);

  const search = (next: string) => {
    lastSent.current = next;
    onSearch(next);
  };

  useEffect(() => {
    // Un `defaultValue` que no es el que mandó este campo es un cambio de la URL
    // desde fuera —una pestaña que limpia la búsqueda, por ejemplo—: el texto del
    // campo tiene que seguirlo, o enseña una búsqueda que ya no se aplica. Si es
    // el que mandó él mismo, se ignora: llega con retraso y pisaría lo que el
    // usuario ya siguió escribiendo.
    if (defaultValue !== lastSent.current) {
      lastSent.current = defaultValue;
      setValue(defaultValue);
    }
  }, [defaultValue]);

  useEffect(() => {
    // Nada que reposar si el valor ya es el de la URL.
    if (value === defaultValue) return;
    const timer = setTimeout(() => {
      lastSent.current = value;
      onSearch(value);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value, defaultValue, onSearch]);

  // Sugerencias a medida (con su dibujo): se filtran por lo escrito, sin tildes ni mayúsculas.
  const fold = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  const matches =
    suggestions?.filter((item) =>
      fold(item.label).includes(fold(value.trim())),
    ) ?? [];
  const showList = open && matches.length > 0;

  // La lista va en el `<dialog>` modal si el campo está en uno; se resuelve en un evento.
  const reveal = () => {
    setHost(form.current?.closest("dialog") ?? document.body);
    setOpen(true);
  };

  const choose = (item: SelectOption) => {
    setValue(item.label);
    search(item.label);
    setOpen(false);
    setCursor(-1);
  };

  useEffect(() => {
    if (!showList) return;
    const close = (event: Event) => {
      const target = event.target as Node;
      if (list.current?.contains(target)) return;
      if (event.type === "scroll" || !form.current?.contains(target))
        setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    window.addEventListener("scroll", close, { capture: true, passive: true });
    return () => {
      document.removeEventListener("pointerdown", close);
      window.removeEventListener("scroll", close, { capture: true });
    };
  }, [showList]);

  // La lista va en `document.body` con posición fija, como la de `SelectField`: ninguna tarjeta la recorta.
  useLayoutEffect(() => {
    const box = form.current?.getBoundingClientRect();
    const el = list.current;
    if (!showList || !box || !el) return;
    el.style.minWidth = `${box.width}px`;
    el.style.maxHeight = `${Math.min(288, window.innerHeight - box.bottom - 12)}px`;
    el.style.left = `${Math.max(8, Math.min(box.left, window.innerWidth - el.offsetWidth - 8))}px`;
    el.style.top = `${box.bottom + 2}px`;
  }, [showList, value]);

  useEffect(() => {
    if (showList && cursor >= 0)
      list.current?.children[cursor]?.scrollIntoView({ block: "nearest" });
  }, [showList, cursor]);

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!suggestions?.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      reveal();
      const last = matches.length - 1;
      setCursor(
        event.key === "ArrowDown"
          ? Math.min(cursor + 1, last)
          : Math.max(cursor - 1, 0),
      );
    } else if (
      event.key === "Enter" &&
      showList &&
      cursor >= 0 &&
      matches[cursor]
    ) {
      event.preventDefault();
      choose(matches[cursor]);
    } else if (event.key === "Escape" && showList) {
      event.preventDefault();
      setOpen(false);
    }
  };

  return (
    <form
      ref={form}
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        search(value);
      }}
      // Tocar la lupa o el borde enfoca el campo: el input solo mide ~20px de alto.
      onClick={(event) => {
        if (event.target === event.currentTarget || event.target instanceof SVGElement) input.current?.focus();
      }}
      className={cn(
        "flex cursor-text items-center rounded-full border border-border-field bg-surface py-1",
        SIZES[size].box,
        "focus-within:border-neutral-900",
        className,
      )}
    >
      <Search aria-hidden className="size-5 shrink-0 text-neutral-600" />

      <input
        ref={input}
        type="search"
        aria-label={label}
        aria-describedby={describedBy}
        role={suggestions?.length ? "combobox" : undefined}
        aria-expanded={suggestions?.length ? showList : undefined}
        aria-controls={showList ? listId : undefined}
        aria-activedescendant={
          showList && cursor >= 0 ? `${listId}-${cursor}` : undefined
        }
        aria-autocomplete={suggestions?.length ? "list" : undefined}
        autoComplete="off"
        value={value}
        onFocus={reveal}
        onKeyDown={onKeyDown}
        onChange={(event) => {
          setValue(event.target.value);
          reveal();
          setCursor(-1);
        }}
        placeholder={placeholder}
        className={cn(
          "min-w-0 flex-1 bg-transparent text-neutral-900 outline-none placeholder:text-neutral-600 [&::-webkit-search-cancel-button]:hidden",
          SIZES[size].input,
        )}
      />
      {showList &&
        createPortal(
          <ul
            ref={list}
            id={listId}
            role="listbox"
            aria-label={label}
            className="animate-pop-in fixed z-[80] w-max max-w-[min(24rem,90vw)] overflow-auto rounded-2xl border border-border bg-surface p-1.5 shadow-[0_12px_32px_rgba(24,30,71,0.16)]"
          >
            {matches.map((item, index) => (
              <li
                key={item.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === cursor}
                onPointerDown={(event) => event.preventDefault()}
                onPointerEnter={() => setCursor(index)}
                onClick={() => choose(item)}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm leading-5 text-neutral-900",
                  index === cursor && "bg-surface-muted",
                )}
              >
                {item.icon && (
                  <span className="flex size-6 flex-none items-center justify-center">
                    {item.icon}
                  </span>
                )}
                {item.label}
              </li>
            ))}
          </ul>,
          host ?? document.body,
        )}

      {value && (
        <button
          type="button"
          onClick={() => {
            setValue("");
            search("");
          }}
          aria-label={t("action.clearSearch")}
          className="relative flex size-5 shrink-0 items-center justify-center rounded-full text-neutral-600 after:absolute after:-inset-3 after:content-[''] hover:text-neutral-900"
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
    </form>
  );
};
