import { Check } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

interface CheckboxProps extends Omit<ComponentProps<"input">, "type"> {
  label: string;
}

/**
 * Casilla de verificación con etiqueta.
 *
 * El diseño las dibuja redondas, como un radio, pero son casillas: aceptar los
 * términos y aceptar la política son decisiones independientes, no excluyentes.
 * Con radios, marcar una desmarcaría la otra. Se conserva la forma redonda y se
 * corrige la semántica.
 *
 * El `<input>` real queda invisible pero presente —`peer` con `sr-only`— para no
 * perder foco por teclado, estado marcado ni validación del navegador. El círculo
 * que se ve reacciona a `peer-checked` y `peer-focus-visible`.
 */
export const Checkbox = ({ label, className, ...props }: CheckboxProps) => (
  <label className={cn("flex items-start gap-3", className)}>
    <input {...props} type="checkbox" className="peer sr-only" />

    <span
      aria-hidden
      className={cn(
        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-border-field bg-surface",
        "peer-checked:border-green-500 peer-checked:bg-green-500",
        "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-primary",
      )}
    >
      {/* La marca es siempre blanca: sin marcar, el fondo también es blanco y no
          se ve; al marcar, el fondo pasa a verde y aparece. Un truco en vez de una
          variante extra, porque `peer-checked` no alcanza a los descendientes. */}
      <Check className="size-3 text-white" />
    </span>

    <span className="text-sm leading-[18px] font-semibold text-neutral-900">
      {label}
    </span>
  </label>
);
