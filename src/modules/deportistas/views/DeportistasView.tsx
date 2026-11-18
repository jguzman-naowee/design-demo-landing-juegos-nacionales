import { Suspense } from "react";
import { Breadcrumb } from "@/components/UX-UI/Breadcrumb";
import { Container } from "@/components/UX-UI/Container";
import { getT } from "@/i18n/server";
import { AthletesBrowser } from "../components/AthletesBrowser";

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
      <Container className="pt-10 pb-24 md:pt-14 md:pb-32">
        <Breadcrumb
          items={[
            { label: t("breadcrumb.home"), href: "/" },
            { label: t("athletes.crumb") },
          ]}
        />

        <div className="mt-3 flex flex-col">
          <h1 className="font-display text-display-sm text-neutral-900">
            {t("athletes.title")}
          </h1>
          <p className="text-title-lg text-blue-900">{t("athletes.body")}</p>
        </div>

        {/* `Suspense` es requisito de Next: el listado lee la URL con
          `useSearchParams` y sin frontera el prerenderizado falla. */}
        <Suspense fallback={<div className="mt-8 h-64" />}>
          <AthletesBrowser />
        </Suspense>
      </Container>
    </div>
  );
};
