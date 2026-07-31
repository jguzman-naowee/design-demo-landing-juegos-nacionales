import type { Metadata } from "next";
import Image from "next/image";
import { Container } from "@/components/UX-UI/Container";

export const metadata: Metadata = {
  title: "Sitio temporalmente no disponible",
  robots: { index: false, follow: false },
};

/**
 * Pantalla de bloqueo. `src/proxy.ts` reescribe aquí cualquier ruta cuando la
 * config remota marca este ambiente como bloqueado.
 *
 * Es texto y no una imagen a pantalla completa —como en `landing-web-suid`—
 * porque no hay arte de bloqueo para este evento todavía y un texto se lee con
 * lector de pantalla, escala en cualquier viewport y no depende de un asset
 * externo. Cuando exista la pieza, se sustituye el cuerpo por un `<picture>`.
 *
 * No usa el layout con header y footer: durante el bloqueo no debe haber
 * navegación a nada.
 */
export default function BloqueoPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-footer-surface text-white">
      <Container className="flex max-w-xl flex-col items-center gap-8 text-center">
        <Image
          src="/Media/Logos/Juegos-deportivos-nacionales-paranacionales.png"
          alt="XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales"
          width={161}
          height={81}
          priority
          className="h-20 w-auto"
        />

        <div className="flex flex-col gap-4">
          <h1 className="font-display text-display-xs">
            Sitio temporalmente no disponible
          </h1>
          <p className="text-base leading-6 text-white/70">
            Estamos trabajando en el sitio de los Juegos. Vuelve a intentarlo en
            un rato.
          </p>
        </div>
      </Container>
    </main>
  );
}
