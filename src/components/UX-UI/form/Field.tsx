import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FieldProps {
  /** Texto de la etiqueta. Siempre visible: un placeholder no es una etiqueta. */
  label: string;
  /** `id` del control, para enlazar `<label>` y mensaje de error. */
  htmlFor: string;
  required?: boolean;
  /** Mensaje de error del campo. Se anuncia al aparecer. */
  error?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Envoltura de un campo de formulario: etiqueta, control y error.
 *
 * La etiqueta va en un `<label>` real y visible. Usar el placeholder como
 * etiqueta —que es lo que insinúa el diseño en algunos campos— deja al usuario
 * sin saber qué escribió en cuanto empieza a teclear, y a los lectores de
 * pantalla sin nombre que anunciar.
 *
 * El asterisco de obligatorio es decorativo: la condición real la lleva el
 * atributo `required` del control, que es lo que anuncian las tecnologías de
 * asistencia.
 */
export const Field = ({
  label,
  htmlFor,
  required,
  error,
  children,
  className,
}: FieldProps) => (
  <div className={cn("flex flex-col gap-0.5", className)}>
    <label
      htmlFor={htmlFor}
      className="text-sm leading-[18px] text-neutral-900"
    >
      {label}
      {required && (
        <span aria-hidden className="text-accent-red">
          *
        </span>
      )}
    </label>

    {children}

    {error && (
      <p
        id={`${htmlFor}-error`}
        role="alert"
        className="pt-1 text-xs leading-4 text-accent-red"
      >
        {error}
      </p>
    )}
  </div>
);

/** Clases del contenedor de un control de 48px, compartidas por todos. */
export const controlClasses = cn(
  "w-full rounded-control border border-border-field bg-surface px-3 py-2",
  "text-sm leading-[18px] text-neutral-900 outline-none",
  "placeholder:text-neutral-600",
  "focus:border-neutral-900",
  "aria-invalid:border-accent-red",
);
