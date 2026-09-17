import Image from "next/image";
import { Breadcrumb } from "@/components/UX-UI/Breadcrumb";
import { cn } from "@/lib/utils";
import { Container } from "@/components/UX-UI/Container";
import { getT } from "@/i18n/server";
import { DELEGATIONS } from "../data";

/**
 * Delegaciones participantes.
 *
 * Sigue la referencia que aprobó negocio —banda azul, el número de delegaciones
 * en grande y las banderas con su nombre debajo— pero en mosaico y no en
 * carrusel, a pedido expreso. Es la decisión correcta para este contenido: en
 * carrusel solo se ven ocho de las 34 y hay que arrastrar para buscar la propia,
 * sin saber cuánto falta; en mosaico están todas a la vez y encontrar una es
 * mirar, no navegar. Además evita el problema de accesibilidad del carrusel, que
 * esconde contenido tras un gesto.
 *
 * El número sale de la lista (`DELEGATIONS.length`) y no escrito a mano: si
 * mañana entra o sale una delegación, el contador no puede quedar mintiendo.
 *
 * Las banderas todavía no existen (ver `data.ts`). Hasta que lleguen, la ficha
 * pinta las iniciales en la misma caja que ocupará la bandera, para que la
 * retícula ya tenga su peso definitivo y cada ficha se distinga de la de al lado.
 */
export const DelegacionesView = async () => {
  const t = await getT();

  return (
    <>
      <Container className="pt-10 md:pt-14">
        <Breadcrumb
          items={[
            { label: t("breadcrumb.home"), href: "/" },
            { label: t("delegations.crumb") },
          ]}
        />
      </Container>

      {/* Sobre blanco. Sin `-mb-4`: ese truco cancelaba el `mt-4` del `Footer`
          porque la página cerraba en color y esos 16px de fondo se leían como
          una franja blanca cortándolo. Cerrando en blanco el margen vuelve a ser
          invisible, que es para lo que estaba pensado. */}
      <section className="mt-8 pb-16 md:mt-10 md:pb-24">
        {/* Rótulo entregado por diseño, centrado. Sustituye al contador que
            había aquí, que salía de `DELEGATIONS.length`.

            OJO: el número vive dentro de la imagen, así que ya no se deriva de
            `DELEGATIONS.length`. Hoy coinciden —34 y 34—, pero si entra o sale
            una delegación hay que reexportar el arte además de tocar la lista, o
            el rótulo y el mosaico se contradicen.

            Va dentro del `h1`: al retirarse el título en texto, este rótulo es
            el encabezado de la página, y una página sin `h1` deja sin punto de
            entrada a quien navega por encabezados. El nombre accesible sale del
            `alt`, que transcribe lo que dice el arte. */}
        <Container className="flex justify-center">
          <h1 className="flex w-full justify-center">
            <Image
              src="/images/titulo-delegaciones.png"
              alt="34 delegaciones participantes"
              width={1198}
              height={268}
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
            {DELEGATIONS.map((delegation) => {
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
                    {delegation.initials}
                    <Image
                      src={`/images/delegaciones/${delegation.slug}.png`}
                      alt=""
                      width={240}
                      height={160}
                      sizes="(min-width: 1024px) 180px, (min-width: 640px) 25vw, 45vw"
                      className="absolute inset-0 size-full bg-surface object-cover"
                    />
                  </span>

                  <span className="text-center text-xs leading-4 font-semibold tracking-label text-balance text-neutral-900 uppercase">
                    {delegation.name}
                  </span>
                </>
              );

              return (
                <li
                  key={delegation.slug}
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
                  <div className="flex flex-col items-center gap-2.5">
                    {ficha}
                  </div>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>
    </>
  );
};
