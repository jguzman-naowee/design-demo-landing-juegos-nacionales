import Link from "next/link";
import { Badge } from "@/components/UX-UI/Badge";
import { Card, CardBody, CardMedia } from "@/components/UX-UI/Card";
import { Title } from "@/components/UX-UI/Title";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Post } from "@/content/types";

interface PostCardProps {
  post: Post;
  layout?: "card" | "row";
  /** Marcar la primera tarjeta visible para que su imagen sea el LCP. */
  priority?: boolean;
}

export const PostCard = ({
  post,
  layout = "card",
  priority,
}: PostCardProps) => {
  const href = `/noticias/${post.slug}`;

  if (layout === "row") {
    return (
      <article className="flex gap-5 py-5">
        <CardMedia
          media={post.hero}
          sizes="160px"
          className="w-40 shrink-0 overflow-hidden rounded-xl"
        />
        <div className="flex flex-col gap-2">
          <PostMeta post={post} />
          <Title as="h3" size="sm">
            <Link href={href} className="hover:text-brand-primary">
              {post.title}
            </Link>
          </Title>
          <p className="line-clamp-2 text-sm text-ink-muted">{post.excerpt}</p>
        </div>
      </article>
    );
  }

  return (
    <Card interactive className="flex flex-col">
      <Link href={href} className="flex flex-1 flex-col">
        <CardMedia media={post.hero} priority={priority} />
        <CardBody className="flex-1">
          <PostMeta post={post} />
          <Title as="h3" size="sm" className={cn("line-clamp-2")}>
            {post.title}
          </Title>
          <p className="line-clamp-3 text-sm text-ink-muted">{post.excerpt}</p>
        </CardBody>
      </Link>
    </Card>
  );
};

const PostMeta = ({ post }: { post: Post }) => (
  <div className="flex flex-wrap items-center gap-3">
    {post.category && <Badge tone="brand">{post.category.name}</Badge>}
    <time dateTime={post.publishedAt} className="text-2xs text-ink-muted">
      {formatDate(post.publishedAt, post.locale)}
    </time>
  </div>
);
