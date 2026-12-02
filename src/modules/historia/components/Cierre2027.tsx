import Image from "next/image";
import { Button } from "@/components/UX-UI/Button";
import { Container } from "@/components/UX-UI/Container";
import { Title } from "@/components/UX-UI/Title";
import { EDICION_2027 } from "../data";

/**
 * Cierre de la página: la edición 2027. Lleva `id="edicion-2027"`.
 *
 * La mascota vive en su propia sección (HU-CO-10): aquí queda su foto y el
 * enlace, no una copia del texto.
 */
export const Cierre2027 = () => (
  <section id="edicion-2027" className="bg-surface py-14 md:py-20">
    {/* Foto cuadrada a la izquierda con la altura del bloque, del título al botón. */}
    <Container className="grid max-w-4xl items-start gap-8 md:grid-cols-[auto_1fr] md:items-stretch">
      <div className="relative aspect-square w-full max-w-64 overflow-hidden rounded-container bg-surface-muted md:h-full md:w-auto">
        <Image
          src="/images/naki-arquero.png"
          alt="Naki, el personaje oficial de los Juegos Córdoba–Sucre 2027: una garza Agamí con gorra, camiseta y tenis, que tensa un arco."
          fill
          sizes="256px"
          className="object-contain p-2"
        />
      </div>
      <div className="flex min-w-0 flex-col items-start">
        <Title as="h2">{EDICION_2027.title}</Title>
        <p className="mt-3 text-title-lg text-pretty text-blue-900">
          {EDICION_2027.lead}
        </p>
        <Button
          href={EDICION_2027.mascotLink.href}
          variant="success"
          size="lg"
          className="mt-10 shrink-0"
        >
          {EDICION_2027.mascotLink.label}
        </Button>
      </div>
    </Container>
  </section>
);
