"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useT } from "@/i18n/LocaleProvider";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
// Si la navegación se cae (404, error de red), la barra no queda colgada para siempre.
const GIVE_UP_MS = 12_000;

const keyOf = (pathname: string, search: string) =>
  `${pathname.replace(/\/+$/, "") || "/"}${search}`;

/** Destino interno de un clic que Next resolverá como navegación del cliente, o null. */
const targetOf = (event: MouseEvent): string | null => {
  if (event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const anchor = (event.target as Element | null)?.closest?.("a[href]");
  if (!(anchor instanceof HTMLAnchorElement)) return null;
  if (anchor.target && anchor.target !== "_self") return null;
  if (anchor.hasAttribute("download")) return null;
  const url = new URL(anchor.href, location.href);
  if (url.origin !== location.origin) return null;
  const next = keyOf(url.pathname, url.search);
  // Un ancla dentro de la misma página no navega.
  if (next === keyOf(location.pathname, location.search)) return null;
  return keyOf(url.pathname.slice(BASE_PATH.length) || "/", url.search);
};

/**
 * Barra de carga arriba del todo mientras se resuelve una navegación. Las páginas
 * son dinámicas (cookie de idioma) y sin ella el clic no da señal hasta que llega
 * la vista nueva.
 */
export const NavigationProgress = () => {
  const t = useT();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const current = keyOf(pathname, search ? `?${search}` : "");
  const [target, setTarget] = useState<string | null>(null);
  const pending = target !== null && target !== current;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onClick = (event: MouseEvent) => {
      const next = targetOf(event);
      if (!next) return;
      setTarget(next);
      clearTimeout(timer);
      timer = setTimeout(() => setTarget(null), GIVE_UP_MS);
    };
    // Captura: el `Link` de Next cancela el clic en burbuja y lo ocultaría.
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimeout(timer);
    };
  }, []);

  return (
    <>
      <div
        aria-hidden
        data-pending={pending || undefined}
        className="nav-progress pointer-events-none fixed inset-x-0 top-0 z-[60] h-1"
      >
        <span className="block h-full bg-brand-primary" />
      </div>
      <span role="status" className="sr-only">
        {pending ? t("state.loading") : ""}
      </span>
    </>
  );
};
