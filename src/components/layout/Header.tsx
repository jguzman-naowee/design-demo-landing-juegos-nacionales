"use client";

import { Languages } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Container } from "@/components/UX-UI/Container";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { NavMenu } from "./NavMenu";

/**
 * Umbrales del estado compacto, con histéresis: se entra pasando `SHRINK_AT` y
 * no se sale hasta bajar de `EXPAND_AT`.
 *
 * La banda muerta es imprescindible: al encoger, la página pierde 60px de alto y
 * el navegador puede reajustar `scrollY`. Con un único umbral ese reajuste cruza
 * el límite en sentido contrario, el header se expande, la página vuelve a
 * crecer… y aparecen los saltos.
 *
 * El umbral son los 64px de la barra GOV.CO: el header encoge justo cuando esa
 * barra ha terminado de salir de pantalla, así el gesto coincide con algo que el
 * usuario ve pasar en vez de disparar en un punto arbitrario.
 */
const SHRINK_AT = 64;
const EXPAND_AT = 16;

/**
 * Curva y duración compartidas por el alto de la fila y la escala de los logos.
 * Tienen que ser las mismas: si difieren, los logos y su caja se desincronizan a
 * media transición y se nota como un resbalón.
 *
 * `cubic-bezier(0.32, 0.72, 0, 1)` arranca decidido y frena largo. En un header
 * fijo importa: el gesto tiene que leerse como respuesta al scroll, no como una
 * animación con vida propia.
 */
const EASE = "ease-[cubic-bezier(0.32,0.72,0,1)]";
const DURATION = "duration-500";

/**
 * Cabecera del sitio. Dos franjas, como en el diseño:
 *
 * 1. Barra GOV.CO (64px, `--color-dark-blue-500`): logo del Estado y control de
 *    idioma.
 * 2. Fila principal (132px, blanca, esquinas inferiores redondeadas): logos del
 *    evento, menú y acción principal.
 *
 * Queda fija y la fila principal encoge a 72px al bajar. Es Client Component
 * solo por ese listener de scroll; los enlaces vienen de `navigation.ts`, así
 * que no arrastra contenido al bundle.
 */
export const Header = () => {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    // `passive` porque nunca se llama a preventDefault: deja el scroll fluido.
    const onScroll = () =>
      setCompact((current) =>
        current ? window.scrollY > EXPAND_AT : window.scrollY > SHRINK_AT,
      );
    onScroll(); // El navegador puede restaurar el scroll antes de montar.
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header data-compact={compact || undefined} className="sticky top-0 z-40">
      {/* ── Barra GOV.CO ─────────────────────────────────────────────────── */}
      <div className="h-header-gov bg-dark-blue-500">
        <Container className="flex h-full items-center justify-between">
          <Link
            href="https://www.gov.co"
            aria-label="Portal del Estado colombiano GOV.CO"
          >
            <Image
              src="/Media/Logos/gov-co.png"
              alt="GOV.CO"
              width={208}
              height={64}
              priority
              className="h-8 w-auto"
            />
          </Link>

          {/*
            El cambio de idioma queda sin acción hasta que exista el segmento
            `[locale]` en `app/` (regla 5 de CLAUDE.md). Se deja el control
            montado para no rehacer el layout entonces.
          */}
          <button
            type="button"
            aria-label="Cambiar idioma"
            className="flex size-12 items-center justify-center rounded-control bg-glass-default text-white backdrop-blur-[8px] transition-colors duration-150 hover:bg-glass-default/60"
          >
            <Languages aria-hidden className="size-6" strokeWidth={1.3} />
          </button>
        </Container>
      </div>

      {/* ── Fila principal ───────────────────────────────────────────────── */}
      <div className="rounded-b-container bg-surface px-0 md:px-8">
        <Container
          className={cn(
            "flex items-center justify-between gap-8 transition-[height] md:px-10",
            DURATION,
            EASE,
            compact ? "h-header-compact" : "h-header-main",
          )}
        >
          {/*
            Los logos se reducen con `scale`, no con `height`: animar el alto de
            una imagen con `w-auto` recalcula su ancho en cada fotograma, y con
            él la posición de todo lo que va al lado. Con `scale` el hueco que
            ocupan no cambia y la transición la resuelve el compositor.
          */}
          <Link
            href="/"
            aria-label={`${siteConfig.name} — ir al inicio`}
            className={cn(
              "flex shrink-0 origin-left items-center gap-2",
              "transition-transform",
              DURATION,
              EASE,
              compact && "scale-[0.53]",
            )}
          >
            <Image
              src="/Media/Logos/Juegos-deportivos-nacionales-paranacionales.png"
              alt="XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales"
              width={161}
              height={81}
              priority
              className="h-[68px] w-auto"
            />
            <span aria-hidden className="h-8 w-px shrink-0 bg-dark-blue-100" />
            <Image
              src="/Media/Logos/olimpico-colombia.png"
              alt="Comité Olímpico Colombiano"
              width={173}
              height={143}
              priority
              className="h-[68px] w-auto"
            />
          </Link>

          <NavMenu label="Navegación principal" />
        </Container>
      </div>
    </header>
  );
};
