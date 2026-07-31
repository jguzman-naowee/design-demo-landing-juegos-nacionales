import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/UX-UI/Container";
import { FooterRidge } from "./FooterRidge";
import { FOOTER_COLUMNS, SOCIAL_LINKS } from "./footerNavigation";

/**
 * Pie del sitio: logo del Comité Olímpico Colombiano, columnas de enlaces
 * institucionales, redes y aviso de derechos.
 *
 * Server Component. Los enlaces salen de `footerNavigation.ts`.
 */
export const Footer = () => (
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
      <Container className="flex flex-col gap-12 pb-10 md:flex-row md:gap-16 md:pb-16">
        <Image
          src="/Media/Logos/colombia-olimpico-footer.svg"
          alt="Comité Olímpico Colombiano"
          width={123}
          height={99}
          className="h-auto w-30 shrink-0 self-start"
        />

        <div className="flex flex-1 flex-wrap gap-x-12 gap-y-10">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title} className="flex flex-col gap-2">
              <h2 className="text-xl leading-6 font-bold">{column.title}</h2>
              <ul className="flex flex-col">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm leading-6 hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="flex flex-col gap-2">
            <h2 className="text-xl leading-6 font-bold">Redes</h2>
            <ul className="flex max-w-32 flex-wrap gap-4">
              {SOCIAL_LINKS.map(({ name, href, icon: Icon }) => (
                <li key={name}>
                  <Link
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    // El icono no lleva texto: el nombre de la red es el
                    // nombre accesible del enlace.
                    aria-label={`${name} (se abre en una pestaña nueva)`}
                    className="flex size-6 items-center justify-center hover:opacity-70"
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
        © {new Date().getFullYear()} Comité Olímpico Colombiano. Todos los
        derechos reservados.
      </Container>
    </div>
  </footer>
);
