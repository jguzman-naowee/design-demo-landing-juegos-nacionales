import Image from "next/image";
import { TextLink } from "@/components/UX-UI/TextLink";
import type { Post } from "@/content/types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { getT } from "@/i18n/server";

interface NewsFeatureProps {
  post: Post;
  /** Lado en el que va la imagen. Las filas alternan. */
  imageSide?: "left" | "right";
}

/**
 * Nota destacada a media pantalla: imagen a sangre por un lado y texto por el
 * otro, alternando el lado en filas consecutivas.
 *
 * La imagen solo redondea sus esquinas interiores: las exteriores mueren contra
 * el borde del viewport, así que redondearlas dejaría un diente blanco.
 */
export const NewsFeature = async ({
  post,
  imageSide = "left",
}: NewsFeatureProps) => {
  const t = await getT();
  const dateline = [post.location, formatDate(post.publishedAt, post.locale)]
    .filter(Boolean)
    .join(", ");

  return (
    <article className="grid w-full items-center gap-6 md:grid-cols-2">
      <div
        className={cn(
          "relative h-64 w-full overflow-hidden md:h-[449px]",
          imageSide === "left"
            ? "rounded-r-container"
            : "rounded-l-container md:order-2",
        )}
      >
        {post.hero ? (
          <Image
            src={post.hero.url}
            alt={post.hero.alt}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          // Sin imagen la fila sigue siendo válida: se cae al fondo neutro.
          <div className="size-full bg-surface-alt" />
        )}
      </div>

      <div
        className={cn(
          "flex items-center px-5",
          imageSide === "left"
            ? "md:pr-8 lg:pr-16"
            : "md:order-1 md:pl-10 lg:pl-[156px]",
        )}
      >
        <div className="flex w-full max-w-[456px] flex-col gap-10">
          <div className="flex flex-col gap-5">
            {dateline ? (
              <p className="text-base leading-6 text-neutral-400">{dateline}</p>
            ) : null}

            <div className="flex flex-col gap-2">
              <h3 className="line-clamp-3 font-display text-2xl lg:line-clamp-none leading-7 font-bold text-neutral-900">
                {post.title}
              </h3>
              <p className="line-clamp-4 text-base leading-6 text-neutral-600">
                {post.excerpt}
              </p>
            </div>
          </div>

          <TextLink href={`/noticias/${post.slug}`}>
            {t("action.readMore")}
          </TextLink>
        </div>
      </div>
    </article>
  );
};
