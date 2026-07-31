import { Container } from "@/components/UX-UI/Container";
import { Badge } from "@/components/UX-UI/Badge";
import { RichText } from "@/components/UX-UI/RichText";
import { Title } from "@/components/UX-UI/Title";
import { formatDate } from "@/lib/format";
import type { Post } from "@/content/types";
import Image from "next/image";

export const PostDetailView = ({ post }: { post: Post }) => (
  <article className="pb-20">
    {post.hero && (
      <div className="relative aspect-[21/9] w-full bg-surface-alt">
        <Image
          src={post.hero.url}
          alt={post.hero.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>
    )}

    <Container className="max-w-3xl pt-10">
      <div className="flex flex-wrap items-center gap-3">
        {post.category && <Badge tone="brand">{post.category.name}</Badge>}
        <time dateTime={post.publishedAt} className="text-sm text-ink-muted">
          {formatDate(post.publishedAt, post.locale)}
        </time>
      </div>

      <Title as="h1" size="lg" className="mt-4">
        {post.title}
      </Title>

      <p className="mt-4 text-lg text-ink-soft">{post.excerpt}</p>

      {post.author && (
        <p className="mt-6 text-sm text-ink-muted">
          Por <span className="font-semibold text-ink">{post.author.name}</span>
          {post.author.role && ` · ${post.author.role}`}
        </p>
      )}

      <div className="mt-8 border-t border-divider pt-8">
        <RichText value={post.content} />
      </div>

      {post.tags.length > 0 && (
        <ul className="mt-10 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <li key={tag.id}>
              <Badge>{tag.name}</Badge>
            </li>
          ))}
        </ul>
      )}
    </Container>
  </article>
);
