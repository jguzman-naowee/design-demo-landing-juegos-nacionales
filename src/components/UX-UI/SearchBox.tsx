"use client";

import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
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
  className,
}: SearchBoxProps) => {
  const t = useT();
  const [value, setValue] = useState(defaultValue);

  useEffect(() => {
    // Nada que reposar si el valor ya es el de la URL.
    if (value === defaultValue) return;
    const timer = setTimeout(() => onSearch(value), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value, defaultValue, onSearch]);

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(value);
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
            onSearch("");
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
