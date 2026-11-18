// Contrasta el registro de rutas (`src/config/routes.ts`) con `src/app` y el diccionario.
// Sale con código 1 y la lista de fallos si algo no cuadra. Uso: `npm run check:routes`.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = join(root, "src");
const { ROUTES, toPath } = await import(join(src, "config", "routes.ts"));

const errors = [];
const fail = (message) => errors.push(message);

// ── Páginas de src/app ──────────────────────────────────────────────────────
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : name === "page.tsx" ? [path] : [];
  });

const appDir = join(src, "app");
const pages = walk(appDir).map((file) => {
  const segments = relative(appDir, file).split(sep).slice(0, -1).filter((s) => !/^\(.*\)$/.test(s));
  const source = readFileSync(file, "utf8");
  return {
    route: `/${segments.join("/")}`,
    segments,
    // Una página cuyo componente solo llama a `redirect()` no es un destino.
    redirects: /from "next\/navigation"/.test(source) && /^\s*redirect\(/m.test(source),
  };
});

// El comodín raíz (`[...slug]`) coincide con todo: se excluye o la prueba no prueba nada.
const concrete = pages.filter((page) => !/^\[\.\.\..+\]$/.test(page.segments[0] ?? ""));

const matchPage = (path) => {
  const parts = path === "/" ? [] : path.slice(1).split("/");
  return concrete.find(({ segments }) => {
    if (segments.some((s) => s.startsWith("[..."))) {
      const fixed = segments.findIndex((s) => s.startsWith("[..."));
      return parts.length > fixed && segments.slice(0, fixed).every((s, i) => s === parts[i] || /^\[.+\]$/.test(s));
    }
    return (
      segments.length === parts.length &&
      segments.every((s, i) => s === parts[i] || (/^\[.+\]$/.test(s) && parts[i] !== ""))
    );
  });
};

// ── Claves del diccionario por idioma ───────────────────────────────────────
const dictionary = readFileSync(join(src, "i18n", "dictionary.ts"), "utf8");
const block = (locale, next) => {
  const start = dictionary.indexOf(`\n  ${locale}: {`);
  const end = next ? dictionary.indexOf(`\n  ${next}: {`) : dictionary.indexOf("\n} as const");
  return new Set([...dictionary.slice(start, end).matchAll(/^\s*"([^"]+)":/gm)].map((m) => m[1]));
};
const keys = { es: block("es", "en"), en: block("en") };

// ── Reglas ──────────────────────────────────────────────────────────────────
for (const [id, def] of Object.entries(ROUTES)) {
  const path = toPath(def.href);
  const page = matchPage(path);

  if (!def.href.startsWith("/")) fail(`${id}: el href «${def.href}» no es una ruta interna.`);

  if (def.pending) {
    if (page) fail(`${id}: marcada «pending» pero ${path} ya tiene página (${page.route}). Quita el flag.`);
  } else if (!page) {
    fail(`${id}: ${path} no corresponde a ninguna page.tsx de src/app.`);
  } else if (page.redirects) {
    fail(`${id}: ${path} redirige (${page.route}); enlaza al destino final, no a la redirección.`);
  }

  for (const field of ["labelKey", "hintKey"]) {
    const key = def[field];
    if (!key) continue;
    for (const locale of ["es", "en"]) {
      if (!keys[locale].has(key)) fail(`${id}: ${field} «${key}» no existe en el diccionario «${locale}».`);
    }
  }
}

// Menú, pie y accesos no escriben href internos: los toman del registro.
for (const file of ["components/layout/navigation.ts", "components/layout/footerNavigation.ts", "config/access.ts"]) {
  const code = readFileSync(join(src, file), "utf8").replace(/^\s*\/\/.*$/gm, "");
  for (const [, href] of code.matchAll(/href:\s*["'`](\/[^"'`]*)/g)) {
    fail(`${file}: href escrito a mano «${href}»; usa ROUTES de config/routes.`);
  }
}

const redirecting = pages.filter((p) => p.redirects).map((p) => p.route);
if (errors.length) {
  console.error(`check:routes — ${errors.length} fallo(s):\n${errors.map((e) => `  ✗ ${e}`).join("\n")}`);
  process.exit(1);
}
console.log(
  `check:routes — ${Object.keys(ROUTES).length} rutas OK (${pages.length} páginas; redirigen y quedan fuera: ${redirecting.join(", ")}).`,
);
