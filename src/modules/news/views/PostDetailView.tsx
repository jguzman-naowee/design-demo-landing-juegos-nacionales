import { AccessAside } from "@/components/layout/AccessAside";
import { Breadcrumb } from "@/components/UX-UI/Breadcrumb";
import { Container } from "@/components/UX-UI/Container";
import {
  ImageViewer,
  type ViewerImage,
} from "@/components/UX-UI/imageViewer/ImageViewer";
import { ZoomableImage } from "@/components/UX-UI/imageViewer/ZoomableImage";
import { collectUploads } from "@/components/UX-UI/lexical/collectUploads";
import { RichText } from "@/components/UX-UI/RichText";
import type { Post } from "@/content/types";
import { formatLongDate, truncate } from "@/lib/format";
import { postImageTransitionName } from "../transitions";
import { getT } from "@/i18n/server";

/** Largo máximo del título en las migas: más allá parte la línea. */
const BREADCRUMB_TITLE_MAX = 32;

/**
 * Detalle de una noticia.
 *
 * Server Component: no hay nada interactivo. La única animación es la de vista
 * compartida sobre la foto, que la resuelve el navegador.
 *
 * El cuerpo pasa por `RichText`, el único punto de renderizado de contenido
 * enriquecido del sitio — hoy pinta la variante `plain` de las fixtures y mañana
 * el árbol de Lexical del CMS, sin tocar esta vista.
 */
export const PostDetailView = async ({ post }: { post: Post }) => {
  const t = await getT();
  /**
   * Imágenes ampliables de la nota, en orden de lectura: primero la portada y
   * después las que el editor insertó en el cuerpo. Ese orden es el que
   * recorren las flechas del visor.
   */
  const bodyImages =
    post.content.format === "lexical" ? collectUploads(post.content.root) : [];

  const images: ViewerImage[] = [
    ...(post.hero
      ? [
          {
            url: post.hero.url,
            alt: post.hero.alt,
            caption: post.hero.caption,
            width: post.hero.width,
            height: post.hero.height,
          },
        ]
      : []),
    ...bodyImages,
  ];

  return (
    <ImageViewer images={images} label={`Imágenes de: ${post.title}`}>
      <Container className="flex gap-6 pt-14 pb-24 md:pt-22 md:pb-32">
        <article className="flex min-w-0 flex-1 flex-col gap-3">
          <Breadcrumb
            items={[
              { label: t("breadcrumb.home"), href: "/" },
              { label: t("page.news"), href: "/noticias" },
              { label: truncate(post.title, BREADCRUMB_TITLE_MAX) },
            ]}
          />

          <div className="flex flex-col pb-8">
            {/* `h1` de 28px: es el título de la página, aunque visualmente pese
                menos que el de un listado. La jerarquía la marca el nivel. */}
            <h1 className="text-[28px] leading-[34px] font-bold text-neutral-900">
              {post.title}
            </h1>
            <time
              dateTime={post.publishedAt}
              className="text-title-lg text-blue-900"
            >
              {formatLongDate(post.publishedAt, post.locale)}
            </time>
          </div>

          {post.hero && (
            <figure className="flex flex-col gap-8">
              <ZoomableImage
                index={0}
                src={post.hero.url}
                alt={post.hero.alt}
                fill
                priority
                sizes="(min-width: 1024px) 921px, 100vw"
                zoomLabel={`Ampliar: ${post.hero.alt}`}
                // La transición de vista compartida con el listado vive en el
                // marco, que es el elemento que persiste entre las dos páginas.
                style={{ viewTransitionName: postImageTransitionName(post.slug) }}
                frameClassName="relative block aspect-[921/483] w-full overflow-hidden rounded-control border border-dark-blue-100 bg-surface-muted"
              />

              {/* Autoría y pie de foto comparten sitio: los dos explican la
                  imagen. */}
              {(post.author || post.hero.caption) && (
                <figcaption className="text-sm leading-5 tracking-[0.25px] text-neutral-600">
                  {post.hero.caption ??
                    `Autoría: ${post.author?.role ? `${post.author.role} ` : ""}${post.author?.name}`}
                </figcaption>
              )}
            </figure>
          )}

          <RichText
            value={post.content}
            tone="strong"
            className="gap-6 py-8"
            // El cuerpo empieza donde termina la portada.
            imageIndexOffset={post.hero ? 1 : 0}
          />
        </article>

        <AccessAside />
      </Container>
    </ImageViewer>
  );
};
