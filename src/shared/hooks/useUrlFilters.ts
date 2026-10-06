"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Escritura de filtros en la URL.
 *
 * La URL es el estado: un listado filtrado se puede compartir, marcar y volver
 * atrás con el botón del navegador, y el servidor puede renderizarlo sin que el
 * cliente traiga datos. Los componentes de filtro no guardan nada propio — leen
 * de aquí y escriben aquí.
 *
 * `replace` y no `push`: teclear en un buscador no debe dejar una entrada en el
 * historial por pulsación. `scroll: false` para que la página no salte al inicio
 * al cambiar un filtro.
 */
export const useUrlFilters = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const get = (key: string) => searchParams.get(key) ?? "";

  /**
   * Aplica cambios sobre los parámetros actuales. Un valor vacío borra la clave,
   * para que la URL no acumule `?autor=&categoria=`.
   */
  const set = (changes: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams(searchParams);

    for (const [key, value] of Object.entries(changes)) {
      const next = value === undefined ? "" : String(value);
      if (next) params.set(key, next);
      else params.delete(key);
    }

    const query = params.toString();

    // RAMA DE COPIA CONGELADA. En la build estática de Pages, quitar el último
    // filtro —pasar de `?q=futbol` a la ruta sin parámetros— con `router.replace`
    // no hace nada si se entró directo con el filtro puesto: la URL no cambia y la
    // lista sigue filtrada. `history.replaceState` sí cambia la URL, y Next
    // sincroniza `useSearchParams` con ella. Solo con el prefijo de publicación,
    // que únicamente existe en esa build: con servidor hay que pasar por el router
    // para que la página se vuelva a renderizar.
    if (!query && process.env.NEXT_PUBLIC_BASE_PATH) {
      window.history.replaceState(null, "", window.location.pathname);
      return;
    }

    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  return { get, set };
};
