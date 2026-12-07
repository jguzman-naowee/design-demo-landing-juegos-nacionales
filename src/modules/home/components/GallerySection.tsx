import { ScanEye } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/UX-UI/Button";
import { Carousel } from "@/components/UX-UI/Carousel";
import { Container } from "@/components/UX-UI/Container";
import { content } from "@/content/services";
import { EmptyState } from "@/shared/components/EmptyState";
import { SoloEn } from "@/shared/components/etapa/SoloEn";
import { getT } from "@/i18n/server";

const CON_CONTENIDO = ["antes", "en-juego", "despues"] as const;

/** Fotos del carrusel. Las demás viven en `/galeria`. */
const SLIDE_LIMIT = 6;

/**
 * Galería multimedia. Encabezado alineado a la izquierda con el CTA a la
 * derecha, y debajo un carrusel a sangre de tarjetas de 320×216.
 *
 * Server Component: pide las fotos a la fuente de contenido activa (fixtures hoy,
 * CMS cuando exista) y no lleva nada al cliente más allá del propio carrusel.
 */
export const GallerySection = async () => {
  const t = await getT();
  const { items } = await content.listPhotos({ limit: SLIDE_LIMIT });

  return (
    <section aria-labelledby="galeria" className="bg-surface py-8">
      <Container className="flex flex-wrap items-center justify-between gap-10">
        <div className="flex flex-col gap-0">
          <h2
            id="galeria"
            className="text-xl leading-7 font-extrabold text-ink"
          >
            {t("home.gallery.title")}
          </h2>
          <p className="text-base leading-6 text-neutral-600">
            {t("home.gallery.body")}
          </p>
        </div>

        {/* Sin contenido cargado no hay más fotos a las que enviar. */}
        <SoloEn etapas={CON_CONTENIDO}>
          <Button
            href="/galeria"
            variant="success"
            size="lg"
            className="h-12 px-6 text-sm"
          >
            <ScanEye aria-hidden className="size-5" strokeWidth={1.3} />
            {t("home.gallery.cta")}
          </Button>
        </SoloEn>
      </Container>

      {/* Encabezado y cuerpo separados: sin fotos se conserva el título y solo se
          reemplaza esto. */}
      {items.length === 0 ? (
        <Container className="mt-14">
          <EmptyState message={t("home.gallery.empty")} />
        </Container>
      ) : (
        <>
          {/* Regla 6 del CLAUDE.md, con su excepción: en `sin-contenido` no hay fotos de relleno. */}
          <SoloEn etapas={["sin-contenido"]}>
            <Container className="mt-14">
              <EmptyState message={t("home.gallery.empty")} />
            </Container>
          </SoloEn>
          <SoloEn etapas={CON_CONTENIDO}>
            {/* A sangre: el carrusel se corta contra el borde del viewport para que se
               vea que hay más contenido a los lados. */}
            <Carousel
              aligned
              label={t("home.gallery.title")}
              className="mt-8"
              slides={items.map((photo, index) => (
                <div
                  key={photo.id}
                  className="relative h-54 w-80 overflow-hidden rounded-control bg-surface-muted"
                >
                  <Image
                    src={photo.media.url}
                    alt={photo.media.alt}
                    fill
                    // Las dos primeras entran en la primera pantalla del carrusel; el
                    // resto llega con el desplazamiento y puede diferirse.
                    priority={index < 2}
                    // Medida fija: la tarjeta mide 320px en todos los tamaños, así que
                    // no hay que declarar tramos. Sin esto `next/image` sirve la
                    // variante de ancho completo para cada tarjeta.
                    sizes="320px"
                    className="object-cover"
                  />
                </div>
              ))}
            />
          </SoloEn>
        </>
      )}
    </section>
  );
};
