"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { LocaleSwitch } from "./LocaleSwitch";
import { MobileNav } from "./MobileNav";
import { NavMenu } from "./NavMenu";
import { useT } from "@/i18n/LocaleProvider";

/**
 * Márgenes laterales del header.
 *
 * El header es lo único del sitio que no pasa por `Container`: ocupa el ancho
 * completo del viewport en vez de alinear con la columna de contenido de
 * `--container-site`. Con el tope de 1240px, a partir de esa anchura los logos y
 * el control de idioma se juntaban en el centro y dejaban los bordes vacíos; el
 * idioma, además, tiene que quedar en la esquina.
 *
 * Por eso el padding crece por tramos en lugar de quedarse fijo: pegado al borde
 * en móvil y con aire en escritorio, sin que el contenido llegue a tocar el
 * canto de la pantalla.
 */
const GUTTER = "px-5 md:px-8 lg:px-12";

/**
 * Cabecera del sitio. Dos franjas, como en el diseño:
 *
 * 1. Barra GOV.CO (64px, `--color-dark-blue-500`): logo del Estado y control de
 *    idioma.
 * 2. Fila principal (102px, blanca, esquinas inferiores redondeadas): logos del
 *    evento, menú y acción principal.
 *
 * Con scroll la barra GOV.CO sale y la fila principal queda fija y se compacta de
 * 102 a 72px (DC-034, DC-035; antes de 2026-11 el alto no cambiaba). Ocupa el
 * ancho completo del viewport (ver
 * `GUTTER`), no la columna de `Container`. Sigue siendo Client Component por el
 * menú móvil y el control de idioma.
 */
export const Header = () => {
  const t = useT();
  const [menuOpen, setMenuOpen] = useState(false);
  /**
   * Si el panel del menú está plegado del todo, animación incluida.
   *
   * Es lo que decide el radio inferior de la fila, y no `menuOpen`: al cerrar, el
   * menú deja de estar abierto de inmediato pero el panel sigue plegándose, y con
   * el canto ya redondeado sus esquinas cuadradas asomaban por detrás. `MobileNav`
   * avisa cuando su transición termina de verdad.
   */
  const [menuFolded, setMenuFolded] = useState(true);

  // Estable: `MobileNav` la usa como dependencia del efecto que cierra al
  // navegar, y una función nueva en cada render lo dispararía en bucle.
  const onMenuOpenChange = useCallback((open: boolean) => {
    setMenuOpen(open);
    // Al abrir, el canto se allana ya: el panel aparece pegado a él.
    if (open) setMenuFolded(false);
  }, []);

  const onMenuFolded = useCallback(() => setMenuFolded(true), []);

  // Marca en <html> el scroll: sin sombra arriba del todo (DC-015) y fila compacta al bajar (DC-034).
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      root.toggleAttribute("data-scrolled", window.scrollY > 0);
      // Histéresis: al compactar la fila el documento encoge y sin margen parpadearía.
      const compact = root.hasAttribute("data-header-compact");
      if (!compact && window.scrollY > 96) root.setAttribute("data-header-compact", "");
      else if (compact && window.scrollY < 24) root.removeAttribute("data-header-compact");
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      window.removeEventListener("scroll", sync);
      root.removeAttribute("data-scrolled");
      root.removeAttribute("data-header-compact");
    };
  }, []);

  // `top` negativo: la barra GOV.CO sale con el scroll y la fila principal se queda fija (DC-035).
  return (
    <header
      data-site-chrome
      className="sticky top-[calc(var(--spacing-header-gov)*-1)] z-40"
    >
      {/* ── Barra GOV.CO ─────────────────────────────────────────────────── */}
      <div className="h-header-gov bg-dark-blue-500">
        <div className={cn("flex h-full items-center justify-between", GUTTER)}>
          <Link
            href="https://www.gov.co"
            aria-label={t("header.govCo")}
            // La franja mide 64px: el enlace ocupa 44 para que el toque no dependa del logo.
            className="flex min-h-11 items-center"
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

          <LocaleSwitch />
        </div>
      </div>

      {/* ── Fila principal ───────────────────────────────────────────────── */}
      {/*
        El radio inferior se suelta mientras el panel del menú móvil está a la
        vista: cuelga a ancho completo del canto de esta fila, y con las esquinas
        curvadas asomaban entre las dos piezas dos muescas del fondo de la página.

        La condición es `menuFolded` y no `!menuOpen`: el radio no vuelve hasta que
        el panel ha acabado de plegarse, o reaparece durante la animación de cierre
        y deja ver las esquinas cuadradas del panel por detrás.
      */}
      <div
        className={cn(
          "relative bg-chrome-surface [html[data-scrolled]:not([data-strip-stuck])_&]:shadow-[0_8px_16px_-8px_rgba(40,40,52,0.22)]",
          menuFolded && "rounded-b-container",
        )}
      >
        <div
          className={cn(
            "h-header-main flex items-center justify-between gap-4 transition-[height] duration-200 motion-reduce:transition-none xl:gap-8 [html[data-header-compact]_&]:h-[4.5rem]",
            GUTTER,
          )}
        >
          <Link
            href="/"
            aria-label={t("header.home", { site: siteConfig.name })}
            // A 375px tres logos a 52px empujaban el burger fuera de pantalla (el COC pasó al pie).
            className="flex min-w-0 shrink items-center gap-3 sm:gap-4"
          >
            <Image
              src="/Media/Logos/Juegos-deportivos-nacionales-paranacionales.png"
              alt="XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales"
              width={161}
              height={81}
              priority
              className="h-11 w-auto transition-[height] duration-200 motion-reduce:transition-none sm:h-[52px] lg:h-11 xl:h-[52px] [html[data-header-compact]_&]:h-9 sm:[html[data-header-compact]_&]:h-9 lg:[html[data-header-compact]_&]:h-9 xl:[html[data-header-compact]_&]:h-9"
            />
            <span aria-hidden className="h-6 w-px shrink-0 bg-dark-blue-100" />
            <Image
              src="/Media/Logos/deporte-ministerio.svg"
              alt="Ministerio del Deporte de Colombia"
              width={1009}
              height={838}
              priority
              className="h-11 w-auto transition-[height] duration-200 motion-reduce:transition-none sm:h-[52px] lg:h-11 xl:h-[52px] [html[data-header-compact]_&]:h-9 sm:[html[data-header-compact]_&]:h-9 lg:[html[data-header-compact]_&]:h-9 xl:[html[data-header-compact]_&]:h-9"
            />
          </Link>

          <NavMenu label={t("header.nav")} />
          <MobileNav
            open={menuOpen}
            onOpenChange={onMenuOpenChange}
            onFolded={onMenuFolded}
          />
        </div>
      </div>
    </header>
  );
};
