import { ArrowDown } from "lucide-react";
import { AccessAside } from "@/components/layout/AccessAside";
import { Breadcrumb } from "@/components/UX-UI/Breadcrumb";
import { Button } from "@/components/UX-UI/Button";
import { Container } from "@/components/UX-UI/Container";
import { getT } from "@/i18n/server";
import { HISTORIA_INTRO } from "../data";

/**
 * Encabezado de la página de historia.
 *
 * Sigue el patrón de las páginas interiores del sitio (mismo que el detalle de
 * noticia): migas de pan, `h1` de 28px, subtítulo en `blue-900` y la columna de
 * accesos destacados (`AccessAside`) a la derecha. Debajo, el contexto de las dos
 * competencias y el enlace a la edición 2027.
 *
 * La frase de sede es un enlace ancla a `#edicion-2027`: con `scroll-behavior:
 * smooth` y `scroll-padding-top` ya definidos en `globals.css`, el salto respeta
 * el alto del header (anotación del documento).
 */
export const HistoriaHero = async () => {
  const t = await getT();

  return (
    <section className="bg-surface pt-14 pb-10 md:pt-22 md:pb-14">
      <Container className="flex gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <Breadcrumb
            items={[
              { label: t("breadcrumb.home"), href: "/" },
              { label: t("page.history") },
            ]}
          />

          {/* Encabezado al estilo interior: título de 28px + subtítulo. */}
          <div className="flex flex-col gap-1">
            <h1 className="text-[28px] leading-[34px] font-bold text-balance text-neutral-900">
              {HISTORIA_INTRO.title}
            </h1>
            <p className="text-title-lg text-pretty text-blue-900">
              {HISTORIA_INTRO.lead}
            </p>
          </div>

          <div className="mt-4 flex flex-col gap-4 text-base leading-7 text-neutral-600">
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

        {/* Accesos destacados: chrome del sitio, oculto en móvil/tablet.
            Se sube el arranque respecto al `mt-28` por defecto para alinearlo con
            el título en vez de con los párrafos. */}
        <AccessAside className="mt-0" />
      </Container>
    </section>
  );
};
