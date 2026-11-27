import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Próximamente — XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales",
  robots: { index: false, follow: false },
};

/**
 * Texto de la pieza gráfica, para quien no puede verla.
 *
 * Va en el `alt` y también visible para lectores de pantalla: toda la
 * información de esta pantalla vive dentro de un PNG, así que sin esto la
 * página está vacía para quien usa lector. En un evento paralímpico eso no es
 * negociable.
 */
const MENSAJE =
  "Próximamente. Conoce todo sobre los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales. Córdoba - Sucre 2027.";

/**
 * Pantalla de bloqueo. `src/proxy.ts` reescribe aquí cualquier ruta cuando la
 * config remota marca este ambiente como bloqueado.
 *
 * La pieza se muestra **entera**, sin recortar: es una imagen 16:9 con texto
 * dentro, y recortarla para llenar la pantalla se comería justo las palabras.
 * De ahí `object-contain` y el fondo de marca en las bandas que sobran, que en
 * móvil son grandes porque la pantalla es vertical y la pieza horizontal.
 *
 * Sin header, footer ni barra: `data-lock-screen` los oculta (ver `globals.css`).
 * Un grupo de rutas no basta; haría falta mover todas las demás. El `<main>` ya lo
 * pone el layout raíz.
 */
export default function BloqueoPage() {
  return (
    <div
      data-lock-screen
      className="relative flex min-h-dvh items-center justify-center bg-hero-veil"
    >
      <h1 className="sr-only">{MENSAJE}</h1>

      <Image
        src="/images/pantalla-de-bloqueo.png"
        alt={MENSAJE}
        fill
        priority
        sizes="100vw"
        className="object-contain"
      />
    </div>
  );
}
