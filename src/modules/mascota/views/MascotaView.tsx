import Image from "next/image";
import {
  Banner,
  INTERIOR_BANNER,
  MOBILE_ART_RATIO,
} from "@/components/UX-UI/Banner";
import { Breadcrumb } from "@/components/UX-UI/Breadcrumb";
import { Container } from "@/components/UX-UI/Container";
import { cn } from "@/lib/utils";
import { getT } from "@/i18n/server";
import { MASCOTA } from "../data";

/**
 * «Conoce a la mascota» (HU-CO-10).
 *
 * Patrón de página interior: portada a sangre + migas, `h1` de 28px y subtítulo
 * en `blue-900`.
 *
 * Sin la columna de accesos destacados (`AccessAside`) que sí llevan las demás
 * interiores: se retiró a pedido de diseño. Con ella se va también la retícula
 * de dos columnas del encabezado, que ya no reparte nada: el bloque de migas y
 * título ocupa el `Container` entero y queda a plomo con la tarjeta de abajo,
 * las dos en 1176px. El texto no necesita un ancho de lectura más corto —título
 * y subtítulo son de una línea— y ponérselo lo descuadraría de la tarjeta.
 */
export const MascotaView = async () => {
  const t = await getT();

  return (
    <>
      {/* Portada a sangre. El arte ya lleva quemado el rótulo «Conoce a la
          mascota», que es el nombre de la sección y ya está en HTML real —migas
          y título del documento—, así que la imagen es decorativa: con `alt` se
          anunciaría dos veces lo mismo. Mismo criterio que en historia.

          Sin arte propio para móvil: se recorta el panorámico. El rótulo va
          centrado, así que el recorte a 16/10 no lo toca. */}
      <Banner
        src="/images/banner-mascota.png"
        alt=""
        label="Conoce a la mascota"
        rounded
        priority
        quality={90}
        className={cn(INTERIOR_BANNER, MOBILE_ART_RATIO.wideFallback)}
      />

      {/* Encabezado y tarjeta comparten la franja gris, que arranca pegada al
          banner. Antes el encabezado iba en una banda blanca propia: entre la
          portada y la tarjeta se cruzaban tres fondos (foto → blanco → gris) y
          el título quedaba flotando en el del medio, sin pertenecer a ninguno de
          los dos bloques que separaba. En el gris queda apoyado sobre la tarjeta
          y los dos se leen como una sola pieza.

          `-mb-4` cancela el `mt-4` del `Footer`. Ese margen deja 16px de aire con
          el fondo de la página antes del remate, invisible mientras la última
          sección sea blanca. Esta cierra en gris, así que el aire se leía como
          una franja blanca cortando el color justo encima del footer. */}
      <section className="-mb-4 bg-surface-alt pt-8 pb-14 md:pt-10 md:pb-20">
        <Container className="flex flex-col gap-3">
          <Breadcrumb
            items={[
              { label: t("breadcrumb.home"), href: "/" },
              { label: t("page.mascot") },
            ]}
          />

          <div className="flex flex-col gap-1">
            <h1 className="text-[28px] leading-[34px] font-bold text-balance text-neutral-900">
              {MASCOTA.title}
            </h1>
            <p className="text-title-lg text-pretty text-blue-900">
              {MASCOTA.tagline}
            </p>
          </div>
        </Container>

        {/* La tarjeta que hasta ahora cerraba «Historia de los juegos»: el texto
            a la izquierda y Naki a la derecha. Pierde su `h3` —el `h1` de arriba
            ya lo dice— y con él se corrige de paso el salto de encabezados que
            tenía allí, donde iba de `h2` a `h3` sin nivel intermedio propio. */}
        <Container className="mt-7 md:mt-9">
          <article className="grid items-center gap-8 rounded-container border border-border-soft bg-surface p-7 md:p-12 lg:grid-cols-2 lg:gap-12">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-4 text-base leading-7 text-neutral-600">
                {MASCOTA.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </div>

              <ul className="flex flex-wrap gap-2 pt-1">
                {MASCOTA.values.map((value) => (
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
      </section>
    </>
  );
};
