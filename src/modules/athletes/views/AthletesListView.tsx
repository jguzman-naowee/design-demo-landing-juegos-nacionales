import { Suspense } from "react";
import { AccessAside } from "@/components/layout/AccessAside";
import { Breadcrumb } from "@/components/UX-UI/Breadcrumb";
import { Container } from "@/components/UX-UI/Container";
import {
  listAthletes,
  listDepartments,
  listGenders,
  listSports,
} from "../services/athleteSource";
import { AthletesFilters } from "../components/AthletesFilters";
import { AthletesPager } from "../components/AthletesPager";
import { AthletesTable } from "../components/AthletesTable";
import { getT } from "@/i18n/server";

const PAGE_SIZE = 10;

export interface AthletesListFilters {
  page: number;
  search?: string;
  gender?: string;
  department?: string;
  sport?: string;
}

/** Un valor de texto se convierte en opción de desplegable tal cual. */
const toOptions = (values: string[]) =>
  values.map((value) => ({ value, label: value }));

/**
 * Directorio de deportistas.
 *
 * Server Component: los filtros llegan desde la URL ya normalizados y la fuente
 * resuelve búsqueda, filtrado y paginación, así que al cliente no baja el
 * directorio completo. Lo único interactivo son los controles, y solo escriben
 * en la URL.
 *
 * Las opciones de los desplegables se piden a la fuente y no se derivan de la
 * página actual: filtrar por un deporte que solo aparece en la página 3 tiene
 * que poder hacerse desde la 1.
 */
export const AthletesListView = async ({
  page,
  search,
  gender,
  department,
  sport,
}: AthletesListFilters) => {
  const t = await getT();
  const [result, genders, departments, sports] = await Promise.all([
    listAthletes({ page, limit: PAGE_SIZE, search, gender, department, sport }),
    listGenders(),
    listDepartments(),
    listSports(),
  ]);

  return (
    <Container className="flex gap-6 pt-14 pb-24 md:pt-22 md:pb-32">
      <div className="flex min-w-0 flex-1 flex-col">
        <Breadcrumb
          className="pb-8"
          items={[{ label: t("breadcrumb.home"), href: "/" },
            { label: t("page.athletes") },]}
        />

        <h1 className="pb-8 font-display text-display-sm text-neutral-900">
          {t("athletes.title")}
        </h1>

        {/* Tarjeta del listado: franja de paginación arriba y contenido debajo,
            unidas por el borde. Son dos cajas y no una para que la franja
            conserve su propio fondo y su borde inferior. */}
        <div className="flex flex-col">
          <div className="flex min-h-15 items-center justify-end rounded-t-container border border-border-soft px-5 py-4">
            {/* `Suspense` es requisito de Next para `useSearchParams` en la copia congelada. */}
            <Suspense fallback={<div className="h-11" />}>
              <AthletesPager page={result.page} totalPages={result.totalPages} />
            </Suspense>
          </div>

          <div className="flex flex-col gap-6 rounded-b-container border border-t-0 border-border-soft px-5 pt-6 pb-5">
            {/* `Suspense` es requisito de Next para `useSearchParams` en la copia congelada. */}
            <Suspense fallback={<div className="h-11" />}>
              <AthletesFilters
                genders={toOptions(genders)}
                departments={toOptions(departments)}
                sports={toOptions(sports)}
              />
            </Suspense>

            <AthletesTable athletes={result.items} />
          </div>
        </div>
      </div>

      <AccessAside />
    </Container>
  );
};
