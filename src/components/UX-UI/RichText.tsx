import { cn } from "@/lib/utils";
import type { RichText as RichTextValue } from "@/content/types";
import { LexicalRenderer } from "./lexical/LexicalRenderer";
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
  /**
   * Posición de la primera imagen del cuerpo dentro del `ImageViewer` que
   * envuelve la vista. Sin este valor las imágenes no se pueden ampliar, que es
   * lo correcto donde no hay visor.
   */
  imageIndexOffset?: number;
}

/**
 * Punto único de renderizado de texto enriquecido.
 *
 * Pinta la variante `plain` de las fixtures y el árbol de Lexical del CMS. El
 * llamante no distingue cuál recibió.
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
  imageIndexOffset,
}: RichTextProps) => {
  if (value.format === "plain") {
    return (
      <div className={cn("flex flex-col gap-4", className)}>
        {value.paragraphs.map((paragraph, index) => {
          // Un párrafo con `emphasis` abre o introduce: se pinta en semibold y
          // con el contraste del cuerpo de nota, para que se lea como una
          // entradilla y no como un titular más.
          const lead = typeof paragraph !== "string";

          return (
            <Paragraph
              key={index}
              tone={lead ? "strong" : tone}
              size={size}
              weight={lead ? "semibold" : "normal"}
            >
              {typeof paragraph === "string" ? paragraph : paragraph.text}
            </Paragraph>
          );
        })}
      </div>
    );
  }

  // TODO(F3): sustituir por el serializer de `@naowee-tech/cms-client`, que
  // además tiene que ser agnóstico de framework porque hay tres apps Angular
  // en el ecosistema. Este de aquí es solo para React.
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <LexicalRenderer
        root={value.root}
        tone={tone}
        size={size}
        imageIndexOffset={imageIndexOffset}
      />
    </div>
  );
};
