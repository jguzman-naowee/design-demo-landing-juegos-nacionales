import { AccessAside } from "@/components/layout/AccessAside";
import {
  Banner,
  INTERIOR_BANNER,
  MOBILE_ART_RATIO,
} from "@/components/UX-UI/Banner";
import { Container } from "@/components/UX-UI/Container";
import { Panel } from "@/components/UX-UI/Panel";
import { SegmentedControl } from "@/components/UX-UI/SegmentedControl";
import { Tabs } from "@/components/UX-UI/Tabs";
// `TextLink` vuelve con la remisión a videotutoriales.
import { content } from "@/content/services";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/shared/components/EmptyState";
import { FaqList } from "../components/FaqList";
import { SupportDirectory } from "../components/SupportDirectory";
import { SupportRequestForm } from "../components/SupportRequestForm";
import {
  DEFAULT_SUPPORT_SECTION,
  DEFAULT_SUPPORT_TAB,
  SUPPORT_SECTIONS,
  SUPPORT_TABS,
} from "../constants";
import { getT } from "@/i18n/server";

export interface SupportViewProps {
  section: string;
  tab: string;
}

/** Construye la URL de una sección, omitiendo los valores por defecto. */
const sectionHref = (slug: string) =>
  slug === DEFAULT_SUPPORT_SECTION ? "/soporte" : `/soporte?seccion=${slug}`;

const tabHref = (section: string, slug: string) => {
  const params = new URLSearchParams();
  if (section !== DEFAULT_SUPPORT_SECTION) params.set("seccion", section);
  if (slug !== DEFAULT_SUPPORT_TAB) params.set("tab", slug);
  const query = params.toString();
  return query ? `/soporte?${query}` : "/soporte";
};

/**
 * Página de soporte.
 *
 * Server Component: el control segmentado y las pestañas son enlaces, y qué se
 * muestra lo decide la URL. Lo único con estado es el formulario.
 */
export const SupportView = async ({ section, tab }: SupportViewProps) => {
  const t = await getT();
  // Solo se piden las preguntas si la sección las va a usar.
  const faqs = section === "pqrs" ? await content.listFaqs() : [];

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
          <SegmentedControl
            label={t("support.sections")}
            items={SUPPORT_SECTIONS.map((item) => ({
              label: t(item.labelKey),
              href: sectionHref(item.slug),
              active: item.slug === section,
              icon: item.icon,
            }))}
          />

          {section === DEFAULT_SUPPORT_SECTION ? (
            <>
              <Tabs
                label={t("support.procedures")}
                items={SUPPORT_TABS.map((item) => ({
                  label: t(item.labelKey),
                  href: tabHref(section, item.slug),
                  active: item.slug === tab,
                }))}
              />

              {tab === DEFAULT_SUPPORT_TAB ? (
                <>
                  <div className="flex flex-col gap-4 text-justify text-base leading-6 tracking-[0.5px] text-neutral-900">
                    <p>{t("support.intro")}</p>
                    {/* Oculto a pedido de diseño (2026-08-10): la remisión a los
                        videotutoriales sale de esta pantalla.
                    <p>
                      {t("support.tutorials")}{" "}
                      <TextLink href="/tutoriales" withArrow={false}>
                        {t("support.tutorialsLink")}
                      </TextLink>
                    </p>
                    */}
                    <p>{t("support.requiredNote")}</p>
                  </div>

                  <Panel title={t("support.personalData")}>
                    <SupportRequestForm />
                  </Panel>
                </>
              ) : (
                <EmptyState message={t("support.requestsEmpty")} />
              )}
            </>
          ) : section === "directorio" ? (
            <SupportDirectory />
          ) : (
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
          )}
        </div>

        <AccessAside />
      </Container>
    </>
  );
};
