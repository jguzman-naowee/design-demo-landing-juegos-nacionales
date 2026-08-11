import { EmptyState } from "@/shared/components/EmptyState";
import type { Athlete } from "../types";
import { getT } from "@/i18n/server";

/**
 * Reparto de columnas. Una sola declaración para el encabezado y las filas: si
 * cada uno llevara la suya, se desalinean en cuanto alguien toque una.
 */
const COLUMNS = "minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1.4fr) minmax(0, 1.2fr)";

/** Claves de las cabeceras, en el orden de las columnas. */
const HEADERS = [
  "athletes.name",
  "athletes.sex",
  "athletes.region",
  "athletes.sport",
] as const;

/**
 * Directorio de deportistas.
 *
 * Es una `<table>` de verdad y no una rejilla de `div`s. Con `div`s el lector de
 * pantalla lee las celdas sueltas sin saber a qué columna pertenece cada una;
 * con la tabla anuncia "Deporte: Atletismo" en cada celda y permite navegar por
 * filas y columnas. En una landing paralímpica eso pesa más que la comodidad de
 * maquetar con flex.
 *
 * `grid` sobre `<tr>` da el control de anchos del diseño sin perder la
 * semántica, y en móvil la tabla desborda dentro de su propio contenedor con
 * scroll horizontal en vez de romper la página.
 */
export const AthletesTable = async ({
  athletes,
}: {
  athletes: Athlete[];
}) => {
  const t = await getT();
  if (!athletes.length) {
    return (
      <EmptyState message={t("athletes.empty")} />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <thead>
          <tr
            className="grid items-center rounded-control bg-surface-muted"
            style={{ gridTemplateColumns: COLUMNS }}
          >
            {HEADERS.map((header) => (
              <th
                key={header}
                scope="col"
                className="px-3 py-5 text-base leading-5 font-semibold text-blue-900"
              >
                {t(header)}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {athletes.map((athlete) => (
            <tr
              key={athlete.id}
              className="grid items-center border-dark-blue-100 not-last:border-b"
              style={{ gridTemplateColumns: COLUMNS }}
            >
              <td className="truncate px-3 py-4 text-base leading-6 text-neutral-900">
                {athlete.name}
              </td>
              <td className="truncate px-3 py-4 text-base leading-6 text-neutral-900">
                {athlete.gender}
              </td>
              <td className="truncate px-3 py-4 text-base leading-6 text-neutral-900">
                {athlete.department}
              </td>
              <td className="truncate px-3 py-4 text-base leading-6 text-accent-orange-strong">
                {athlete.sport}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
