import { ArrowDown } from "lucide-react";
import { AccessAside } from "@/components/layout/AccessAside";
import { Button } from "@/components/UX-UI/Button";
import { Container } from "@/components/UX-UI/Container";
import { getT } from "@/i18n/server";
import { PageHero } from "@/shared/components/PageHero";
import { HISTORIA_INTRO } from "../data";
import { crumb, ROUTES } from "@/config/routes";

/**
 * El CTA es un ancla a `#edicion-2027`: `scroll-padding-top` de `globals.css`
 * hace que el salto respete el alto del header (anotación del documento).
 */
export const HistoriaHero = async () => {
  const t = await getT();
  const title = t(ROUTES.history.labelKey);

  return (
    <>
    <PageHero
      crumbs={[crumb(t, "home", "nav.home"), { label: title }]}
      title={title}
      description={HISTORIA_INTRO.lead}
    />
    <section className="bg-surface pt-10 pb-10 md:pt-14 md:pb-14">
      <Container className="flex gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <h2 className="text-[28px] leading-[34px] font-bold text-balance text-neutral-900">
            {HISTORIA_INTRO.title}
          </h2>

          <div className="mt-1 flex max-w-prose flex-col gap-4 text-base leading-7 text-neutral-600">
            {HISTORIA_INTRO.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>

          {/* Salto a la edición 2027 (anotación del documento): botón estándar
              del sitio (Button/success = verde, blanco, pill) con la flecha, y la
              frase de sede al lado. */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Button
              href={`#${HISTORIA_INTRO.seatAnchor}`}
              variant="success"
              size="lg"
              className="group shrink-0"
            >
              {HISTORIA_INTRO.seatCtaLabel}
              <ArrowDown
                aria-hidden
                className="size-5 transition-transform duration-200 group-hover:translate-y-0.5"
              />
            </Button>
            <p className="max-w-xl text-sm leading-6 text-pretty text-neutral-600">
              {HISTORIA_INTRO.seatSentence}
            </p>
          </div>
        </div>

        {/* Accesos destacados: chrome del sitio, oculto en móvil/tablet. */}
        <AccessAside className="mt-0" />
      </Container>
    </section>
    </>
  );
};
