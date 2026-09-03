"use client";

import { Calendar, ChevronDown } from "lucide-react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

interface DateFieldProps {
  /** Etiqueta accesible; en el diseño no hay `<label>` visible. */
  label: string;
  /** Texto que se lee mientras no hay fecha, equivalente a "sin filtrar". */
  placeholder: string;
  /** Fecha en ISO (`YYYY-MM-DD`), que es el formato del `input type="date"`. */
  value: string;
  onChange: (value: string) => void;
  /** Mismo criterio que `SearchBox` y `SelectField`: `sm` compacto, `md` en píldora. */
  size?: "sm" | "md";
  className?: string;
}

const SIZES = {
  sm: {
    box: "h-8 rounded-lg py-1 pr-7 text-xs leading-4",
    /** Deja libre el ancho del icono. */
    pad: "pl-7",
    icon: "left-1.5 size-4",
    chevron: "right-1.5 size-4",
    /** Capa del placeholder: solo hueco a los lados y tipografía. */
    overlay: "pr-7 pl-7 text-xs leading-4",
  },
  md: {
    box: "h-11 rounded-full py-2 pr-11 text-sm leading-5",
    pad: "pl-11",
    icon: "left-4 size-5",
    chevron: "right-4 size-5",
    overlay: "pr-11 pl-11 text-sm leading-5",
  },
} as const;

/**
 * Campo de fecha.
 *
 * Es un `<input type="date">` nativo, por el mismo motivo que `SelectField` usa
 * un `<select>`: en móvil abre el calendario del sistema, se rellena con teclado
 * y los lectores de pantalla ya saben anunciarlo. Un calendario a medida
 * significa gestionar foco, teclas y localización a mano para llegar, con
 * suerte, a lo que el navegador ya hace bien.
 *
 * Del indicador nativo se prescinde (`::-webkit-calendar-picker-indicator`) para
 * dibujar el chevron del resto de la barra, y el clic en cualquier punto del
 * campo abre el calendario con `showPicker()`. Donde ese método no exista, el
 * campo sigue siendo escribible y enfocable: es una mejora, no un requisito.
 *
 * Vacío no muestra el placeholder por sí solo —un `input[type=date]` pinta
 * siempre su máscara `dd/mm/aaaa`—, así que el texto va en una capa encima que
 * se retira en cuanto hay valor.
 */
export const DateField = ({
  label,
  placeholder,
  value,
  onChange,
  size = "sm",
  className,
}: DateFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={cn("relative", className)}>
      <Calendar
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1/2 z-10 -translate-y-1/2 text-neutral-600",
          SIZES[size].icon,
        )}
      />

      <input
        ref={inputRef}
        type="date"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onClick={() => inputRef.current?.showPicker?.()}
        className={cn(
          "w-full appearance-none border border-border-field bg-surface outline-none",
          "focus-visible:border-neutral-900",
          "[&::-webkit-calendar-picker-indicator]:hidden",
          SIZES[size].box,
          SIZES[size].pad,
          // Con el campo vacío la máscara nativa se oculta para dejar ver el
          // placeholder de la capa de al lado.
          value ? "text-neutral-900" : "text-transparent",
        )}
      />

      {!value && (
        // Cubre el campo entero (`inset-0`) y centra por flex, no por
        // translación: el hueco de los lados lo pone su propio padding, así que
        // el texto no se mete debajo del icono ni del chevron.
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center truncate text-neutral-600",
            SIZES[size].overlay,
          )}
        >
          {placeholder}
        </span>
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
