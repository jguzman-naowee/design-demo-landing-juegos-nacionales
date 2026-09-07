import { Suspense } from "react";
import { AccessAside } from "@/components/layout/AccessAside";
import {
  Banner,
  INTERIOR_BANNER,
  MOBILE_ART_RATIO,
} from "@/components/UX-UI/Banner";
import { Container } from "@/components/UX-UI/Container";
import { Panel } from "@/components/UX-UI/Panel";
// `TextLink` vuelve con la remisión a videotutoriales.
import { content } from "@/content/services";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/shared/components/EmptyState";
import { FaqList } from "../components/FaqList";
import { SupportDirectory } from "../components/SupportDirectory";
import { SupportSections } from "../components/SupportSections";
import { SupportRequestForm } from "../components/SupportRequestForm";
import {
  DEFAULT_SUPPORT_SECTION,
  DEFAULT_SUPPORT_TAB,
  SUPPORT_SECTIONS,
  SUPPORT_TABS,
} from "../constants";
import { getT } from "@/i18n/server";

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

  return (
    <>
      {/* Mismo tratamiento que la portada de la home: sube bajo el header para que
        su borde redondeado se recorte sobre la imagen, y de `md` en adelante el
        alto sale de la proporción del arte (1824×576) en vez de un número fijo. */}
      <Banner
        src="/images/banner-soporte-tecnico-full.png"
        mobileArt={{
          src: "/images/banner-soporte-tecnico-responsive.png",
          width: 1290,
          height: 905,
        }}
        alt=""
        label={t("support.welcome")}
        rounded
        priority
        className={cn(INTERIOR_BANNER, MOBILE_ART_RATIO.support)}
      />

      <Container className="flex gap-6 pt-14 pb-24 md:pt-22 md:pb-32">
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
              directorio={<SupportDirectory />}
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

        <AccessAside />
      </Container>
    </>
  );
};
