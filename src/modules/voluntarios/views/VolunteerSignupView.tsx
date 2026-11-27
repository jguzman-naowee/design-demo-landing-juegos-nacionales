import { AccessAside } from "@/components/layout/AccessAside";
import { Container } from "@/components/UX-UI/Container";
import { Panel } from "@/components/UX-UI/Panel";
import { crumb, ROUTES } from "@/config/routes";
import { getT } from "@/i18n/server";
import { PageHero } from "@/shared/components/PageHero";
import { VolunteerForm } from "../components/VolunteerForm";
import { VOLUNTARIOS } from "../data";

/** Inscripción de voluntarios: misma estructura que el formulario de soporte. */
export const VolunteerSignupView = async () => {
  const t = await getT();
  const title = t(ROUTES.volunteerSignup.labelKey);

  return (
    <>
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), crumb(t, "volunteers"), { label: title }]}
        title={title}
        description={VOLUNTARIOS.tagline}
      />

      <Container className="flex gap-6 pt-10 pb-24 md:pt-14 md:pb-32">
        <div className="flex min-w-0 flex-1 flex-col gap-8">
          <div className="flex max-w-prose flex-col gap-4 text-base leading-6 tracking-[0.5px] text-neutral-900">
            <p>
              Completa el formulario para postularte como voluntario de los Juegos. Te contactaremos por correo
              con la fecha de la formación virtual y, después, con tu sede y turnos.
            </p>
            <p>
              Los campos marcados con <span className="text-accent-red">*</span> son obligatorios.
            </p>
          </div>

          <Panel title="Formulario de inscripción">
            <VolunteerForm />
          </Panel>
        </div>

        <AccessAside className="mt-0" />
      </Container>
    </>
  );
};
