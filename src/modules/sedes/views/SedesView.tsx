import Image from "next/image";
import { Breadcrumb } from "@/components/UX-UI/Breadcrumb";
import { cn } from "@/lib/utils";
import { mapLink } from "@/components/UX-UI/mapLink";
import { Container } from "@/components/UX-UI/Container";
import { getT } from "@/i18n/server";
import { VENUES } from "../data";

/**
 * Sedes de los Juegos.
 *
 * Misma pieza que «Delegaciones»: rótulo entregado por diseño como `h1` y un
 * mosaico de banderas con el nombre debajo. Son once nombres cortos y de un
 * vistazo se busca el propio, así que en cuadrícula y no en lista.
 *
 * Las once caben en una sola fila desde `lg`, así que aquí el mosaico no llega a
 * tener fila incompleta; el centrado por flex se conserva igual para que las dos
 * secciones se comporten igual cuando cambie el número.
 */
export const SedesView = async () => {
  const t = await getT();

  return (
    <>
      <Container className="pt-10 md:pt-14">
        <Breadcrumb
          items={[
            { label: t("breadcrumb.home"), href: "/" },
            { label: t("venues.crumb") },
          ]}
        />
      </Container>

      {/* Sobre blanco. Sin `-mb-4`: ese truco cancelaba el `mt-4` del `Footer`
          porque la página cerraba en color y esos 16px de fondo se leían como
          una franja blanca cortándolo. Cerrando en blanco el margen vuelve a ser
          invisible, que es para lo que estaba pensado. */}
      <section className="mt-8 pb-16 md:mt-10 md:pb-24">
        {/* Rótulo entregado por diseño, centrado. Sustituye al contador que
            había aquí, que salía de `VENUES.length`.

            OJO: el número vive dentro de la imagen, así que no se deriva de
            `VENUES.length`. Hoy coinciden —11 y 11—, pero si entra o sale una
            sede hay que reexportar el arte además de tocar la lista, o el rótulo
            y el mosaico se contradicen.

            Va dentro del `h1`: al retirarse el título en texto, este rótulo es
            el encabezado de la página, y una página sin `h1` deja sin punto de
            entrada a quien navega por encabezados. El nombre accesible sale del
            `alt`, que transcribe lo que dice el arte. */}
        <Container className="flex justify-center">
          <h1 className="flex w-full justify-center">
            <Image
              src="/images/titulo-sedes.png"
              alt="11 sedes participantes"
              width={987}
              height={331}
              sizes="(min-width: 768px) 520px, 90vw"
              priority
              className="h-auto w-full max-w-[520px]"
            />
          </h1>
        </Container>

        {/* `list-none`: es una lista de verdad —importa que el lector de pantalla
            anuncie cuántas son— pero sin viñetas. */}
        <Container className="mt-10">
          <ul className="flex list-none flex-wrap justify-center gap-x-6 gap-y-10">
            {VENUES.map((venue) => {
              const ficha = (
                <>
                  {/* La bandera llena el recuadro (`cover`). Las que entregó
                    negocio vienen en proporciones distintas —de 4:3 a 5:3—, así
                    que para cuadrarlas todas a 3:2 se recortan por el centro en
                    vez de dejar franjas vacías a los lados. El borde suave es lo
                    que separa una de la de al lado
                    cuando dos vecinas comparten color, y sobre todo lo que le da
                    canto a las que llevan blanco en el borde.

                    Las iniciales van detrás, no al lado: si un archivo falta o no
                    carga, la imagen no pinta nada —es decorativa— y lo que queda a
                    la vista es la abreviatura, no un hueco. Sin JavaScript.

                    Decorativa (`alt=""`): el nombre va debajo en texto, así que
                    describirla la anunciaría dos veces. */}
                  <span className="relative flex aspect-3/2 w-full items-center justify-center overflow-hidden rounded-control border border-border-soft bg-surface font-display text-base font-bold text-brand-primary">
                    {venue.initials}
                    <Image
                      src={`/images/sedes/${venue.slug}.png`}
                      alt=""
                      width={240}
                      height={160}
                      sizes="(min-width: 1024px) 180px, (min-width: 640px) 25vw, 45vw"
                      className="absolute inset-0 size-full bg-surface object-cover"
                    />
                  </span>

                  <span className="text-center text-xs leading-4 font-semibold tracking-label text-balance text-neutral-900 uppercase">
                    {venue.name}
                  </span>
                </>
              );

              return (
                <li
                  key={venue.slug}
                  className={cn(
                    "flex flex-none flex-col",
                    // El ancho de cada ficha se calcula como si fuera una retícula
                    // de N columnas: el total menos las (N-1) separaciones de 24px,
                    // repartido entre N. Es flex y no `grid` justamente para que una
                    // última fila incompleta quede centrada; `grid` la alinea
                    // siempre a la izquierda.
                    "basis-[calc((100%-24px)/2)]",
                    "sm:basis-[calc((100%-72px)/4)]",
                    "md:basis-[calc((100%-96px)/5)]",
                    "lg:basis-[calc((100%-168px)/8)]",
                  )}
                >
                  {/* Con ubicación conocida la ficha es un enlace al mapa; sin
                      ella se queda en texto. No se pinta un enlace muerto: un
                      control que parece pulsable y no lleva a nada es peor que
                      uno que no lo parece. */}
                  {venue.mapQuery ? (
                    <a
                      href={mapLink(venue.mapQuery)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={t("place.openMap", { place: venue.name })}
                      className="flex flex-col items-center gap-2.5 rounded-control outline-offset-4 transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                    >
                      {ficha}
                    </a>
                  ) : (
                    <div className="flex flex-col items-center gap-2.5">
                      {ficha}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Container>
      </section>
    </>
  );
};
