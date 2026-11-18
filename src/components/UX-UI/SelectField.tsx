"use client";

import { ChevronDown } from "lucide-react";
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
  className,
}: SelectFieldProps) => (
  <div className={cn("relative", className)}>
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={cn(
        "w-full appearance-none border border-border-field bg-surface outline-none",
        "focus-visible:border-neutral-900",
        SIZES[size].box,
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

    <ChevronDown
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-1/2 -translate-y-1/2 text-neutral-900",
        SIZES[size].chevron,
      )}
    />
  </div>
);
