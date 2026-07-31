import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // React Compiler: auto-memoiza componentes/hooks en build. Evita escribir
  // useMemo/useCallback a mano (mismo criterio que landing-web-olympic-cycle).
  reactCompiler: true,


  images: {
    // El CMS servirá las imágenes desde S3/CloudFront. next/image bloquea hosts
    // remotos no declarados → 400. Se añaden aquí cuando el bucket se defina (F4).
    remotePatterns: [
      {
        protocol: "https",
        hostname: "naowee-utils.s3.us-east-2.amazonaws.com",
      },
    ],
  },
};

export default nextConfig;
