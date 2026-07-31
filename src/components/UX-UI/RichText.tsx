import { cn } from "@/lib/utils";
import type { RichText as RichTextValue } from "@/content/types";
import { Paragraph } from "./Paragraph";

interface RichTextProps {
  value: RichTextValue;
  /** Contraste del cuerpo. `strong` para el texto de una nota completa. */
  tone?: "default" | "strong";
  /**
   * Tamaño del cuerpo. Va aquí y no en el `className` del contenedor porque cada
   * párrafo trae el suyo, y una clase en el padre no lo sobreescribe.
   */
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Punto único de renderizado de texto enriquecido.
 *
 * Hoy solo sabe pintar la variante `plain` de las fixtures. Cuando el CMS esté
 * en pie, aquí entra el serializer de Lexical (condición 6 del análisis) y solo
 * cambia este archivo — ningún llamante se entera.
 *
 * Lo que NUNCA va a hacer este componente es `dangerouslySetInnerHTML`. Ese es
 * el problema P2: HTML crudo sin sanitizar, cargando además la presentación del
 * consumidor. El contenido llega estructurado y la landing decide su diseño.
 */
export const RichText = ({
  value,
  tone = "default",
  size = "md",
  className,
}: RichTextProps) => {
  if (value.format === "plain") {
    return (
      <div className={cn("flex flex-col gap-4", className)}>
        {value.paragraphs.map((paragraph, index) => (
          <Paragraph key={index} tone={tone} size={size}>
            {paragraph}
          </Paragraph>
        ))}
      </div>
    );
  }

  // TODO(F3): sustituir por el serializer de Lexical de `@naowee-tech/cms-client`,
  // que mapea cada tipo de nodo a un componente de esta misma carpeta.
  if (process.env.NODE_ENV !== "production") {
    console.warn("[RichText] contenido Lexical recibido sin serializer.");
  }
  return null;
};
