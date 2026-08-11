import Image from "next/image";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ZoomableImage } from "../imageViewer/ZoomableImage";
import { Paragraph } from "../Paragraph";
import { Title } from "../Title";
import { uploadToImage } from "./collectUploads";
import {
  TEXT_FORMAT,
  isTextNode,
  type HeadingNode,
  type LexicalNode,
  type LinkNode,
  type ListNode,
  type ListItemNode,
  type TextNode,
  type UploadNode,
} from "./nodes";

/**
 * Serializer de Lexical → React.
 *
 * Es el reemplazo temporal del que traerá `@naowee-tech/cms-client` en F3
 * (condición 6). Cuando ese paquete exista, este archivo se borra y `RichText`
 * llama al serializer publicado; nada más cambia, porque el único que importa
 * de aquí es `RichText`.
 *
 * Dos reglas que no se negocian:
 *  - **Cero `dangerouslySetInnerHTML`.** Cada tipo de nodo se mapea a un
 *    componente. Es el antídoto contra P2.
 *  - **El contenido no trae presentación.** Ningún estilo sale del árbol: las
 *    clases las pone esta landing. Un nodo desconocido no rompe la página, se
 *    ignora en silencio (y avisa por consola en desarrollo).
 */

interface RenderProps {
  tone: "default" | "strong";
  size: "sm" | "md" | "lg";
  /**
   * Reparte índices del visor a las imágenes del cuerpo, en orden de aparición.
   * Sin él, las imágenes se pintan pero no se pueden ampliar.
   */
  imageIndex?: { next: () => number };
}

/** `format` de bloque: alineación. Llega como string, no como máscara. */
const ALIGNMENT: Record<string, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
  justify: "text-justify",
};

const alignmentOf = (node: LexicalNode): string | undefined =>
  typeof node.format === "string" ? ALIGNMENT[node.format] : undefined;

/** Ancho de un nivel de sangría, en rem. */
const INDENT_STEP = 1.5;
/** Más allá de esto la línea deja de caber en móvil. */
const MAX_INDENT = 6;

/**
 * Sangría de un bloque. Lexical la cuenta en niveles, no en píxeles.
 *
 * Va como estilo y no como clase de Tailwind a propósito: el nivel se conoce
 * en tiempo de ejecución, y Tailwind solo genera las clases que ve escritas en
 * el código. Un `ms-${nivel}` compila sin quejarse y no aplica nada.
 */
const indentStyleOf = (node: LexicalNode) => {
  const level = node.indent ?? 0;
  if (level <= 0) return undefined;
  return {
    paddingInlineStart: `${Math.min(level, MAX_INDENT) * INDENT_STEP}rem`,
  };
};

const renderText = (node: TextNode, key: string): ReactNode => {
  const format = node.format ?? 0;
  let element: ReactNode = node.text;

  if (format & TEXT_FORMAT.code) {
    element = (
      <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[0.9em]">
        {element}
      </code>
    );
  }
  if (format & TEXT_FORMAT.bold) element = <strong>{element}</strong>;
  if (format & TEXT_FORMAT.italic) element = <em>{element}</em>;
  if (format & TEXT_FORMAT.underline) element = <u>{element}</u>;
  if (format & TEXT_FORMAT.strikethrough) element = <s>{element}</s>;
  if (format & TEXT_FORMAT.subscript) element = <sub>{element}</sub>;
  if (format & TEXT_FORMAT.superscript) element = <sup>{element}</sup>;

  return <span key={key}>{element}</span>;
};

const linkHref = (node: LinkNode): string | undefined => {
  const url = node.fields?.url;
  return typeof url === "string" && url.length > 0 ? url : undefined;
};

const FRAME =
  "relative block aspect-[16/9] w-full overflow-hidden rounded-control border border-dark-blue-100 bg-surface-muted";

const renderUpload = (
  node: UploadNode,
  props: RenderProps,
  key: string,
): ReactNode => {
  // Misma función que usa el recolector del visor: los índices no pueden
  // divergir entre lo que se pinta y lo que se puede ampliar.
  const media = uploadToImage(node);
  if (!media) return null;

  const index = props.imageIndex?.next();

  return (
    <figure key={key} className="my-2 flex flex-col gap-2">
      {index === undefined ? (
        <div className={FRAME}>
          <Image
            src={media.url}
            alt={media.alt}
            fill
            sizes="(min-width: 1024px) 921px, 100vw"
            className="object-cover"
          />
        </div>
      ) : (
        <ZoomableImage
          index={index}
          src={media.url}
          alt={media.alt}
          fill
          sizes="(min-width: 1024px) 921px, 100vw"
          frameClassName={FRAME}
          zoomLabel={media.alt ? `Ampliar: ${media.alt}` : "Ampliar imagen"}
        />
      )}

      {media.alt && (
        <figcaption className="text-sm leading-5 text-neutral-600">
          {media.alt}
        </figcaption>
      )}
    </figure>
  );
};

