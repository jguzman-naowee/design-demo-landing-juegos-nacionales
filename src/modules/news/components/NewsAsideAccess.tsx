import { BoxSelector } from "@/components/UX-UI/BoxSelector";
import { ACCESSES } from "@/config/access";

/**
 * Accesos destacados al costado del listado. Mismos destinos que la rejilla de la
 * home —fuente única en `config/access.ts`— con las etiquetas cortas, que es lo
 * que cabe en una columna de 216px.
 *
 * Es `<aside>`: acompaña al listado, no forma parte de él. En móvil y tablet se
 * oculta; el mismo contenido ya está en la home y repetirlo empujaría las
 * noticias media pantalla hacia abajo.
 */
export const NewsAsideAccess = () => (
  <aside
    aria-label="Accesos destacados"
    className="hidden h-fit w-54 shrink-0 rounded-control border border-dark-blue-100 bg-surface p-3 lg:block"
  >
    <ul className="flex flex-col gap-2">
      {ACCESSES.map((access) => (
        <li key={access.href}>
          <BoxSelector
            label={access.shortLabel}
            href={access.href}
            icon={access.icon}
            tone={access.tone}
            className="w-full"
          />
        </li>
      ))}
    </ul>
  </aside>
);
