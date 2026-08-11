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
  className?: string;
}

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
        "flex h-8 items-center gap-2 rounded-full border border-border-field bg-surface px-1.5 py-1",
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
        className="min-w-0 flex-1 bg-transparent text-xs leading-4 text-neutral-900 outline-none placeholder:text-neutral-600"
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
