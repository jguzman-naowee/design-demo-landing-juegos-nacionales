"use client";

import Image from "next/image";
import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { MAIN_ACTION } from "@/components/layout/navigation";
import { SoloEn } from "@/shared/components/etapa/SoloEn";
import { routeHref } from "@/config/routes";
import { HERO_ETAPAS, type HeroEtapaAlts } from "./HeroCopy";
import { HeroMascot } from "./HeroMascot";

type Layer = {
  key: string;
  src: string;
  width: number;
  height: number;
  /** Posición y ancho en % del escenario 16:9 (2400×1350, la medida del arte original). */
  box: { left: number; top: number; width: number };
  /** Cuánto se mueve con el cursor: mayor = más cerca de quien mira. */
  depth: number;
  /** Retraso de la entrada, en segundos. */
  delay: number;
  entrance: "left" | "rise" | "pop";
  /** Duración del flotado en reposo; cada capa a su ritmo para que no se muevan a la vez. */
  float: number;
};

// El bloque de texto se diseñó en un lienzo 1920×1080 y se parte en tres capas; las cajas ya están en % del escenario.
const LAYERS: Layer[] = [
  { key: "pajaro", src: "/images/hero/naki-home.webp", width: 900, height: 1104, box: { left: 14.15, top: 20, width: 40 }, depth: 20, delay: 0.25, entrance: "left", float: 5.5 },
  { key: "titulo", src: "/images/hero/titulo.webp", width: 1368, height: 212, box: { left: 44, top: 28.5, width: 35.9 }, depth: 12, delay: 0.55, entrance: "pop", float: 7 },
  { key: "deportes", src: "/images/hero/deportes.webp", width: 1105, height: 119, box: { left: 47.7, top: 38.9, width: 29 }, depth: 15, delay: 0.75, entrance: "rise", float: 6.2 },
  { key: "subtitulo", src: "/images/hero/subtitulo.webp", width: 1150, height: 344, box: { left: 47, top: 46.2, width: 30.2 }, depth: 9, delay: 0.95, entrance: "rise", float: 8 },
];

const pieceTiming = (l: Layer) =>
  ({ "--delay": `${l.delay}s`, "--float": `${l.float}s` }) as CSSProperties;

/** «Inscríbe aquí» lleva al mismo login del evento que el botón del header. */
const LinkIf = ({ href, children }: { href?: string; children: ReactNode }) =>
  href ? (
    <a
      href={href}
      className="pointer-events-auto relative block cursor-pointer rounded-2xl transition-transform after:absolute after:-inset-y-2.5 after:inset-x-0 after:content-[''] duration-500 ease-out hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
    >
      {children}
    </a>
  ) : (
    children
  );

type HeroLayersProps = {
  /** Descripciones de las capas con texto; el fondo es decorativo. */
  alts: Record<"titulo" | "deportes" | "subtitulo", string>;
  /** Descripciones de cada pieza por etapa; con `sin-contenido` se queda el arte original. */
  etapaAlts: HeroEtapaAlts;
  /** Nombre accesible del botón de la mascota. */
  mascotLabel: string;
  children?: ReactNode;
};

/**
 * Portada por capas (fondo, mascota y tres piezas de texto) con entrada
 * escalonada, flotado en reposo y parallax con el cursor.
 *
 * El escenario replica el `object-cover` + `object-[50%_35%]` de la imagen que
 * reemplaza, así el recorte es el mismo en cada breakpoint.
 */
export const HeroLayers = ({ alts, etapaAlts, mascotLabel, children }: HeroLayersProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Sin cursor fino (táctil) o con movimiento reducido no hay parallax.
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || calm.matches) return;

    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;

    const tick = () => {
      now.x += (target.x - now.x) * 0.035;
      now.y += (target.y - now.y) * 0.035;
      el.style.setProperty("--mx", now.x.toFixed(4));
      el.style.setProperty("--my", now.y.toFixed(4));
      const idle = Math.abs(target.x - now.x) < 0.001 && Math.abs(target.y - now.y) < 0.001;
      frame = idle ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      kick();
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      kick();
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className="hero-layers absolute inset-0">
      <div className="hero-parallax hero-bg absolute inset-0" style={{ "--d": 10 } as CSSProperties}>
        <Image
          src="/images/hero/fondo.webp"
          alt=""
          fill
          priority
          quality={90}
          sizes="100vw"
          className="object-cover object-[50%_35%]"
        />
      </div>

      {/* Cinta de banderas por detrás de la mascota y del texto, sobre el fondo. */}
      {children}

      <div className="hero-stage">
        {LAYERS.map((l) => (
          <div
            key={l.key}
            className={cn("hero-parallax absolute", l.key === "pajaro" && "hero-mascot-low")}
            style={
              {
                left: `${l.box.left}%`,
                top: `${l.box.top}%`,
                width: `${l.box.width}%`,
                "--d": l.depth,
              } as CSSProperties
            }
          >
            {l.key === "pajaro" ? (
              <HeroMascot
                label={mascotLabel}
                className={cn("hero-piece", `hero-in-${l.entrance}`)}
                style={pieceTiming(l)}
              />
            ) : (
              <>
                <SoloEn etapas={["sin-contenido"]}>
                  <LinkIf href={l.key === "titulo" ? MAIN_ACTION.href : undefined}>
                    <Image
                      src={l.src}
                      alt={alts[l.key as keyof typeof alts]}
                      width={l.width}
                      height={l.height}
                      priority
                      quality={90}
                      sizes="(min-width: 1024px) 40vw, 80vw"
                      className={cn("hero-piece h-auto w-full", `hero-in-${l.entrance}`)}
                      style={pieceTiming(l)}
                    />
                  </LinkIf>
                </SoloEn>
                {HERO_ETAPAS.map((h) => {
                  // La pieza más ancha desborda su caja por igual a cada lado: mismo eje que el título.
                  const ancho = l.key === "subtitulo" ? h.subtituloAncho : l.width;
                  const escala = ancho / l.width;
                  const ensanche = escala === 1 ? {} : { width: `${escala * 100}%`, maxWidth: "none", marginLeft: `${(1 - escala) * 50}%` };
                  return (
                  <SoloEn key={h.etapa} etapas={[h.etapa]}>
                    <LinkIf href={l.key === "titulo" ? routeHref(h.to) : undefined}>
                      <Image
                        src={l.src.replace(".webp", `-${h.etapa}.webp`)}
                        alt={etapaAlts[h.etapa][l.key as keyof typeof alts]}
                        width={ancho}
                        height={l.height}
                        quality={90}
                        sizes="(min-width: 1024px) 40vw, 80vw"
                        className={cn("hero-piece h-auto w-full", `hero-in-${l.entrance}`)}
                        style={{ ...pieceTiming(l), ...ensanche }}
                      />
                    </LinkIf>
                  </SoloEn>
                  );
                })}
              </>
            )}
          </div>
        ))}
      </div>

    </div>
  );
};
