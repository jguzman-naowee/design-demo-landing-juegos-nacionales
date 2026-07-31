import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { controlClasses } from "./Field";

/**
 * Campo de texto de una línea. Alto de 48px, como el resto de controles grandes
 * del diseño.
 *
 * No incluye la etiqueta: la pone `Field`, que también enlaza el error. Así un
 * campo nunca se queda sin etiqueta por olvido.
 */
export const TextInput = ({
  className,
  ...props
}: ComponentProps<"input">) => (
  <input {...props} className={cn(controlClasses, "h-12", className)} />
);
