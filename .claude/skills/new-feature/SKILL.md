---
name: new-feature
description: Crea el esqueleto de una feature nueva (domain/application/infrastructure/presentation) copiando la estructura de transactions. Úsalo al añadir una feature.
---

Sigue "Cómo añadir una nueva feature" de `docs/architecture.md`, usando `src/app/features/transactions/` como plantilla:

1. Crea `src/app/features/<feature>/{domain,application,infrastructure,presentation}`.
2. Dominio: modelo + puerto (clase abstracta, TS puro).
3. Aplicación: casos de uso (`*.use-case.ts`) y fachada con Signals.
4. Infraestructura: repositorio HTTP, DTO, mapper + `*.mapper.spec.ts`.
5. Presentación: página y componentes en `.ts/.html/.css` separados, `<feature>.routes.ts` como composition root.
6. Registra la ruta lazy en `src/app/app.routes.ts`.
7. Spec de cada caso de uso con puerto mockeado; ejecuta `npm run build && npm run lint && npm test`.

Aplica todas las reglas de `.claude/rules/`.
