# Programa deportivo: Excel del Ministerio → modelo

Estado: PROVISIONAL. El archivo real no ha llegado; esta tabla fija a dónde irá cada columna.

| Columna del Excel | Campo del modelo | Dónde vive |
|---|---|---|
| Deporte | `Sport.id` (slug del catálogo) | `modules/competition/catalog.ts` |
| Modalidad / prueba | `CompetitionEvent.name` | `modules/competition/fixtures.ts` |
| Fecha y hora de competencia | `Session.date`, `Session.time` | `modules/competition/fixtures.ts` |
| Escenario | `Session.venueId` → `Venue.name` | `modules/competition/catalog.ts` |
| Sede | `Venue.sedeId` (slug de `modules/sedes/data.ts`) | idem |
| Congresillo técnico | `CONGRESILLOS[sportId]` | `modules/schedule/program.ts` |
| Inauguración, clausura | `MILESTONES[].date` | `modules/schedule/program.ts` |

Mientras no haya fecha, la landing muestra «Por confirmar»; no se inventan fechas.
