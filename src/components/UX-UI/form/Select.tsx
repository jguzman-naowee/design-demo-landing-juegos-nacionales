import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { controlClasses } from "./Field";

interface SelectProps extends Omit<ComponentProps<"select">, "children"> {
  placeholder: string;
  options: { value: string; label: string }[];
}

/**
 * Desplegable de formulario, de 48px.
 *
 * `<select>` nativo con el chevron dibujado encima: en móvil abre el selector del
 * sistema y funciona con teclado sin gestionar foco a mano. Distinto de
 * `SelectField`, que es la versión de 32px para barras de filtros.
 */
export const Select = ({
  placeholder,
  options,
  className,
  ...props
}: SelectProps) => (
  <div className="relative">
    <select
      {...props}
      className={cn(
        controlClasses,
        "h-12 appearance-none pr-10",
        // Sin valor se muestra el placeholder, así que se pinta como texto
        // secundario para que se lea como "sin elegir".
        props.value ? "text-neutral-900" : "text-neutral-600",
        className,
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
      className="pointer-events-none absolute top-1/2 right-3 size-6 -translate-y-1/2 text-neutral-900"
    />
  </div>
);
