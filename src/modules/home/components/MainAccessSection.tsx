import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/UX-UI/Container";
import { ocultaAttrDeHref } from "@/components/layout/navigation";
import { ACCESSES } from "@/config/access";
import { getT } from "@/i18n/server";

// Foto de escenario bajo un degradado de marca: el texto blanco queda ≥5:1 en la franja inferior.
const TILES = [
  { photo: "/images/escenarios/prueba-estadio.jpg", base: "bg-brand-primary", fade: "from-brand-primary via-brand-primary/75 to-brand-primary/35" },
  { photo: "/images/escenarios/prueba-pergola.jpg", base: "bg-footer-link", fade: "from-footer-link via-footer-link/75 to-footer-link/35" },
  { photo: "/images/escenarios/prueba-cancha.jpg", base: "bg-accent-red-strong", fade: "from-accent-red-strong via-accent-red-strong/75 to-accent-red-strong/35" },
];

/** Accesos principales: tarjetas grandes con foto y degradado, sin título de sección. */
export const MainAccessSection = async () => {
  const t = await getT();

  return (
    <section aria-label={t("home.access.title")} className="bg-surface py-10">
      <Container>
        <ul className="flex flex-wrap justify-center gap-4">
          {ACCESSES.map(({ href, icon: Icon, labelKey }, i) => {
            const tile = TILES[i % TILES.length];
            return (
              <li key={href} data-etapa-oculta={ocultaAttrDeHref(href)} className="w-full md:w-[calc((100%-2rem)/3)]">
                <Link
                  href={href}
                  className={`group relative isolate flex min-h-48 flex-col justify-between overflow-hidden rounded-container p-6 text-white shadow-sm transition motion-safe:hover:-translate-y-1 hover:shadow-lg focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink md:min-h-56 ${tile.base}`}
                >
                  <Image
                    src={tile.photo}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="-z-20 object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                  />
                  <span aria-hidden className={`absolute inset-0 -z-10 bg-linear-to-t ${tile.fade}`} />
                  <span className="flex items-start justify-between">
                    <span className="flex size-14 items-center justify-center rounded-2xl bg-white/25 backdrop-blur-sm">
                      <Icon aria-hidden className="size-8" strokeWidth={1.75} />
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-7 transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"
                    />
                  </span>
                  <span className="font-display text-2xl leading-8 font-extrabold">{t(labelKey)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
};
