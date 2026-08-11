"use client";

import { useEffect } from "react";
import { Button } from "@/components/UX-UI/Button";
import { Container } from "@/components/UX-UI/Container";
import { Paragraph } from "@/components/UX-UI/Paragraph";
import { Title } from "@/components/UX-UI/Title";
import { useT } from "@/i18n/LocaleProvider";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT();
  useEffect(() => {
    // TODO(F4): enviar a la herramienta de monitoreo que se defina.
    console.error(error);
  }, [error]);

  return (
    <Container className="flex flex-col items-center gap-6 py-32 text-center">
      <Title as="h1" size="lg">
        Algo salió mal
      </Title>
      <Paragraph tone="muted">{t("state.error")}</Paragraph>
      <Button onClick={reset}>{t("action.retry")}</Button>
    </Container>
  );
}
