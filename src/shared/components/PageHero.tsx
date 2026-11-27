import Image from "next/image";
import type { ReactNode } from "react";
import { HEADER_OVERLAP } from "@/components/UX-UI/Banner";
import { Breadcrumb, type BreadcrumbItem } from "@/components/UX-UI/Breadcrumb";
import { Container } from "@/components/UX-UI/Container";
import { cn } from "@/lib/utils";

/** Foto común de los encabezados: ya viene oscurecida y con el centro despejado. */
export const PAGE_HERO_IMAGE = "/images/banner-encabezado.png";

interface PageHeroProps {
  /** El último es la página actual (sin `href`). */
  crumbs: BreadcrumbItem[];
  /** Título; con `titleLight` es la parte en negrita. */
  title: string;
  /** Segunda parte del título, en peso ligero («Deportes y» + «manuales»). */
  titleLight?: string;
  description?: ReactNode;
  /** Fondo. Siempre decorativo: el texto del encabezado va en HTML. */
  image?: string;
  /** Datos extra bajo la bajada (ficha de deportista, prueba…). */
  children?: ReactNode;
  className?: string;
}

/**
 * Encabezado único de las páginas interiores: foto a sangre, migas, `h1` y
 * bajada en blanco abajo a la izquierda, alineados con el `Container`.
 */
export const PageHero = ({
  crumbs,
  title,
  titleLight,
  description,
  image = PAGE_HERO_IMAGE,
  children,
  className,
}: PageHeroProps) => (
  <header
    className={cn(
      "page-hero-fallback relative flex min-h-[272px] items-end overflow-hidden rounded-b-hero-sm pt-14 md:min-h-[285px] md:rounded-b-hero lg:min-h-[290px] lg:pt-16 xl:min-h-[301px] xl:pt-20",
      HEADER_OVERLAP,
      className,
    )}
  >
    {/* En móvil se ancla a la izquierda para que quede a la vista la escultura del salto. */}
    <Image
      src={image}
      alt=""
      fill
      preload
      sizes="100vw"
      className="object-cover object-[28%_50%] md:object-center"
    />
    <div aria-hidden className="page-hero-scrim absolute inset-0" />

    <Container className="relative flex flex-col gap-3.5 pb-5 md:gap-5 md:pb-6">
      <Breadcrumb items={crumbs} tone="inverse" />
      <h1 className="text-hero-sm tracking-[-0.01em] text-balance text-white md:text-hero">
        <span className="font-extrabold">{title}</span>
        {titleLight && (
          <>
            {" "}
            <span className="font-light">{titleLight}</span>
          </>
        )}
      </h1>
      {description && (
        <p className="max-w-160 text-base leading-normal text-pretty text-hero-ink md:max-w-4xl xl:max-w-5xl">
          {description}
        </p>
      )}
      {children}
    </Container>
  </header>
);
