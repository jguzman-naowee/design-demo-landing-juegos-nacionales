import Link from "next/link";
import type { ReactNode } from "react";

export interface EntityLink {
  href: string;
  label: string;
  /** Dato secundario a la derecha (localidad, género…). */
  hint?: string;
  /** Pictograma o bandera decorativos. */
  leading?: ReactNode;
  /** Etiqueta al final de la fila (por ejemplo, el tipo de medalla). */
  trailing?: ReactNode;
}

/** Lista de enlaces entre fichas. Objetivo táctil de 44px como el resto del sitio. */
export const EntityLinkList = ({ items }: { items: EntityLink[] }) => (
  <ul className="grid gap-2 sm:grid-cols-2">
    {items.map((item) => (
      <li key={item.href}>
        <Link
          href={item.href}
          className="flex min-h-11 items-center gap-3 rounded-control border border-border-soft bg-surface px-4 py-2 text-base text-neutral-900 transition-colors hover:border-green-500 hover:text-green-500 focus-visible:text-green-500"
        >
          {item.leading}
          <span className="min-w-0 flex-1 font-semibold text-balance">{item.label}</span>
          {item.hint && <span className="text-sm text-neutral-600">{item.hint}</span>}
          {item.trailing}
        </Link>
      </li>
    ))}
  </ul>
);
