# Arquitectura limpia (resumen; detalle en docs/architecture.md)

```
presentation -> application -> domain <- infrastructure
```

- `domain/`: TS puro (modelos, value objects, puertos). **Sin `@angular/*`** ni imports de otras capas.
- `application/`: casos de uso (una acción, un archivo, `execute()`) y fachadas con Signals. Depende solo del dominio y de puertos.
- `infrastructure/`: adaptadores HTTP, DTOs, mappers. Implementa los puertos.
- `presentation/`: páginas (contenedores, hablan con la fachada) y componentes (presentacionales, solo `input()`/`output()`).
- Solo `<feature>.routes.ts` enlaza puerto → adaptador (composition root).
- Nunca hagas `HttpClient` desde componentes o casos de uso.
- Lógica de negocio (cálculos, reglas) en dominio/aplicación o en el back; **no** en plantillas ni componentes. El front no recalcula saldos ni porcentajes que ya da el back.
- `shared/` sin lógica de negocio; `core/` solo transversal (http, layout, interceptores).
- Una feature nueva copia la estructura de `features/transactions/` (usa el skill `new-feature`).
- Las fronteras las impone ESLint (`no-restricted-imports`); no las desactives con `eslint-disable`.
- Si cambia el contrato del back, actualiza DTO + mapper + spec del mapper + `docs/architecture.md`.
