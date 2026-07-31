import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/content/types";
import { formatLongDate } from "@/lib/format";

interface NewsListCardProps {
  post: Post;
  /** Marca la primera tarjeta del listado para que su imagen sea el LCP. */
  priority?: boolean;
}

/**
 * Tarjeta del listado de noticias: imagen a la izquierda, fecha, título y
 * entradilla a la derecha.
 *
 * El enlace envuelve la tarjeta entera —no solo el título— porque el objetivo
 * táctil de un título de dos líneas en móvil es pequeño y toda la tarjeta se
 * percibe como pulsable. El título va dentro de un `<h3>` para que el listado
 * siga siendo navegable por encabezados.
 *
 * Los recortes de texto son `line-clamp` y no `truncate` en el servidor: así el
 * contenido completo llega al HTML —queda indexable y accesible— y solo se
 * recorta visualmente.
 */
export const NewsListCard = ({ post, priority }: NewsListCardProps) => (
  <article>
    <Link
      href={`/noticias/${post.slug}`}
      className="group flex flex-col gap-0 rounded-container border border-border-soft bg-surface-muted p-4 transition-colors hover:border-neutral-400 sm:flex-row sm:items-center"
    >
      <div className="relative aspect-[383/256] w-full shrink-0 overflow-hidden rounded-control bg-surface sm:aspect-auto sm:h-64 sm:w-[383px]">
        {post.hero ? (
          <Image
            src={post.hero.url}
            alt={post.hero.alt}
            fill
            priority={priority}
            sizes="(min-width: 640px) 383px, 100vw"
            className="object-cover"
          />
        ) : null}
      </div>

      <div className="flex flex-col gap-3 p-4 sm:px-8 sm:py-8">
        <time
          dateTime={post.publishedAt}
          className="text-base leading-6 text-neutral-600"
        >
          {formatLongDate(post.publishedAt, post.locale)}
        </time>

        <h3 className="line-clamp-3 text-xl leading-6 font-bold text-neutral-900 group-hover:underline">
          {post.title}
        </h3>

        <p className="line-clamp-3 text-base leading-6 tracking-[0.5px] text-neutral-900">
          {post.excerpt}
        </p>
      </div>
    </Link>
  </article>
);
