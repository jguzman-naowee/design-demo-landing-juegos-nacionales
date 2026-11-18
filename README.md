# landing-web-juegos-nacionales-2027

Landing de los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales
2027.

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4.

## Arranque

```bash
nvm use            # Node 20
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

Sin `NEXT_PUBLIC_API_URL`, la landing corre con **fixtures locales**: no hace
falta backend para trabajar la interfaz.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

## Cómo se conecta al CMS

La landing consume el **CMS Central** (Payload), que es un pool de contenido
compartido entre varias landings. Cada consulta filtra por el slug de este
sitio (`LANDING_SLUG` en `src/config/site.ts`).

```
CMS → DTO → adapter → modelo de dominio → componente
```

Conectarla el día que el CMS exista es **una variable de entorno**:

```bash
NEXT_PUBLIC_API_URL=https://cms.naoweesuite.com/api/public/v1
```

`src/content/services/index.ts` cambia de `fixtureSource` a `cmsSource` y ningún
componente se entera. Lo que queda pendiente en ese momento es el serializer de
Lexical en `RichText.tsx` (llega con `@naowee-tech/cms-client`).

## Estructura y reglas

Ver [CLAUDE.md](./CLAUDE.md) — reglas duras del repo (estados vacíos, prohibición
de HTML crudo, flujo DTO→dominio) y cómo añadir un bloque de página.

Ver [docs/](./docs) para las decisiones de arquitectura.

## Final nacional (datos de ejemplo)

La final es una sola cita en Bogotá, sin fases ni regionales: las delegaciones
(los departamentos) compiten y al final hay medallas. Todo lo de abajo es
**inventado y determinista**, hasta que exista la API de la suite.

| Qué | Dónde |
|---|---|
| Las 8 vistas explicadas en lenguaje de diseño (abrir en el navegador) | [`docs/vistas-final-nacional.html`](./docs/vistas-final-nacional.html) |
| Tipos: deporte, delegación, escenario, prueba, sesión, resultado, medalla | `src/modules/competition/types.ts` |
| Catálogo único: 18 deportes, 33 delegaciones, 6 escenarios | `src/modules/competition/catalog.ts` |
| Pruebas, inscripciones, programación, resultados y medallas de ejemplo (corte: día 4) | `src/modules/competition/fixtures.ts` |
| Medallero por delegación y tabla de posiciones de grupos, derivados de los resultados | `src/modules/competition/medals.ts`, `standings.ts` |
| Consultas para las vistas (calendario, sesiones, resultados, delegación, deportista) | `src/modules/competition/queries.ts` |
| 1.037 deportistas ficticios, con delegación, deporte y clase funcional | `src/modules/athletes/fixtures.ts` |

Hoy solo existe la vista de `/deportistas`; las otras siete están por construir.
Cada pantalla debe manejar su estado vacío (ver [CLAUDE.md](./CLAUDE.md)).

## Despliegue

AWS Amplify Hosting (`amplify.yml`, Node 20, `npm ci`). CI en GitHub Actions:
lint + typecheck + build en cada PR.
