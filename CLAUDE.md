# myexpenses-front

Frontend Angular 22 (standalone, Signals, Vitest) de MyExpenses. Consume la API `/api/v1` de `myexpenses-back`. Arquitectura limpia por feature; ver `docs/architecture.md`.

## Comandos

- `npm start` · `npm run build` · `npm run lint` · `npm test` (Vitest vía `ng test`)
- Una tarea no está terminada hasta que `build`, `lint` y `test` pasan.

## Reglas (se cargan siempre)

@.claude/rules/angular.md
@.claude/rules/separation-of-concerns.md
@.claude/rules/typescript.md
@.claude/rules/clean-architecture.md
@.claude/rules/security.md
@.claude/rules/testing.md

## Flujo de trabajo con agentes

Para cualquier cambio no trivial, encadena los agentes de `.claude/agents/`:

1. **planner** — analiza la petición y produce un plan (no escribe código). Espera aprobación del usuario.
2. **developer** — implementa el plan aprobado respetando las reglas.
3. **tester** — escribe/ejecuta tests y confirma `build`, `lint` y `test`.
4. **security-reviewer** — revisa el diff buscando vulnerabilidades. **Obligatorio en cada PR** antes de crearla; los hallazgos `high`/`critical` bloquean la PR.

Cambios triviales (typo, texto, estilo) pueden saltarse planner y tester, pero nunca security-reviewer si van a una PR.

## Git

- Ramas `feature/…`, `fix/…`, `chore/…`; commits en Conventional Commits (`feat(transactions): …`).
- No hagas push, no crees PR ni mergees sin que el usuario lo pida.
- No commitear `.env`, tokens ni credenciales.

## Deuda conocida (migrar al tocar el archivo)

- `period-summary.ts`, `empty-state.ts` y `pagination.ts` usan `template`/`styles` inline: deben pasar a `.html`/`.css` propios (regla de separación de responsabilidades).
