import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Container } from "@/components/UX-UI/Container";
import { getT } from "@/i18n/server";
import { EmptyState } from "@/shared/components/EmptyState";
import { SoloEn } from "@/shared/components/etapa/SoloEn";
import { PageHero } from "@/shared/components/PageHero";
import { DELEGATIONS } from "../data";
import { crumb, ROUTES, routeHref } from "@/config/routes";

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
  const title = t(ROUTES.delegations.labelKey);

  return (
    <>
      <PageHero
        crumbs={[crumb(t, "home", "nav.home"), { label: title }]}
        title={title}
        description={t("delegations.body")}
      />

      {/* Sobre blanco. Sin `-mb-4`: ese truco cancelaba el `mt-4` del `Footer`
          porque la página cerraba en color y esos 16px de fondo se leían como
          una franja blanca cortándolo. Cerrando en blanco el margen vuelve a ser
          invisible, que es para lo que estaba pensado. */}
      {/* Sin nada cargado se conserva el encabezado y el cuerpo es el estado vacío. */}
      <SoloEn etapas={["sin-contenido"]}>
        <Container className="pt-10 pb-16 md:pt-14 md:pb-24">
          <EmptyState message={t("delegations.noneLoaded")} />
        </Container>
      </SoloEn>
      <section
        data-etapa-oculta="sin-contenido"
        className="pt-10 pb-16 md:pt-14 md:pb-24"
      >
        {/* El número sale de la lista: si cambia `DELEGATIONS`, el título no miente. */}
        <Container className="flex justify-center">
          <h2 className="text-3xl leading-9.5 tracking-tight text-brand-primary-dark">
            <span className="font-black">{DELEGATIONS.length}</span>{" "}
            <span className="font-light">{t("delegations.headingLight")}</span>
          </h2>
        </Container>

        {/* `list-none`: es una lista de verdad —importa que el lector de pantalla
            anuncie cuántas son— pero sin viñetas. */}
        <Container className="mt-10">
          <ul className="flex list-none flex-wrap justify-center gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10">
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
                      sizes="(min-width: 1024px) 180px, (min-width: 640px) 25vw, 30vw"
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
                    "basis-[calc((100%-12px)/2)]",
                    "min-[360px]:basis-[calc((100%-24px)/3)]",
                    "sm:basis-[calc((100%-72px)/4)]",
                    "md:basis-[calc((100%-96px)/5)]",
                    "lg:basis-[calc((100%-168px)/8)]",
                  )}
                >
                  {/* Cada delegación enlaza a su ficha (`/delegaciones/[slug]`). */}
                  <Link
                    href={`${routeHref("delegations")}/${delegation.slug}`}
                    className="flex flex-col items-center gap-2.5 rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 [&:hover_span:last-child]:underline"
                  >
                    {ficha}
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>
    </>
  );
};
