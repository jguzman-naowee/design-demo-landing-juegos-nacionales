"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useT } from "@/i18n/LocaleProvider";

const LIST = "/deportistas";

/**
 * Vuelve al listado en el mismo punto: la ficha llega con `?desde=` y la ruta del
 * listado con sus filtros y su página (`/deportistas?sexo=mujer&pg=2`).
 *
 * Solo se acepta una ruta de este mismo listado. `desde` viene de la URL y
 * cualquiera puede escribirlo: sin esta comprobación el enlace podría llevar a
 * otro sitio (`//otro.com`, `https:…`).
 */
export const BackLink = () => {
  const t = useT();
  const from = useSearchParams().get("desde") ?? "";
  const safe = from === LIST || from.startsWith(`${LIST}?`) ? from : LIST;

  return (
    <Link
      href={safe}
      aria-label={t("athletes.profile.back")}
      className="flex size-11 items-center justify-center rounded-full border border-border-soft bg-surface text-neutral-900 transition-all duration-150 hover:border-green-500 hover:bg-green-500 hover:text-white active:scale-95 motion-reduce:active:scale-100"
    >
      <ChevronLeft aria-hidden className="size-5" />
    </Link>
  );
};
