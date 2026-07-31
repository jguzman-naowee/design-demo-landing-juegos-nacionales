import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  /**
   * Nombre del grupo. Con él, abrir un panel cierra el anterior — lo resuelve el
   * navegador con el atributo `name` de `<details>`, sin estado en JavaScript.
   */
  name: string;
  /** Numera las filas ("01", "02"…), como en el diseño. */
  numbered?: boolean;
  className?: string;
}

/**
 * Acordeón.
 *
 * Cada fila es un `<details>`/`<summary>` nativo: se abre con clic y con teclado,
 * el navegador anuncia el estado y el contenido es buscable con Ctrl+F incluso
 * cerrado. Un acordeón a medida con `useState` y `aria-expanded` da más trabajo y
 * menos garantías.
 *
 * Server Component: no hace falta JavaScript para que funcione.
 */
export const Accordion = ({
  items,
  name,
  numbered,
  className,
}: AccordionProps) => (
  <ul className={cn("flex flex-col gap-3", className)}>
    {items.map((item, index) => (
      <li key={item.id}>
        <details name={name} className="group">
          <summary
            className={cn(
              "relative z-10 flex h-12 cursor-pointer list-none items-center gap-2 rounded-control px-3",
              "border border-border-field bg-surface",
              "text-base leading-5 font-semibold text-neutral-900",
              "transition-colors duration-150",
              // Abierto, el diseño engorda el borde a 2px y lo pinta verde. El
              // segundo píxel va como sombra interior en vez de `border-2`:
              // cambiar el grosor movería el contenido de la fila 1px.
              "group-open:border-green-500 group-open:shadow-[inset_0_0_0_1px_var(--color-green-500)]",
              // Quita el triángulo por defecto en WebKit, que no admite estilo.
              "[&::-webkit-details-marker]:hidden",
            )}
          >
            {numbered && (
              // Decorativo: el orden ya lo da la lista, y leer "cero uno" antes
              // de cada pregunta no aporta nada.
              <span aria-hidden className="text-neutral-900">
                {String(index + 1).padStart(2, "0")}
              </span>
            )}

            <span className="flex-1">{item.title}</span>

            <ChevronDown
              aria-hidden
              className={cn(
                "size-5 shrink-0 text-neutral-600 transition-transform duration-200",
                "group-open:rotate-180 group-open:text-neutral-900",
              )}
            />
          </summary>

          {/*
            El panel se mete bajo el encabezado (`-mt-3` contra su radio) y solo
            redondea abajo: en el diseño la respuesta sale de dentro de la fila, no
            se apila debajo. El encabezado lleva `z-10` para quedar por encima de
            ese solape.
          */}
          <div className="-mt-3 rounded-b-control bg-surface-muted px-3 pt-6 pb-4">
            {item.content}
          </div>
        </details>
      </li>
    ))}
  </ul>
);
