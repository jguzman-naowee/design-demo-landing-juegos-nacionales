import { ScanEye } from "lucide-react";
import { Button } from "@/components/UX-UI/Button";
import { Carousel } from "@/components/UX-UI/Carousel";
import { Container } from "@/components/UX-UI/Container";

/**
 * Número de huecos del carrusel mientras no haya medios reales.
 *
 * Provisional: cuando el CMS sirva la galería, esto pasa a
 * `content.listMedia(...)` y cada hueco a una `<Image>` con su `alt`. Se deja
 * como constante y no suelto en el JSX para que el reemplazo sea de una línea.
 */
const PLACEHOLDER_SLIDES = 8;

/**
 * Galería multimedia. Encabezado alineado a la izquierda con el CTA a la
 * derecha, y debajo un carrusel a sangre de tarjetas de 320×216.
 *
 * Las diapositivas de hoy son bloques grises: el mock existe para validar
 * medidas y comportamiento del scroll, no el contenido.
 */
export const GallerySection = () => (
  <section aria-labelledby="galeria" className="bg-surface py-16">
    <Container className="flex flex-wrap items-center justify-between gap-10">
      <div className="flex flex-col gap-4">
        <h2
          id="galeria"
          className="font-display text-display-xs text-neutral-900"
        >
          Galería multimedia
        </h2>
        <p className="text-base leading-6 text-neutral-600">
          Explora las imágenes durante las competencias.
        </p>
      </div>

      <Button
        href="/galeria"
        variant="success"
        size="lg"
        className="h-12 px-6 text-sm"
      >
        <ScanEye aria-hidden className="size-5" strokeWidth={1.3} />
        Ver más fotos
      </Button>
    </Container>

    {/* A sangre: el carrusel se corta contra el borde del viewport para que se
        vea que hay más contenido a los lados. */}
    <Carousel
      label="Galería de imágenes"
      className="mt-14"
      slides={Array.from({ length: PLACEHOLDER_SLIDES }, (_, index) => (
        <div
          key={index}
          className="h-54 w-80 rounded-control bg-surface-alt"
          role="img"
          aria-label={`Imagen de la galería ${index + 1} — pendiente de publicación`}
        />
      ))}
    />
  </section>
);
