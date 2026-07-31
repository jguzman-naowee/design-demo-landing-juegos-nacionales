import { AccessAside } from "@/components/layout/AccessAside";
import { Breadcrumb } from "@/components/UX-UI/Breadcrumb";
import { Container } from "@/components/UX-UI/Container";
import { Tabs } from "@/components/UX-UI/Tabs";
import { content } from "@/content/services";
import { EmptyState } from "@/shared/components/EmptyState";
import { PhotoGrid } from "../components/PhotoGrid";
import { PHOTOS_PER_PAGE } from "../constants";

/** Etiqueta de la pestaña que no filtra por álbum. */
const ALL_TAB = "General";

export interface GalleryFilters {
  /** Slug del álbum activo. Sin valor, todas las fotos. */
  albumSlug?: string;
}

/**
 * Galería de fotos.
 *
 * Server Component: las pestañas son enlaces y el filtro viaja en la URL, así que
 * no hay estado de cliente ni JavaScript de datos. Cada álbum es una URL propia,
 * compartible e indexable.
 */
export const GalleryView = async ({ albumSlug }: GalleryFilters) => {
  const [result, albums] = await Promise.all([
    content.listPhotos({ limit: PHOTOS_PER_PAGE, albumSlug }),
    content.listPhotoAlbums(),
  ]);

  const tabs = [
    { label: ALL_TAB, href: "/galeria", active: !albumSlug },
    ...albums.map((album) => ({
      label: album.name,
      href: `/galeria?album=${album.slug}`,
      active: album.slug === albumSlug,
    })),
  ];

  return (
    <Container className="flex gap-6 pt-14 pb-24 md:pt-22 md:pb-32">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <Breadcrumb
          items={[{ label: "Home", href: "/" }, { label: "Galería de fotos" }]}
        />

        <h1 className="font-display text-display-sm text-neutral-900">
          Galería de fotos
        </h1>

        <Tabs items={tabs} label="Álbumes de la galería" className="mt-3" />

        {/* Encabezado y pestañas se conservan con la galería vacía: son la forma
            de volver a un álbum que sí tenga fotos. */}
        <div className="pt-8">
          {result.items.length === 0 ? (
            <EmptyState
              message={
                albumSlug
                  ? "Este álbum aún no tiene fotos."
                  : "Aún no hay fotos publicadas."
              }
            />
          ) : (
            <PhotoGrid
              initialPhotos={result.items}
              initialHasMore={result.page < result.totalPages}
              albumSlug={albumSlug}
            />
          )}
        </div>
      </div>

      <AccessAside />
    </Container>
  );
};
