import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

/**
 * eslint-config-next 16 exporta configs planas directamente: no hace falta
 * FlatCompat (que además revienta con estos plugins).
 */
const eslintConfig = [
  ...coreWebVitals,
  ...typescript,
  {
    ignores: [".next/**", "node_modules/**", "next-env.d.ts"],
  },
  {
    rules: {
      // El contenido del CMS llega como JSON estructurado (Lexical), nunca como
      // HTML. Inyectar HTML crudo es el problema P2 del análisis del CMS.
      "react/no-danger": "error",
    },
  },
];

export default eslintConfig;
