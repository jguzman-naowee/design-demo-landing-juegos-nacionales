# design-demo-landing-juegos-nacionales

Demo de la landing de los **XXIII Juegos Deportivos Nacionales y VII Juegos
Paranacionales 2027**: inicio, calendario y resultados, deportes y manuales,
medallería, sedes y escenarios, deportistas y cronograma de inscripciones.

**Demo publicada:** https://jguzman-naowee.github.io/design-demo-landing-juegos-nacionales/

> Todos los datos son **de ejemplo**: deportistas, programación, resultados y
> medallas son inventados y deterministas. No hay backend ni CMS conectado; la
> landing corre con fixtures locales.

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4.

## Correr en local

```bash
nvm use        # Node 22
npm i
npm run dev    # http://localhost:3000
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build con servidor (la versión «real» de la landing) |
| `npm run build:pages` | Copia estática para GitHub Pages → `out/` |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run check:routes` | Verifica que cada ruta del menú tenga su página |

## Cómo se publica

Cada push a `main` dispara `.github/workflows/pages.yml`: instala con `npm ci`,
corre `npm run build:pages` y despliega `out/` en GitHub Pages (fuente
«GitHub Actions»). No hay pasos manuales.

`build:pages` exporta en estático (`STATIC_EXPORT=1`) bajo el prefijo
`/design-demo-landing-juegos-nacionales`, que es el nombre del repo: Pages sirve
ahí y no en la raíz del dominio. Si el repo cambia de nombre, hay que cambiar el
prefijo en `package.json` y `next.config.ts`.

La copia estática apaga lo que necesita servidor (cookie de idioma, filtros
resueltos en el servidor, revalidación, optimizador de imágenes y el bloqueo
remoto del sitio); los filtros del calendario y de deportes se resuelven en el
navegador.

## Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Las 8 vistas explicadas en lenguaje de diseño (abrir en el navegador) | [`docs/vistas-final-nacional.html`](./docs/vistas-final-nacional.html) |
| Decisiones de arquitectura | [`docs/arquitectura.md`](./docs/arquitectura.md) |
| Reglas del repo (estados vacíos, nada de HTML crudo, flujo DTO → dominio) | [`CLAUDE.md`](./CLAUDE.md) |
| Tipos de la competencia | `src/modules/competition/types.ts` |
| Catálogo: 52 deportes, 34 delegaciones, 7 escenarios | `src/modules/competition/catalog.ts` |
| Programación, resultados y medallas de ejemplo | `src/modules/competition/fixtures.ts` |
| Deportistas ficticios | `src/modules/athletes/fixtures.ts` |

El contenido entra por un adaptador (`CMS → DTO → adapter → modelo → componente`):
con `NEXT_PUBLIC_API_URL` vacía se usan los fixtures; con valor, la landing lee
de un CMS sin tocar componentes. Ver `.env.example`.

## Origen

Copia limpia del repo de trabajo `naowee-tech/design-landing-web-juegos-nacionales`
(Naowee), en el estado de la rama del PR #4 (filtros del calendario y deportes en
la copia estática), que se apoya en lo ya integrado con el PR #3. Se conserva la
historia y la autoría de los commits. Respecto del original se quitaron el
despliegue en AWS Amplify y el CI atado a la organización, y se añadió el
despliegue a GitHub Pages.

El enlace «Ingresa aquí» del encabezado apunta al login de un entorno sandbox de
la plataforma; en la demo es solo ilustrativo.
