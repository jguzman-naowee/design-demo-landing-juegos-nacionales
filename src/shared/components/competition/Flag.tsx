import Image from "next/image";

/** Bandera de la delegación; decorativa, el nombre ya va en texto al lado. Sin bandera no pinta nada. */
export const Flag = ({ url, width = 32 }: { url?: string; width?: number }) =>
  url ? (
    <Image
      src={url}
      alt=""
      width={width}
      height={Math.round(width * 0.68)}
      style={{ width, height: Math.round(width * 0.68) }}
      className="shrink-0 rounded-sm border border-border object-cover"
    />
  ) : null;
