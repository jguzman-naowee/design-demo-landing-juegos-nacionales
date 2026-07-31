import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { fetchBlockState, resolveProjectKey } from "@/lib/blocking";

const BLOCK_PATH = "/bloqueo";

/**
 * El estado de bloqueo cambia en cualquier momento, así que el HTML no se puede
 * cachear: si una caché compartida sirviera la página sin revalidar, este proxy
 * no correría y el interruptor no propagaría —ni al activar ni al desactivar—.
 * Los estáticos quedan fuera por el `matcher` y conservan su caché larga, con lo
 * que el coste es solo el documento.
 */
const NO_CACHE = "no-store, must-revalidate";

/**
 * Tapa el sitio con la pantalla de "no disponible" cuando la config remota lo
 * indica. En Next 16 este fichero sustituye al antiguo `middleware`.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  let response: NextResponse;

  if (pathname === BLOCK_PATH) {
    // La propia pantalla de bloqueo no se bloquea: sería un bucle.
    response = NextResponse.next();
  } else {
    const host = request.headers.get("host") ?? request.nextUrl.hostname;
    if (await fetchBlockState(resolveProjectKey(host))) {
      // `rewrite` y no `redirect`: la URL no cambia, así que el bloqueo no queda
      // en el historial del navegador ni se indexa una redirección.
      response = NextResponse.rewrite(new URL(BLOCK_PATH, request.url));
    } else {
      response = NextResponse.next();
    }
  }

  response.headers.set("Cache-Control", NO_CACHE);
  return response;
}

export const config = {
  // Solo rutas HTML: excluye los estáticos de Next, el favicon y cualquier
  // fichero con extensión.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
