import Image from "next/image";
import Link from "next/link";
import { routeHref } from "@/config/routes";
import { DELEGATIONS } from "@/modules/delegaciones/data";

/**
 * Banderas de las 34 delegaciones pasando de derecha a izquierda por detrás de la
 * mascota, en el borde inferior. La lista va dos veces y con margen (no `gap`): así -50% es justo una vuelta.
 * Al pasar el cursor la cinta se detiene y la bandera crece con su nombre encima.
 * Cada bandera lleva al perfil de su delegación; fuera del tabulador porque se mueve (el menú ya llega).
 */
export const HeroFlagMarquee = () => (
  // `pt-10` deja sitio al tooltip dentro de la máscara, que recorta todo lo que sobresale.
  <div aria-hidden="true" className="hero-marquee pointer-events-none absolute inset-x-0 bottom-0 overflow-clip pt-10 pb-1 lg:bottom-[2%]">
    <div className="hero-marquee-track flex w-max pb-4">
      {[...DELEGATIONS, ...DELEGATIONS].map((d, i) => (
        <Link
          key={`${d.slug}-${i}`}
          href={`${routeHref("delegations")}/${d.slug}`}
          tabIndex={-1}
          className="group pointer-events-auto relative after:absolute after:inset-x-0 after:-top-3.5 after:bottom-0 after:content-[''] mr-3 block w-14 flex-none origin-bottom transition-[transform,margin] duration-300 ease-out hover:z-10 hover:mr-7 hover:ml-4 hover:scale-125 sm:mr-4 sm:w-20 sm:hover:mr-10 sm:hover:ml-6"
        >
          <span className="block overflow-hidden rounded-md shadow-lg ring-2 ring-white">
            <Image
              src={`/images/delegaciones/${d.slug}.png`}
              alt=""
              width={798}
              height={449}
              sizes="100px"
              className="block aspect-[798/449] h-auto w-full object-cover"
            />
          </span>
          <span className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md bg-ink px-2 py-0.5 text-xs font-semibold text-white opacity-0 shadow-md transition duration-150 group-hover:translate-y-0 group-hover:opacity-100">
            {d.name}
          </span>
        </Link>
      ))}
    </div>
  </div>
);
