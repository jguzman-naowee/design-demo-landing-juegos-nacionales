import Image from "next/image";
import { Container } from "@/components/UX-UI/Container";
import { getT } from "@/i18n/server";
import { PageHero } from "@/shared/components/PageHero";
import { MASCOTA } from "../data";
import { crumb, ROUTES } from "@/config/routes";

/**
 * «Conoce el personaje» (HU-CO-10). Sin `AccessAside`: se retiró a pedido de
 * diseño, así que la tarjeta ocupa el `Container` entero.
 */
export const MascotaView = async () => {
  const t = await getT();
  const title = t(ROUTES.mascot.labelKey);

  return (
    <>
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), { label: title }]}
        title={title}
        description={MASCOTA.tagline}
      />

      {/* `-mb-4` cancela el `mt-4` del `Footer`: la página cierra en gris y esos
          16px se leían como una franja blanca encima del pie. */}
      <section className="-mb-4 bg-surface-alt pt-10 pb-14 md:pt-14 md:pb-20">
        {/* Texto a la izquierda y Naki a la derecha; el `h2` cuelga del `h1` del hero. */}
        <Container>
          <article className="grid items-center gap-8 rounded-container border-0 bg-transparent p-0 sm:border sm:border-border-soft sm:bg-surface sm:p-7 md:p-12 lg:grid-cols-2 lg:gap-12">
            <div className="flex flex-col gap-5">
              <h2 className="text-[28px] leading-[34px] font-bold text-balance text-neutral-900">
                {MASCOTA.title}
              </h2>
              <div className="flex flex-col gap-4 text-base leading-7 text-neutral-600">
                {MASCOTA.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </div>

              <ul className="flex flex-wrap gap-2 pt-1">
                {MASCOTA.values.map((value) => (
                  <li
                    key={value}
                    className="inline-flex items-center rounded-full bg-brand-primary-50 px-4 py-1.5 text-sm font-semibold text-brand-primary"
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
              alt="Naki, el personaje oficial de los Juegos Córdoba–Sucre 2027: una garza Agamí con gorra, camiseta y tenis, que tensa un arco frente a una diana de tiro con arco."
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
