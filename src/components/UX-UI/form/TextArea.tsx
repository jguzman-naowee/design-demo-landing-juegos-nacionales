import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { controlClasses } from "./Field";

/**
 * Campo de texto multilínea.
 *
 * `resize-y`: el usuario puede agrandarlo si escribe más de lo previsto, pero no
 * a lo ancho, que rompería la rejilla del formulario.
 */
export const TextArea = ({
  className,
  ...props
}: ComponentProps<"textarea">) => (
  <textarea
    {...props}
    className={cn(controlClasses, "min-h-25 resize-y py-2", className)}
  />
);
