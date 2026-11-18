import { Clock } from "lucide-react";
import { Button } from "@/components/UX-UI/Button";
import { Container } from "@/components/UX-UI/Container";
import { Paragraph } from "@/components/UX-UI/Paragraph";
import { getT } from "@/i18n/server";
import { PageHero } from "@/shared/components/PageHero";
import { crumb } from "@/config/routes";

interface ComingSoonViewProps {
  /** Nombre de la sección, el mismo del enlace que trajo hasta aquí. */
  section: string;
}

/**
 * Aviso de sección todavía no publicada.
 *
 * No es una página de error: la dirección es correcta y el enlace que trae hasta
 * aquí es del propio sitio. Lo que falta es el contenido, y eso se dice con el
 * nombre de la sección delante —quien pulsó "Cronograma" tiene que reconocer dónde
 * ha llegado— y con la salida a lo que sí está publicado.
 */
export const ComingSoonView = async ({ section }: ComingSoonViewProps) => {
  const t = await getT();

  return (
    <>
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), { label: section }]}
        title={section}
      />
      <Container className="flex flex-col items-center gap-6 py-16 text-center md:py-24">
        <span className="flex size-16 items-center justify-center rounded-full bg-brand-primary-50">
          <Clock
            aria-hidden
            className="size-8 text-brand-primary"
            strokeWidth={1.3}
          />
        </span>

        {/* El texto lleva la palabra: el aviso no puede depender del icono. */}
        <Paragraph tone="muted">{t("comingSoon.label")}</Paragraph>

        <Button href="/">{t("action.goHome")}</Button>
      </Container>
    </>
  );
};
