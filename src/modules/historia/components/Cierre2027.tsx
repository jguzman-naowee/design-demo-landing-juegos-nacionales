import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/UX-UI/Button";
import { Container } from "@/components/UX-UI/Container";
import { Title } from "@/components/UX-UI/Title";
import { EDICION_2027 } from "../data";

/**
 * Cierre de la página: la edición 2027.
 *
 * Lleva `id="edicion-2027"`, destino del enlace ancla del hero.
 *
 * La tarjeta de Naki vivía aquí y se mudó a su propia sección (HU-CO-10). En su
 * lugar queda el enlace, no una copia del texto: la mascota se presentó junto
 * con la identidad de 2027, así que quitarla de golpe dejaba la historia
 * terminando en un banner sin decir quién es la garza que aparece en él.
 *
 * Con la tarjeta se fue también el `-mb-4` que llevaba aquel bloque: cancelaba
 * el `mt-4` del `Footer`, que solo se nota cuando la última sección cierra en
 * color. Esta cierra en blanco.
 */
export const Cierre2027 = () => (
  <section id="edicion-2027" className="bg-surface py-14 md:py-20">
    {/* Encabezado de sección con las piezas del sistema: `Title as="h2"` (el
        mismo componente que usan `Section` y el título de la línea del tiempo,
        24→36px). Antes iba suelto a `text-4xl md:text-6xl`: 60px contra los
        28px del h1 de la página, que dejaba la sección por encima del título
        del documento. */}
    <Container className="flex max-w-4xl flex-col items-start">
      <Title as="h2">{EDICION_2027.title}</Title>
      <p className="mt-3 text-title-lg text-pretty text-blue-900">
        {EDICION_2027.lead}
      </p>
    </Container>

    {/* Banner de la cuenta regresiva, a lo ancho de la columna y con las
        esquinas del sistema. La proporción del contenedor es la del archivo
        (1798×875), así que `cover` no recorta nada. `quality={90}` porque la
        pieza lleva texto y logotipos: a 75 el reencodeado los ablanda. */}
    <Container className="mt-10">
      <div className="relative aspect-[1798/875] w-full overflow-hidden rounded-container">
        <Image
          src="/images/banner-falta-1-ano.png"
          alt="Falta 1 año para los Juegos Córdoba–Sucre 2027. Naki, el personaje oficial, posa junto a un monumento de músicos y una bailarina, sobre los escudos del Ministerio del Deporte, las gobernaciones de Córdoba y Sucre y las alcaldías de Montería y Sincelejo."
          fill
          sizes="(min-width: 1240px) 1240px, 100vw"
          quality={90}
          className="object-cover"
        />
      </div>
    </Container>

    {/* Puente a la sección de la mascota. Mismo par botón + frase que el salto a
        la edición 2027 en el hero, para que se lean como la misma pieza. */}
    <Container className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3">
      <Button
        href={EDICION_2027.mascotLink.href}
        variant="success"
        size="lg"
        className="group shrink-0"
      >
        {EDICION_2027.mascotLink.label}
        <ArrowRight
          aria-hidden
          className="size-5 transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </Button>
      <p className="max-w-xl text-sm leading-6 text-pretty text-neutral-600">
        {EDICION_2027.mascotLink.sentence}
      </p>
    </Container>
  </section>
);
