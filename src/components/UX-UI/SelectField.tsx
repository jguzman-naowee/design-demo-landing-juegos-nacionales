"use client";

import { ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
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
  /** 40px: paneles densos, como el lateral de filtros del calendario. */
  compact: {
    box: "h-10 rounded-full py-1.5 pr-10 pl-4 text-sm leading-5",
    chevron: "right-3.5 size-4",
  },
} as const;

/**
 * Desplegable de filtro.
 *
 * Es un `<select>` nativo con el chevron dibujado encima, y no un menú a medida:
 * en móvil abre el selector del sistema, funciona con teclado y con lector de
 * pantalla sin escribir una línea de gestión de foco. Un menú propio solo se
 * justifica cuando las opciones llevan contenido rico, que no es el caso.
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
  const clearable = !!clearLabel && !!value;

  return (
    <div className={cn("relative", className)}>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "w-full appearance-none border border-border-field bg-surface outline-none",
          "transition-[border-color,padding] duration-150",
          "focus-visible:border-neutral-900",
          SIZES[size].box,
          // Con el «×» encima, el texto deja sitio para él además del chevron.
          clearable && (size === "sm" ? "pr-12" : size === "md" ? "pr-20" : "pr-16"),
          // Sin valor el control muestra el placeholder, así que se pinta como
          // texto secundario para que se lea como "sin filtrar".
          value ? "text-neutral-900" : "text-neutral-600",
        )}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {clearable && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={clearLabel}
          className={cn(
            "animate-pop-in absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full",
            "bg-surface-muted text-neutral-900 transition-colors hover:bg-border-soft",
            size === "md" ? "right-11 size-7" : size === "compact" ? "right-9 size-6" : "right-7 size-5",
          )}
        >
          <X aria-hidden className={size === "sm" ? "size-3" : "size-4"} />
        </button>
      )}

      <ChevronDown
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-neutral-900",
          SIZES[size].chevron,
        )}
      />
    </div>
  );
};
