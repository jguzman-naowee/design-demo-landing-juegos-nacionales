import { AccessAside } from "@/components/layout/AccessAside";
import { Banner, INTERIOR_BANNER } from "@/components/UX-UI/Banner";
import { Container } from "@/components/UX-UI/Container";
import { Panel } from "@/components/UX-UI/Panel";
import { SegmentedControl } from "@/components/UX-UI/SegmentedControl";
import { Tabs } from "@/components/UX-UI/Tabs";
import { TextLink } from "@/components/UX-UI/TextLink";
import { content } from "@/content/services";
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
  // Solo se piden las preguntas si la sección las va a usar.
  const faqs = section === "pqrs" ? await content.listFaqs() : [];

  return (
    <>
      {/* Mismo tratamiento que la portada de la home: sube bajo el header para que
        su borde redondeado se recorte sobre la imagen, y de `md` en adelante el
        alto sale de la proporción del arte (1824×576) en vez de un número fijo. */}
      <Banner
        src="/images/banner-soporte-tecnico.png"
        alt=""
        label="Bienvenida al formulario de soporte"
        rounded
        priority
        className={INTERIOR_BANNER}
      />

      <Container className="flex gap-6 pt-14 pb-24 md:pt-22 md:pb-32">
        <div className="flex min-w-0 flex-1 flex-col gap-8">
          <SegmentedControl
            label="Secciones de soporte"
            items={SUPPORT_SECTIONS.map((item) => ({
              label: item.label,
              href: sectionHref(item.slug),
              active: item.slug === section,
              icon: item.icon,
            }))}
          />

          {section === DEFAULT_SUPPORT_SECTION ? (
            <>
              <Tabs
                label="Trámites de soporte técnico"
                items={SUPPORT_TABS.map((item) => ({
                  label: item.label,
                  href: tabHref(section, item.slug),
                  active: item.slug === tab,
                }))}
              />

              {tab === DEFAULT_SUPPORT_TAB ? (
                <>
                  <div className="flex flex-col gap-4 text-justify text-base leading-6 tracking-[0.5px] text-neutral-900">
                    <p>
                      Si encuentra algún inconveniente al acceder a la
                      plataforma o requiere asistencia técnica, por favor, no
                      dude en contactarnos a través del formulario
                      proporcionado. Nuestro equipo de soporte estará disponible
                      para atender sus solicitudes de lunes a sábado, en el
                      horario de 8:00 a.m. a 5:00 p.m.
                    </p>
                    <p>
                      Recuerda que en nuestros videotutoriales podrás encontrar
                      videos de apoyo para ayudarte en el proceso.{" "}
                      <TextLink href="/tutoriales" withArrow={false}>
                        Verlos aquí
                      </TextLink>
                    </p>
                    <p>
                      Por favor, asegúrese de completar todos los campos
                      obligatorios (*) en el formulario para que podamos
                      brindarle una asistencia oportuna y eficiente.
                    </p>
                  </div>

                  <Panel title="Datos personales del usuario">
                    <SupportRequestForm />
                  </Panel>
                </>
              ) : (
                <EmptyState message="La consulta de solicitudes estará disponible próximamente." />
              )}
            </>
          ) : section === "directorio" ? (
            <SupportDirectory />
          ) : (
            <div className="flex flex-col gap-8">
              <div className="flex flex-col">
                <h2 className="font-display text-display-sm text-neutral-900">
                  Preguntas frecuentes
                </h2>
                <p className="text-title-lg text-blue-900">
                  Aquí encontrarás respuestas a las dudas más comunes sobre la
                  inscripción, participación y desarrollo de los Juegos.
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
