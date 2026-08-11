/**
 * Forma de los nodos de Lexical que produce el editor por defecto de Payload.
 *
 * Se declara aquí y no en `content/dto` porque no es la forma de un endpoint:
 * es el formato del árbol de contenido, que sobrevive a cualquier cambio de
 * CMS. Lexical es de Meta y MIT — el CMS que lo administra es reemplazable, el
 * árbol no (CMS Central §7.5).
 */

/** Bits del campo `format` de un nodo de texto. Son máscaras, se combinan. */
export const TEXT_FORMAT = {
  bold: 1,
  italic: 2,
  strikethrough: 4,
  underline: 8,
  code: 16,
  subscript: 32,
  superscript: 64,
} as const;

export interface LexicalNode {
  type: string;
  version?: number;
  children?: LexicalNode[];
  /** En un nodo de texto es la máscara de estilos; en un bloque, la alineación. */
  format?: number | string;
  indent?: number;
  direction?: "ltr" | "rtl" | null;
  [key: string]: unknown;
}

export interface TextNode extends LexicalNode {
  type: "text";
  text: string;
  format: number;
}

export interface HeadingNode extends LexicalNode {
  type: "heading";
  tag: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
}

export interface ListNode extends LexicalNode {
  type: "list";
  tag: "ul" | "ol";
  listType?: "bullet" | "number" | "check";
}

export interface ListItemNode extends LexicalNode {
  type: "listitem";
  checked?: boolean;
  value?: number;
}

export interface LinkNode extends LexicalNode {
  type: "link" | "autolink";
  fields?: {
    url?: string | null;
    newTab?: boolean | null;
    linkType?: "custom" | "internal" | null;
    doc?: { value?: unknown; relationTo?: string } | null;
  } | null;
}

export interface UploadNode extends LexicalNode {
  type: "upload";
  relationTo?: string;
  value?: { url?: string; alt?: string; width?: number; height?: number } | string;
}

export const isTextNode = (node: LexicalNode): node is TextNode =>
  node.type === "text" && typeof node.text === "string";
