import { Button } from "@/components/UX-UI/Button";
import { Container } from "@/components/UX-UI/Container";
import { Paragraph } from "@/components/UX-UI/Paragraph";
import { Title } from "@/components/UX-UI/Title";
import { t } from "@/i18n/dictionary";

export default function NotFound() {
  return (
    <Container className="flex flex-col items-center gap-6 py-32 text-center">
      <p className="font-display text-6xl font-bold text-brand-primary-100">
        404
      </p>
      <Title as="h1" size="lg">
        {t("error.notFoundTitle")}
      </Title>
      <Paragraph tone="muted">{t("error.notFoundBody")}</Paragraph>
      <Button href="/">Ir al inicio</Button>
    </Container>
  );
}
