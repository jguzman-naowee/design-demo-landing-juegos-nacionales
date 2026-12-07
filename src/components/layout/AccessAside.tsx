import { BoxSelector } from "@/components/UX-UI/BoxSelector";
import { ACCESSES } from "@/config/access";
import { cn } from "@/lib/utils";
import { ocultaAttrDeHref } from "./navigation";
import { getT } from "@/i18n/server";

/**
 * Columna de accesos destacados que acompaña a las páginas interiores (listado y
 * detalle de noticias, galería). Mismos destinos que la rejilla de la home
 * —fuente única en `config/access.ts`— con las etiquetas cortas, que es lo que
 * cabe en 216px.
 *
 * Vive en `components/layout` y no en un módulo porque no pertenece a ninguna
 * sección: es chrome del sitio que varias vistas comparten.
 *
 * Es `<aside>`: acompaña al contenido, no forma parte de él. En móvil y tablet se
 * oculta — el mismo contenido ya está en la home y repetirlo empujaría el
 * contenido principal media pantalla hacia abajo.
 *
 * Se queda arriba y se va con el scroll: el desfase superior lo pone el `mt`,
 * porque el diseño lo arranca por debajo del título.
 */
interface AccessAsideProps {
  /** Ruta de la página actual: marca su acceso como activo. */
  activeHref?: string;
  className?: string;
}

export const AccessAside = async ({ activeHref, className }: AccessAsideProps) => {
  const t = await getT();
  // Solo en la columna: «Documentación» (2.º) pasa al 3.er lugar; la home conserva su orden.
  const accesses = [...ACCESSES];
  if (accesses.length >= 3) accesses.splice(2, 0, accesses.splice(1, 1)[0]);

  return (
  <aside
    aria-label={t("access.aside")}
    className={cn(
      "mt-28 hidden h-fit w-54 shrink-0 rounded-control border border-dark-blue-100 bg-surface p-3 lg:block",
      className,
    )}
  >
    <ul className="flex flex-col gap-2">
      {accesses.map((access) => (
        <li key={access.href} data-etapa-oculta={ocultaAttrDeHref(access.href)}>
          <BoxSelector
            label={t(access.shortLabelKey)}
            href={access.href}
            icon={access.icon}
            tone={access.tone}
            active={access.href === activeHref}
            className="w-full"
          />
        </li>
      ))}
    </ul>
  </aside>
  );
};
