import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/UX-UI/Container";
import { ROUTES } from "@/config/routes";
import { FooterRidge } from "./FooterRidge";
import { FOOTER_COLUMNS, SOCIAL_LINKS } from "./footerNavigation";
import { getT } from "@/i18n/server";

/**
 * Pie del sitio: aliado estratégico (COC), columnas de enlaces
 * institucionales, redes y aviso de derechos.
 *
 * Server Component. Las columnas salen de `footerNavigation.ts`; los `href`, de `config/routes`.
 */
export const Footer = async () => {
  const t = await getT();

  return (
  // Una sola caja con fondo, y el remate como capa absoluta encima. Mientras
  // fueron hermanos en el flujo, entre los dos quedaba una hairline de la página
  // en cuanto las alturas no caían en píxel entero. Así no hay borde que casar.
  // El fondo tapa 2px de página arriba, donde arranca la capa clara: invisible.
  // `mt-4`: 16px de aire por encima, con el fondo de la página, separando el
  // remate de la sección anterior.
  <footer className="relative mt-4 bg-footer-surface text-white">
    <FooterRidge className="absolute inset-x-0 top-0" />

    {/* Deja libre el alto del remate. */}
    <div className="pt-26 md:pt-44">
      {/* El bloque logo + columnas se centra como conjunto en vez de estirarse:
          con `flex-1` en las columnas, el sobrante caía todo a la derecha y
          "Redes" quedaba a media pantalla del borde. */}
      <Container className="flex flex-col gap-12 pb-10 md:flex-row md:justify-center md:gap-16 md:pb-16">
        {/*
          Las dos versiones del logo apiladas: la blanca visible y la de color
          encima, que aparece al pasar el ratón. Se cruzan con `opacity`, no
          cambiando el `src`: así la de color ya está descargada cuando toca
          mostrarla y no hay parpadeo la primera vez.

          Solo la blanca lleva `alt` — la de color es la misma información, y
          anunciarla dos veces sobra.
        */}
        {/*
          El `::after` amplía 20px el área que dispara el hover sin tocar la
          maquetación: es absoluto, así que no ocupa espacio ni desplaza nada.
          Un `padding` mayor sí movería el logo respecto a las columnas.
        */}
        <div className="flex shrink-0 flex-col gap-2 self-start">
          <h2 className="text-xl leading-6 font-bold">{t("footer.ally")}</h2>
        <div className="group relative h-auto w-30 after:absolute after:-inset-5 after:content-['']">
          <Image
            src="/Media/Logos/colombia-olimpico-footer.svg"
            alt={t("footer.logo")}
            width={123}
            height={99}
            className="h-auto w-full transition-opacity duration-300 group-hover:opacity-0"
          />
          <Image
            src="/Media/Logos/colombia-olimpico-color.svg"
            alt=""
            aria-hidden
            width={123}
            height={99}
            className="absolute inset-0 h-auto w-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        </div>
        </div>

        <div className="flex flex-wrap gap-x-12 gap-y-10">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.titleKey} className="flex flex-col gap-2">
              <h2 className="text-xl leading-6 font-bold">{t(column.titleKey)}</h2>
              <ul className="flex flex-col">
                {column.links.map((id) => (
                  <li key={id}>
                    <Link
                      href={ROUTES[id].href}
                      className="inline-flex min-h-11 items-center text-sm leading-6 hover:underline"
                    >
                      {t(ROUTES[id].labelKey)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="flex flex-col gap-2">
            <h2 className="text-xl leading-6 font-bold">
              {t("footer.col.social")}
            </h2>
            <ul className="flex max-w-44 flex-wrap gap-1">
              {SOCIAL_LINKS.map(({ name, href, icon: Icon }) => (
                <li key={name}>
                  <Link
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    // El icono no lleva texto: el nombre de la red es el
                    // nombre accesible del enlace.
                    aria-label={`${name} (se abre en una pestaña nueva)`}
                    className="flex size-11 items-center justify-center hover:opacity-70"
                  >
                    <Icon className="size-4" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>

      <Container className="pb-10 text-center text-sm leading-6">
        {t("footer.copyright", { year: new Date().getFullYear() })}
      </Container>
    </div>
  </footer>
  );
};
