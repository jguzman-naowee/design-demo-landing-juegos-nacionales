"use client";

import { useSearchParams } from "next/navigation";
import { Tabs } from "@/components/UX-UI/Tabs";
import type { Photo, Taxonomy } from "@/content/types";
import { useT } from "@/i18n/LocaleProvider";
import { EmptyState } from "@/shared/components/EmptyState";
import { PhotoGrid } from "./PhotoGrid";

/**
 * Pestañas por álbum y rejilla, filtradas en el navegador.
 *
 * Esta copia no tiene servidor que recorte por `?album=`, así que se filtra aquí.
 * Cada álbum sin fotos muestra su estado vacío y conserva las pestañas.
 */
export const GalleryAlbums = ({ photos, albums }: { photos: Photo[]; albums: Taxonomy[] }) => {
  const t = useT();
  const raw = useSearchParams().get("album") ?? "";
  const albumSlug = albums.some((album) => album.slug === raw) ? raw : undefined;
  const visible = albumSlug ? photos.filter((photo) => photo.album?.slug === albumSlug) : photos;

  const tabs = [
    { label: t("gallery.allAlbums"), href: "/galeria", active: !albumSlug },
    ...albums.map((album) => ({
      label: album.name,
      href: `/galeria?album=${album.slug}`,
      active: album.slug === albumSlug,
    })),
  ];

  return (
    <>
      <Tabs items={tabs} label={t("gallery.albums")} />
      <div className="pt-8">
        {visible.length === 0 ? (
          <EmptyState message={albumSlug ? t("gallery.emptyAlbum") : t("gallery.empty")} />
        ) : (
          <PhotoGrid key={albumSlug ?? "all"} photos={visible} />
        )}
      </div>
    </>
  );
};
