// Construye la landing congelada y la deposita en una demo del marco.
// Uso: node scripts/export-a-marco.mjs <carpeta-de-la-demo> [proyecto] [app]
import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { basename, resolve } from "node:path";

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

// Pages sirve la demo bajo /<repo>/ (= nombre de su carpeta); sin ese prefijo pierde CSS y JS.
// PREFIJO="" exporta para la raíz (un servidor que no conozca el prefijo).
const prefijo = (process.env.PREFIJO ?? `/${basename(resolve(demo))}`).replace(/\/$/, "");
const base = `${prefijo}/proyectos/${proyecto}/web/${app}`;
execSync("npx next build", {
  stdio: "inherit",
  env: { ...process.env, STATIC_EXPORT: "1", BASE_PATH: base, NEXT_PUBLIC_BASE_PATH: base },
});

rmSync(destino, { recursive: true, force: true });
cpSync("out", destino, { recursive: true });
// Anexos de la documentación del proyecto: copia de los docs de la landing (la fuente sigue siendo este repo).
const anexos = resolve(demo, "proyectos", proyecto, "docs", "anexos");
mkdirSync(anexos, { recursive: true });
for (const f of ["arquitectura.md", "auditoria-imagenes.md", "programa-excel-mapeo.md", "vistas-final-nacional.html", "responsive-x-vista"]) {
  if (existsSync(resolve("docs", f))) cpSync(resolve("docs", f), resolve(anexos, f), { recursive: true });
}
console.log(`Landing copiada a ${destino}\nURL local: http://localhost:8770${base}/${prefijo ? "  (`npm run dev` de la demo, motor 1.13.4 o posterior)" : ""}`);
