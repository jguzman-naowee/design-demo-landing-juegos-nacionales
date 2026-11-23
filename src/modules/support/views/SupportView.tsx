import { Suspense } from "react";
import { AccessAside } from "@/components/layout/AccessAside";
import { Container } from "@/components/UX-UI/Container";
import { Panel } from "@/components/UX-UI/Panel";
// `TextLink` vuelve con la remisión a videotutoriales.
import { content } from "@/content/services";
import { EmptyState } from "@/shared/components/EmptyState";
import { PageHero } from "@/shared/components/PageHero";
import { FaqList } from "../components/FaqList";
import { SupportDirectory } from "../components/SupportDirectory";
import { SupportSections } from "../components/SupportSections";
import { SupportRequestForm } from "../components/SupportRequestForm";
import {
  DEFAULT_SUPPORT_SECTION,
  DEFAULT_SUPPORT_TAB,
  SHOW_DIRECTORY,
  SUPPORT_SECTIONS,
  SUPPORT_TABS,
} from "../constants";
import { getT } from "@/i18n/server";
import { crumb, ROUTES } from "@/config/routes";

/**
 * Página de soporte.
 *
 * Server Component: el control segmentado y las pestañas son enlaces, y qué se
 * muestra lo decide la URL. Lo único con estado es el formulario.
 */
export const SupportView = async () => {
  const t = await getT();
  // Se piden siempre: cuál se muestra lo decide el navegador, así que el HTML
  // tiene que traer las tres secciones ya pintadas.
  const faqs = await content.listFaqs();
  const title = t(ROUTES.support.labelKey);

  return (
    <>
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), { label: title }]}
        title={title}
        description={t("support.welcome")}
      />

      <Container className="flex gap-6 pt-10 pb-24 md:pt-14 md:pb-32">
        <div className="flex min-w-0 flex-1 flex-col gap-8">
          {/* `Suspense` es requisito de Next: `SupportSections` lee la URL
              con `useSearchParams`. */}
          <Suspense fallback={<div className="h-96" />}>
            <SupportSections
              tramites={
                <>
                  <div className="flex flex-col gap-4 text-justify text-base leading-6 tracking-[0.5px] text-neutral-900">
                    <p>{t("support.intro")}</p>
                    <p>{t("support.requiredNote")}</p>
                  </div>

                  <Panel title={t("support.personalData")}>
                    <SupportRequestForm />
                  </Panel>
                </>
              }
              tramitesVacio={<EmptyState message={t("support.requestsEmpty")} />}
              directorio={SHOW_DIRECTORY ? <SupportDirectory /> : null}
              preguntas={
                <div className="flex flex-col gap-8">
                  <div className="flex flex-col">
                    <h2 className="font-display text-display-sm text-neutral-900">
                      {t("support.faqTitle")}
                    </h2>
                    <p className="text-title-lg text-blue-900">
                      {t("support.faqBody")}
                    </p>
                  </div>

                  <FaqList faqs={faqs} />
                </div>
              }
            />
          </Suspense>
        </div>

        <AccessAside className="mt-0" />
      </Container>
    </>
  );
};
