import {
  Accessibility,
  BusFront,
  Flag,
  HandHelping,
  Handshake,
  Hotel,
  IdCard,
  Info,
  Megaphone,
  Package,
  Trophy,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { Accordion } from "@/components/UX-UI/Accordion";
import { Button } from "@/components/UX-UI/Button";
import { Container } from "@/components/UX-UI/Container";
import { MAIN_ACTION } from "@/components/layout/navigation";
import { crumb, ROUTES } from "@/config/routes";
import { getT } from "@/i18n/server";
import { type Etapa, hoyDeEtapa } from "@/modules/competition/etapa";
import { PageHero } from "@/shared/components/PageHero";
import { PorEtapa } from "@/shared/components/etapa/PorEtapa";
import { VolunteerPeriod } from "../components/VolunteerPeriod";
import { VOLUNTARIOS, VOLUNTEER_PERIOD } from "../data";

const ICONS: Record<(typeof VOLUNTARIOS.roles)[number]["icon"], LucideIcon> = {
  hotel: Hotel,
  bus: BusFront,
  trophy: Trophy,
  accessibility: Accessibility,
  flag: Flag,
  "id-card": IdCard,
  info: Info,
  package: Package,
  "hand-helping": HandHelping,
  handshake: Handshake,
  megaphone: Megaphone,
  utensils: Utensils,
};

// Una variante por estado de la insignia (próximamente o cerrada), con el «hoy» de cada etapa.
const periodState = (etapa: Etapa) => {
  const hoy = hoyDeEtapa(etapa);
  return hoy < VOLUNTEER_PERIOD.start ? "upcoming" : hoy > VOLUNTEER_PERIOD.end ? "closed" : "open";
};

const H2 = "text-[28px] leading-[34px] font-bold text-balance text-neutral-900";

export const VoluntariosView = async () => {
  const t = await getT();
  const title = t(ROUTES.volunteers.labelKey);
  const { intro, roles, requirements, steps, faq } = VOLUNTARIOS;

  return (
    <>
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), { label: title }]}
        title={title}
        description={VOLUNTARIOS.tagline}
      />

      <section className="py-10 md:py-14">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-12">
            <div className="flex flex-col gap-4">
              <h2 className={H2}>{intro.title}</h2>
              {intro.paragraphs.map((p) => (
                <p key={p.slice(0, 24)} className="max-w-prose text-base leading-7 text-neutral-600">
                  {p}
                </p>
              ))}
              <PorEtapa clave={periodState} vista={(etapa) => <VolunteerPeriod today={hoyDeEtapa(etapa)} />} />
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button href={ROUTES.volunteerSignup.href} variant="success" size="lg">
                  Quiero ser voluntario
                </Button>
                <Button href={MAIN_ACTION.href} variant="secondary" size="lg">
                  {t("volunteers.portal")}
                </Button>
              </div>
            </div>
            {/* Fila de número y rótulo en móvil: tres columnas no dan ancho a «3.000+» a 320px. */}
            <dl className="grid gap-3 sm:grid-cols-3">
              {intro.facts.map((fact) => (
                <div
                  key={fact.label}
                  className="flex items-baseline justify-between gap-3 rounded-container border border-border-soft bg-surface-alt px-4 py-3 sm:flex-col sm:items-center sm:justify-center sm:gap-1 sm:p-4 sm:text-center"
                >
                  <dt className="order-2 text-sm leading-5 text-neutral-600">{fact.label}</dt>
                  <dd className="order-1 text-[28px] leading-9 font-bold text-green-500">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      <section aria-labelledby="roles" className="bg-surface-alt py-10 md:py-14">
        <Container>
          <h2 id="roles" className={H2}>
            Áreas en las que puedes apoyar
          </h2>
          {/* Móvil: tarjeta horizontal (ícono a la izquierda); en columnas desde `sm`. */}
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {roles.map((role) => {
              const Icon = ICONS[role.icon];
              return (
                <li
                  key={role.id}
                  className="flex items-start gap-4 rounded-container border border-border-soft bg-surface p-5 sm:flex-col sm:gap-3 sm:p-6"
                >
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-500">
                    <Icon aria-hidden className="size-6" />
                  </span>
                  <div className="flex flex-col gap-1 sm:gap-3">
                    <h3 className="text-lg leading-6 font-bold text-neutral-900">{role.title}</h3>
                    <p className="text-base leading-6 text-neutral-600">{role.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <section className="py-10 md:py-14">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
            <div>
              <h2 className={H2}>Requisitos</h2>
              <ul className="mt-6 flex flex-col gap-3">
                {requirements.map((item) => (
                  <li key={item} className="flex gap-3 text-base leading-6 text-neutral-600">
                    <span aria-hidden className="mt-2 size-2 shrink-0 rounded-full bg-green-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className={H2}>Cómo inscribirte</h2>
              <ol className="mt-6 flex flex-col gap-5">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span
                      aria-hidden
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-green-500 font-bold text-white"
                    >
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="text-base leading-6 font-bold text-neutral-900">{step.title}</h3>
                      <p className="text-base leading-6 text-neutral-600">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Button href={ROUTES.volunteerSignup.href} variant="success" className="mt-6">
                Ir al formulario de inscripción
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {/* `-mb-4` cancela el `mt-4` del Footer, como en «Conoce el personaje». */}
      <section aria-labelledby="faq" className="-mb-4 bg-surface-alt pt-10 pb-14 md:pt-14 md:pb-20">
        <Container>
          <h2 id="faq" className={H2}>
            Preguntas frecuentes
          </h2>
          <Accordion
            name="voluntarios-faq"
            numbered
            className="mt-6"
            items={faq.map((item) => ({ ...item, content: <p>{item.content}</p> }))}
          />
        </Container>
      </section>
    </>
  );
};
