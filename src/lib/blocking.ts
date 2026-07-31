/**
 * Bloqueo remoto del sitio.
 *
 * Permite tapar la landing con una pantalla de "no disponible" sin redeploy: el
 * interruptor vive en el CONTENIDO de un JSON servido por CloudFront, compartido
 * por todos los proyectos de la suite. Aquí solo están la URL y las claves.
 *
 * Mismo esquema que `landing-web-suid`, para que operarlo sea idéntico en las dos
 * landings.
 *
 * El AMBIENTE se resuelve por hostname, no por variable de entorno: una misma
 * build puede servirse en producción y en QA, y así no hay que acordarse de
 * configurar nada en Amplify.
 */

export const BLOCK_CONFIG_URL =
  process.env.BLOCK_CONFIG_URL?.trim() ||
  "https://d362y93fgkfrg5.cloudfront.net/config/app-config.json";

/**
 * Una clave por ambiente dentro del MISMO JSON remoto.
 *
 * Infraestructura tiene que añadirlas al JSON; mientras no existan, la landing se
 * ve con normalidad (`isBlocked` devuelve `false` si la clave no está).
 */
export const DEFAULT_PROJECT_KEY = "landing-juegos-nacionales";
export const STAGING_PROJECT_KEY = "landing-juegos-nacionales-staging";

/**
 * Resuelve la clave de proyecto —y con ella el ambiente— desde el host del
 * request. Toma el primer segmento del hostname: si empieza por "staging" usa la
 * clave de QA; cualquier otro host (producción, localhost) usa la de producción.
 */
export const resolveProjectKey = (host?: string | null): string => {
  if (!host) return DEFAULT_PROJECT_KEY;
  const label = host.split(":")[0].split(".")[0].toLowerCase();
  return label.startsWith("staging")
    ? STAGING_PROJECT_KEY
    : DEFAULT_PROJECT_KEY;
};

/**
 * Decisión pura. Estricta a propósito: solo bloquea con `block === true`
 * booleano, así un `"true"`, un `1` o un JSON a medio editar no tumban el sitio.
 */
export const isBlocked = (config: unknown, projectKey: string): boolean => {
  if (typeof config !== "object" || config === null) return false;
  const project = (config as Record<string, unknown>)[projectKey];
  if (typeof project !== "object" || project === null) return false;
  const properties = (project as Record<string, unknown>).properties;
  if (typeof properties !== "object" || properties === null) return false;
  return (properties as Record<string, unknown>).block === true;
};

const CACHE_TTL_MS = 60_000;
/**
 * Las lecturas fallidas se cachean mucho menos: acotan la ventana en la que el
 * sitio sigue visible tras un error transitorio del CDN, sin dejar de proteger al
 * origen de un martilleo durante una caída sostenida.
 */
const ERROR_CACHE_TTL_MS = 5_000;
const FETCH_TIMEOUT_MS = 1_500;

/** Caché por clave: cada ambiente guarda su propio estado. */
const cache = new Map<string, { blocked: boolean; expires: number }>();

/** Solo para tests: vacía la caché en memoria. */
export const resetBlockStateCache = (): void => {
  cache.clear();
};

/**
 * Lee la config remota y decide si esa clave debe bloquearse.
 *
 * Falla en abierto: ante error o timeout devuelve `false`. Es deliberado — que un
 * fallo del CDN tape una landing pública sería peor que el propio fallo.
 */
export const fetchBlockState = async (projectKey: string): Promise<boolean> => {
  // Interruptor local: `BLOCK_DISABLED=true` en `.env.local` salta el bloqueo.
  // Los deploys no definen esta variable, así que no les afecta.
  if (process.env.BLOCK_DISABLED === "true") return false;

  const cached = cache.get(projectKey);
  if (cached && Date.now() < cached.expires) return cached.blocked;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(BLOCK_CONFIG_URL, {
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      cache.set(projectKey, {
        blocked: false,
        expires: Date.now() + ERROR_CACHE_TTL_MS,
      });
      return false;
    }

    const blocked = isBlocked(await response.json(), projectKey);
    cache.set(projectKey, { blocked, expires: Date.now() + CACHE_TTL_MS });
    return blocked;
  } catch {
    cache.set(projectKey, {
      blocked: false,
      expires: Date.now() + ERROR_CACHE_TTL_MS,
    });
    return false;
  } finally {
    clearTimeout(timer);
  }
};
