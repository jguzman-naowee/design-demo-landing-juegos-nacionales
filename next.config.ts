import type { NextConfig } from "next";

/**
 * Compilación congelada para GitHub Pages (`STATIC_EXPORT=1 npm run build`).
 *
 * La landing normal corre con servidor: lee la cookie del idioma, resuelve los
 * filtros en el servidor, revalida cada cinco minutos y optimiza las imágenes al
 * vuelo. Nada de eso existe en Pages, que solo sirve archivos. Esta variante
 * apaga esas cuatro cosas para poder repartir un enlace público de la maqueta.
 *
 * NO es la build de producción: es una copia para enseñar el diseño.
 */
const isStaticExport = process.env.STATIC_EXPORT === "1";

/**
 * Pages publica bajo el nombre del repositorio, no en la raíz del dominio, así
 * que todas las rutas y los recursos tienen que llevar ese prefijo o apuntan a
 * un 404.
 */
// `BASE_PATH` lo cambia al montar el build dentro del marco de demos.
const GITHUB_PAGES_BASE = process.env.BASE_PATH ?? "/design-demo-landing-juegos-nacionales";

const nextConfig: NextConfig = {
  ...(isStaticExport && {
    output: "export" as const,
    basePath: GITHUB_PAGES_BASE,
    // Sin barra final, Pages sirve `/historia` como fichero y no encuentra el
    // `index.html` que hay dentro de la carpeta.
    trailingSlash: true,
    // Llega al navegador: los enlaces a documentos se pintan en el cliente.
    env: { NEXT_PUBLIC_BASE_PATH: GITHUB_PAGES_BASE },
  }),

  // React Compiler: auto-memoiza componentes/hooks en build. Evita escribir
  // useMemo/useCallback a mano (mismo criterio que landing-web-olympic-cycle).
  reactCompiler: true,


  images: {
    // El optimizador es un servicio del servidor: en la copia congelada las
    // imágenes se sirven tal cual salen de `public/`.
    // El optimizador es un servicio del servidor. En la copia congelada se
    // sustituye por un cargador propio que sirve el archivo tal cual está en
    // `public/`, anteponiéndole el prefijo de publicación: `unoptimized` a secas
    // puentea el cargador y deja las rutas sin prefijo (404 en Pages).
    ...(isStaticExport && {
      loader: "custom" as const,
      loaderFile: "./image-loader.ts",
    }),

    // Next 16 restringe las calidades permitidas a `[75]` por defecto: pedir
    // cualquier otra devuelve 400. El 75 sirve para foto normal, pero los
    // banners a sangre llevan arte con texto y líneas finas, y a 3840px de ancho
    // el reencodeado a WebP se nota suave contra el PNG original. El 90 es para
    // esos; no se abre la lista a `100` porque multiplicaría el peso sin
    // diferencia visible.
    qualities: [75, 90],

    // Next 16 bloquea la optimización de imágenes servidas desde IPs privadas
    // (protección contra SSRF). El CMS local corre en 127.0.0.1, así que hay que
    // levantar la restricción — pero SOLO en desarrollo. En producción las
    // imágenes vienen de CloudFront y la protección debe seguir en pie.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",

    // El CMS servirá las imágenes desde S3/CloudFront. next/image bloquea hosts
    // remotos no declarados → 400. Se añaden aquí cuando el bucket se defina (F4).
    remotePatterns: [
      {
        protocol: "https",
        hostname: "naowee-utils.s3.us-east-2.amazonaws.com",
      },
      // CMS Central en local: sirve los medios desde disco, no desde S3.
      {
        protocol: "http",
        hostname: "localhost",
        port: "3001",
        pathname: "/api/media/**",
      },
    ],
  },
};

export default nextConfig;
