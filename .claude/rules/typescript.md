# TypeScript e interfaces

- `strict` activo; prohibido `any` (usa `unknown` + narrowing).
- Modela contratos con **`interface`** (objetos) y **`type`** (uniones, alias). Los modelos de dominio, DTOs, props y respuestas de API van siempre tipados; nada de objetos anónimos sueltos.
- Los DTOs (`infrastructure/dto`) reflejan el JSON del back tal cual; el dominio usa su propio modelo. Se traduce **solo** en mappers.
- Propiedades inmutables: `readonly`, `ReadonlyArray`, `as const`. No mutes entradas.
- Uniones discriminadas para variantes (`PeriodSelection`) en vez de flags opcionales.
- Valores monetarios nunca como `number` decimal: usa `Money` (céntimos + moneda).
- `type` imports (`import type`) cuando solo se usa el tipo.
- Nombres: `PascalCase` tipos/clases, `camelCase` variables/funciones, sin prefijo `I` en interfaces.
- Un concepto por archivo, con sufijo de rol: `.model.ts`, `.dto.ts`, `.mapper.ts`, `.use-case.ts`, `.port.ts`, `.facade.ts`.
- Sin `console.log` ni código muerto/comentado en commits.
