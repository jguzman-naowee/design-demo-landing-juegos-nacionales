import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // React Compiler: auto-memoiza componentes/hooks en build. Evita escribir
  // useMemo/useCallback a mano (mismo criterio que landing-web-olympic-cycle).
  reactCompiler: true,


  images: {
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
