import { Suspense } from "react";
import { PageHero } from "@/shared/components/PageHero";
import { Container } from "@/components/UX-UI/Container";
import { getT } from "@/i18n/server";
import { AthletesBrowser } from "../components/AthletesBrowser";
import { crumb } from "@/config/routes";

/**
 * Deportistas inscritos. Por ahora con datos de prueba (ver `data.ts`).
 */
export const DeportistasView = async () => {
  const t = await getT();

  return (
    // `overflow-x-clip` recorta la banda de filtros cuando se ensancha a pantalla
    // completa al pegarse; `clip` y no `hidden` porque este último crearía un
    // contenedor de scroll y la banda `sticky` dejaría de pegarse.
    <div className="overflow-x-clip">
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), { label: t("athletes.crumb") }]}
        title={t("athletes.title")}
        description={t("athletes.body")}
      />
      <Container className="pt-2 pb-24 md:pt-6 md:pb-32">

        {/* `Suspense` es requisito de Next: el listado lee la URL con
          `useSearchParams` y sin frontera el prerenderizado falla. */}
        <Suspense fallback={<div className="mt-8 h-64" />}>
          <AthletesBrowser />
        </Suspense>
      </Container>
    </div>
  );
};
