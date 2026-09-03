import Image from "next/image";
import { Container } from "@/components/UX-UI/Container";
import { Title } from "@/components/UX-UI/Title";
import { EDICION_2027 } from "../data";

/**
 * Cierre de la página: la edición 2027 y la mascota Naki.
 *
 * Lleva `id="edicion-2027"`, destino del enlace ancla del hero. Es la sección con
 * más peso visual de la página (la mascota manda), de ahí el banner a lo ancho y
 * la tarjeta única con Naki a tamaño grande.
 */
export const Cierre2027 = () => (
  <section id="edicion-2027">
    {/* ── Encabezado ─────────────────────────────────────────────────────── */}
    <div className="bg-surface py-14 md:py-20">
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
            alt="Falta 1 año para los Juegos Córdoba–Sucre 2027. Naki, la mascota oficial, posa junto a un monumento de músicos y una bailarina, sobre los escudos del Ministerio del Deporte, las gobernaciones de Córdoba y Sucre y las alcaldías de Montería y Sincelejo."
            fill
            sizes="(min-width: 1240px) 1240px, 100vw"
            quality={90}
            className="object-cover"
          />
        </div>
      </Container>
    </div>

    {/* ── Mascota ────────────────────────────────────────────────────────
        Una sola tarjeta: el texto a la izquierda y Naki a la derecha. Las cifras
        (72 propuestas, 20 ciudades) no van como bloque aparte porque ya se leen
        dentro del párrafo. */}
    {/* `-mb-4` cancela el `mt-4` del `Footer`. Ese margen deja 16px de aire con el
        fondo de la página antes del remate, y es invisible mientras la última
        sección sea blanca. Esta cierra en gris, así que el aire se leía como una
        franja blanca cortando el color justo encima del footer. */}
    <div className="-mb-4 bg-surface-alt py-14 md:py-20">
      <Container>
        <article className="grid items-center gap-8 rounded-container border border-border-soft bg-surface p-7 md:p-12 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col gap-5">
            <h3 className="font-display text-3xl font-bold text-balance text-green-500 md:text-4xl">
              {EDICION_2027.mascot.title}
            </h3>

            <div className="flex flex-col gap-4 text-base leading-7 text-neutral-600">
              {EDICION_2027.mascot.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>

            <ul className="flex flex-wrap gap-2 pt-1">
              {EDICION_2027.mascot.values.map((value) => (
                <li
                  key={value}
                  className="inline-flex items-center rounded-full bg-green-500 px-4 py-1.5 text-sm font-semibold text-white"
                >
                  {value}
                </li>
              ))}
            </ul>
          </div>

          {/* Naki, recortado con alfa: va sin marco ni fondo, sobre la tarjeta.

              Sobresale a propósito del blanco: `scale-110` lo agranda sin tocar
              la retícula (una transformación no ocupa espacio, así que la tarjeta
              no crece con él) y el margen negativo vertical recorta la caja que sí
              ocupa, de modo que el dibujo desborda por arriba y por abajo. Solo en
              vertical: desbordar a la derecha metería scroll horizontal cuando el
              contenedor va al borde de la ventana. Y solo desde `lg`: a 768px la
              retícula de dos columnas dejaba la columna de texto en 148px.

              `quality={90}` porque es línea negra fina sobre plano de color y a 75
              el reencodeado le deja halos en el contorno. */}
          <Image
            src="/images/naki-arquero.png"
            alt="Naki, la mascota oficial de los Juegos Córdoba–Sucre 2027: una garza Agamí con gorra, camiseta y tenis, que tensa un arco frente a una diana de tiro con arco."
            width={1343}
            height={1171}
            sizes="(min-width: 1024px) 640px, 85vw"
            quality={90}
            className="mx-auto h-auto w-full max-w-sm lg:-my-10 lg:max-w-none lg:scale-[1.19]"
          />
        </article>
      </Container>
    </div>
  </section>
);
