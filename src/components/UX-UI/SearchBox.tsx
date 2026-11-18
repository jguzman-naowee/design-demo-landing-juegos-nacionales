"use client";

import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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
  className,
}: SearchBoxProps) => {
  const t = useT();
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

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        search(value);
      }}
      className={cn(
        "flex items-center rounded-full border border-border-field bg-surface py-1",
        SIZES[size].box,
        "focus-within:border-neutral-900",
        className,
      )}
    >
      <Search aria-hidden className="size-5 shrink-0 text-neutral-600" />

      <input
        type="search"
        aria-label={label}
        aria-describedby={describedBy}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        className={cn(
          "min-w-0 flex-1 bg-transparent text-neutral-900 outline-none placeholder:text-neutral-600",
          SIZES[size].input,
        )}
      />

      {value && (
        <button
          type="button"
          onClick={() => {
            setValue("");
            search("");
          }}
          aria-label={t("action.clearSearch")}
          className="flex size-5 shrink-0 items-center justify-center rounded-full text-neutral-600 hover:text-neutral-900"
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
    </form>
  );
};
