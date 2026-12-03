// Construye la landing congelada y la deposita en una demo del marco.
// Uso: node scripts/export-a-marco.mjs <carpeta-de-la-demo> [proyecto] [app]
import { execSync } from "node:child_process";
import { cpSync, existsSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const [demo, proyecto = "juegos-nacionales-2027", app = "sitio-publico"] = process.argv.slice(2);
if (!demo) {
  console.error("Uso: node scripts/export-a-marco.mjs <carpeta-de-la-demo> [proyecto] [app]");
  process.exit(1);
}

const destino = resolve(demo, "proyectos", proyecto, "web", app);
if (!existsSync(resolve(demo, "proyectos", proyecto, "proyecto.json"))) {
  console.error(`No existe el proyecto ${proyecto} en ${resolve(demo)}.`);
  process.exit(1);
}

// El servidor del marco sirve desde la raíz, así que el prefijo es la ruta del proyecto.
const base = `/proyectos/${proyecto}/web/${app}`;
execSync("npx next build", {
  stdio: "inherit",
  env: { ...process.env, STATIC_EXPORT: "1", BASE_PATH: base, NEXT_PUBLIC_BASE_PATH: base },
});

rmSync(destino, { recursive: true, force: true });
cpSync("out", destino, { recursive: true });
console.log(`Landing copiada a ${destino}\nURL local: http://localhost:8770${base}/`);
