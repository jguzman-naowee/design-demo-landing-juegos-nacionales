import type { ViewerImage } from "../imageViewer/ImageViewer";
import type { LexicalNode, UploadNode } from "./nodes";

/**
 * Devuelve un nodo `upload` como imagen del visor, o nada si no es
 * renderizable.
 *
 * El serializer y este recolector **tienen que coincidir en qué cuenta como
 * imagen**: la posición en el visor es un índice, y basta con que uno de los
 * dos acepte un nodo que el otro descarta para que las flechas abran la imagen
 * equivocada. Por eso la decisión vive en una sola función que usan los dos.
 */
export const uploadToImage = (node: LexicalNode): ViewerImage | undefined => {
  if (node.type !== "upload") return undefined;

  const media = (node as UploadNode).value;
  // Un upload sin expandir es solo un id: no hay nada que ampliar.
  if (typeof media !== "object" || !media?.url) return undefined;

  return {
    url: media.url,
    alt: media.alt ?? "",
    width: media.width,
    height: media.height,
  };
};

/**
 * Recorre el árbol de Lexical y devuelve las imágenes del cuerpo, en el orden
 * en que aparecen en la nota. Mismo recorrido en profundidad que el serializer.
 */
export const collectUploads = (root: unknown): ViewerImage[] => {
  const images: ViewerImage[] = [];

  const walk = (node: LexicalNode) => {
    const image = uploadToImage(node);
    if (image) images.push(image);
    node.children?.forEach(walk);
  };

  const start = root as LexicalNode | undefined;
  start?.children?.forEach(walk);

  return images;
};