const renderChildren = (
  children: LexicalNode[] | undefined,
  props: RenderProps,
  prefix: string,
): ReactNode[] =>
  (children ?? [])
    .map((child, index) => renderNode(child, props, `${prefix}-${index}`))
    .filter(Boolean);

/** Contenido en línea: texto con formato, enlaces y saltos. */
const renderInline = (
  children: LexicalNode[] | undefined,
  props: RenderProps,
  prefix: string,
): ReactNode[] => renderChildren(children, props, prefix);

function renderNode(
  node: LexicalNode,
  props: RenderProps,
  key: string,
): ReactNode {
  if (isTextNode(node)) return renderText(node, key);

  switch (node.type) {
    case "paragraph": {
      const children = renderInline(node.children, props, key);
      // Lexical guarda los párrafos vacíos que el editor deja al pulsar Enter.
      // Pintarlos como <p> vacío abre huecos que el editor no quiso.
      if (!children.length) return null;
      return (
        <Paragraph
          key={key}
          tone={props.tone}
          size={props.size}
          className={alignmentOf(node)}
          style={indentStyleOf(node)}
        >
          {children}
        </Paragraph>
      );
    }

    case "heading": {
      const { tag } = node as HeadingNode;
      // El cuerpo de una nota vive bajo el `h1` de la página: un `h1` dentro del
      // contenido rompería la jerarquía del documento, así que se degrada.
      const level = tag === "h1" ? "h2" : tag;
      const semantic = (["h2", "h3", "h4"] as const).includes(
        level as "h2" | "h3" | "h4",
      )
        ? (level as "h2" | "h3" | "h4")
        : "h4";

      return (
        <Title
          key={key}
          as={semantic}
          size="sm"
          className={cn("mt-2", alignmentOf(node))}
        >
          {renderInline(node.children, props, key)}
        </Title>
      );
    }

    case "list": {
      const { tag, listType } = node as ListNode;
      const List = tag === "ol" ? "ol" : "ul";
      return (
        <List
          key={key}
          style={indentStyleOf(node)}
          className={cn(
            "flex flex-col gap-2 ps-6 text-ink-soft",
            listType === "check" && "list-none ps-0",
            listType !== "check" && (tag === "ol" ? "list-decimal" : "list-disc"),
          )}
        >
          {renderChildren(node.children, props, key)}
        </List>
      );
    }

    case "listitem": {
      const item = node as ListItemNode;
      const isCheck = typeof item.checked === "boolean";
      return (
        <li key={key} className={cn(isCheck && "flex items-start gap-2")}>
          {isCheck && (
            <input
              type="checkbox"
              checked={item.checked}
              readOnly
              // Es un estado del contenido, no un control: nadie lo puede tocar
              // y el lector de pantalla no debería ofrecerlo como formulario.
              aria-hidden
              tabIndex={-1}
              className="mt-1.5 size-4 shrink-0"
            />
          )}
          <span>{renderChildren(node.children, props, key)}</span>
        </li>
      );
    }

    case "quote":
      return (
        <blockquote
          key={key}
          className="border-s-4 border-green-500 ps-4 text-ink-soft italic"
        >
          {renderChildren(node.children, props, key)}
        </blockquote>
      );

    case "link":
    case "autolink": {
      const href = linkHref(node as LinkNode);
      const children = renderInline(node.children, props, key);
      if (!href) return <span key={key}>{children}</span>;

      const external = (node as LinkNode).fields?.newTab === true;
      return (
        <NextLink
          key={key}
          href={href}
          {...(external
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          className="font-semibold text-green-500 underline underline-offset-2 hover:no-underline focus-visible:no-underline"
        >
          {children}
        </NextLink>
      );
    }

    case "linebreak":
      return <br key={key} />;

    case "horizontalrule":
      return <hr key={key} className="my-2 border-dark-blue-100" />;

    case "upload":
      return renderUpload(node as UploadNode, props, key);

    default:
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[Lexical] nodo sin serializer: "${node.type}"`);
      }
      // Muchos nodos desconocidos son contenedores: si tienen hijos, se
      // renderizan igual. Perder el envoltorio es mejor que perder el texto.
      return node.children?.length ? (
        <span key={key}>{renderChildren(node.children, props, key)}</span>
      ) : null;
  }
}

export const LexicalRenderer = ({
  root,
  tone,
  size,
  imageIndexOffset,
}: {
  root: unknown;
  tone: RenderProps["tone"];
  size: RenderProps["size"];
  /**
   * Posición de la primera imagen del cuerpo dentro del visor del artículo.
   * Sin este valor las imágenes se pintan, pero no se pueden ampliar.
   */
  imageIndexOffset?: number;
}): ReactNode => {
  const node = root as LexicalNode | undefined;
  if (!node?.children?.length) return null;

  let cursor = imageIndexOffset ?? 0;
  const imageIndex =
    imageIndexOffset === undefined ? undefined : { next: () => cursor++ };

  return <>{renderChildren(node.children, { tone, size, imageIndex }, "n")}</>;
};
