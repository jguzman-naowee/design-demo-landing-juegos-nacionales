import { Suspense } from "react";
import { AccessAside } from "@/components/layout/AccessAside";
import { Container } from "@/components/UX-UI/Container";
import { content } from "@/content/services";
import { EmptyState } from "@/shared/components/EmptyState";
import { PageHero } from "@/shared/components/PageHero";
import { SoloEn } from "@/shared/components/etapa/SoloEn";
import { GalleryAlbums } from "../components/GalleryAlbums";
import { getT } from "@/i18n/server";
import { crumb, ROUTES } from "@/config/routes";

/**
 * Galería de fotos.
 *
 * Server Component: las pestañas son enlaces y el filtro viaja en la URL, así que
 * no hay estado de cliente ni JavaScript de datos. Cada álbum es una URL propia,
 * compartible e indexable.
 */
export const GalleryView = async () => {
  const t = await getT();

  // Se piden todas: la copia estática filtra por álbum en el navegador.
  const [result, albums] = await Promise.all([
    content.listPhotos({ limit: 1000 }),
    content.listPhotoAlbums(),
  ]);

  const title = t(ROUTES.gallery.labelKey);

  return (
    <>
    <PageHero
      crumbs={[crumb(t, "home", "nav.home"), { label: title }]}
      title={title}
    />
    <Container className="flex gap-6 pt-10 pb-24 md:pt-14 md:pb-32">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        {/* Regla 6 del CLAUDE.md, con su excepción: en `sin-contenido` no hay fotos de relleno. */}
        <SoloEn etapas={["sin-contenido"]}>
          <EmptyState className="mt-8" message={t("gallery.empty")} />
        </SoloEn>
        <SoloEn etapas={["antes", "en-juego", "despues"]}>
          {/* `Suspense` es requisito de Next: `GalleryAlbums` lee la URL. */}
          <Suspense fallback={<div className="h-64" />}>
            <GalleryAlbums photos={result.items} albums={albums} />
          </Suspense>
        </SoloEn>
      </div>

      <AccessAside className="mt-0" />
    </Container>
    </>
  );
};
