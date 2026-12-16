# Registrar transacción (pantalla 5 Stitch)

## Objetivo
Añadir la pantalla "Registrar transacción" (formulario Gasto/Ingreso) que crea movimientos vía `POST /api/v1/transactions`, con categorías de `GET /api/v1/categories?type=` y vista previa del saldo mensual estimado.

## Contexto
- **Proyecto**: myexpenses-front. **Stack**: Angular 22 standalone, Signals, Vitest, arquitectura limpia por feature (`presentation -> application -> domain <- infrastructure`, ESLint `no-restricted-imports`).
- **Servicios afectados**: back `/categories` (GET), `/transactions` (POST), `/transactions/summary` (GET, ya usado). Back NO se toca.
- **Estado actual**: `features/transactions` tiene puertos `TransactionsRepository` (solo `getTransactions`) y `TransactionStatisticsRepository`, `Money` (céntimos), mappers, `TransactionsFacade`, `app-shell` con "Registrar" deshabilitado (en sidebar y bottombar) y botones "Añadir ingreso/gasto" deshabilitados en `transactions-page.html`. `app.routes.ts` solo tiene `transactions`. No hay interceptor ni manejo de errores Problem. `Money.fromAmount` + `formatCurrency` reutilizables. Tokens CSS en `src/styles.css` (`--color-*`, `--space-*`, `--radius-*`, fuentes Crimson Pro/Commissioner/Source Code Pro).
- **Fuera de alcance**: CRUD categorías, editar/eliminar movimiento, Preferencias.

## Decisiones técnicas
| Decisión | Enfoque elegido | Alternativa descartada | Motivo |
|---|---|---|---|
| Ubicación de categorías | Dentro de `features/transactions` (modelo `Category`, puerto `CategoriesRepository`, caso de uso `ListCategoriesUseCase`) | Feature `categories` separada | Solo hay lectura del catálogo y se usa únicamente al registrar; el CRUD no existe. Separar sería prematuro. Si algún día hay CRUD, se extrae. |
| Ubicación de la pantalla | Página `register-transaction-page` en `features/transactions/presentation/pages/`, ruta `transactions/new` (hija lazy en `transactions.routes.ts`) | Nueva feature `register` / ruta `/register` | Comparte modelo, Money y puertos; evita duplicar estructura. |
| Reutilizar `TransactionsFacade` | Nueva `RegisterTransactionFacade` propia | Ampliar la fachada existente | Estado distinto (formulario, envío, errores de campo, categorías); la actual es de listado. |
| Puertos | Añadir `createTransaction` a `TransactionsRepository`; nuevo `CategoriesRepository`; el saldo previo usa `TransactionStatisticsRepository.getPeriodSummary` existente | Nuevo puerto para todo | Mínimo cambio coherente con el contrato. |
| Cálculo de saldo estimado | Suma `summary.balance` + importe con signo (+ ingreso / - gasto) en `Money` (céntimos), en un `computed` de la fachada o función pura de dominio; mes = mes actual del back (sin periodo) | Recalcular en plantilla / en float | Regla del proyecto: solo esa suma, sin recalcular nada más; evita float. |
| Importe en formulario | `FormControl<number\|null>` validado min 0.01, max 999999999.99; se convierte a `Money`/decimal solo en el mapper del request | Guardar string | Mapper envía `amount` decimal con 2 decimales (contrato). |
| Fecha | Control opcional; por defecto hoy (fecha local Europe/Madrid, `yyyy-MM-dd`); si vacía se omite `date` en el request | Siempre enviar | El back usa hoy si falta. Se fija el default en la página; testeable con `vi.setSystemTime`. |
| Errores | Modelo de dominio `CreateTransactionError` (unión discriminada: `validation` con `fieldErrors`, `category-not-found`, `unknown`); el repositorio HTTP traduce `HttpErrorResponse` Problem (status, code, errors[].field/message) en un mapper `problem.mapper.ts` | Propagar `HttpErrorResponse` a la UI | La presentación no importa infraestructura; mensajes en español sin datos sensibles. |
| Tras guardar | Banner de éxito (`role="status"`) con enlace "Ver lista" a `/transactions` + reset del formulario manteniendo tipo; refresca saldo previo | Navegar automáticamente | Coincide con el diseño Stitch. |
| Estilos Stitch | Traducir a CSS propio con variables existentes; no meter Tailwind ni CDN. Fuentes ya cargadas. Color de chip = `category.color` vía `[style.--chip-color]` (binding, no `style=""` estático) | Tailwind/estilos inline | Reglas de separación y seguridad (sin CDN). |
| Shell | Activar "Registrar" -> `/transactions/new` en sidebar y bottombar (con `routerLinkActive`); activar botones "Añadir ingreso/gasto" de movimientos enlazando a `/transactions/new` con `queryParams: {type}`; NO añadir Categorías/Preferencias | Mantener deshabilitado | El destino ya existe. Lectura del `type` inicial desde query param validado contra `INCOME|EXPENSE`. |
| Segmento activo en nav | `routerLinkActive` con `exact` para "Movimientos" para que no se marque en `/transactions/new` | Sin cambio | Evitar dos ítems activos. |

## Fases de implementación

### Fase 1: Dominio y puertos
**Objetivo**: modelos y contratos puros de TS para crear transacción y listar categorías.
**Dependencias**: ninguna

| Tarea | Archivos | Criterio de done |
|---|---|---|
| Modelo `Category` (code, name, type, color) | `domain/models/category.model.ts` | Compila; sin imports de Angular |
| Modelo `NewTransaction` (type, amount: Money, categoryCode, description, date?) y `CreateTransactionError` (unión discriminada con `fieldErrors`) | `domain/models/new-transaction.model.ts`, `domain/models/create-transaction-error.model.ts` | Compila; reglas de límites (min/max/descr.) como constantes exportadas de dominio |
| Puerto `CategoriesRepository.list(type?)`; añadir `createTransaction(NewTransaction): Promise<Transaction>` a `TransactionsRepository` | `domain/ports/categories-repository.port.ts`, `domain/ports/transactions-repository.port.ts` | `npm run build` pasa (los stubs/mocks existentes se actualizan si rompen) |

### Fase 2: Infraestructura (adaptadores, DTOs, mappers)
**Objetivo**: hablar con `/categories` y `POST /transactions` y traducir errores Problem.
**Dependencias**: Fase 1

| Tarea | Archivos | Criterio de done |
|---|---|---|
| DTOs: `CategoryDto`, `CategoryListResponseDto` (`items`), `CreateTransactionRequestDto`, `ProblemDto` (status, code, detail, errors[{field,message}]) | `infrastructure/dto/category.dto.ts`, `transaction.dto.ts`, `problem.dto.ts` | Reflejan el openapi tal cual |
| Mappers: category dto->dominio; `NewTransaction`->request (amount decimal 2 decimales, omite `date` vacía); `ProblemDto`/HttpErrorResponse -> `CreateTransactionError` (400 VALIDATION_ERROR/INVALID_AMOUNT/INVALID_DESCRIPTION con campos, 422 CATEGORY_NOT_FOUND, 5xx/red -> unknown); defensivo ante cuerpos no-Problem | `infrastructure/mappers/category.mapper.ts`, `new-transaction.mapper.ts`, `problem.mapper.ts` + `*.spec.ts` | Specs cubren: céntimos->decimal, fecha ausente, cada code, `errors[]` vacío/ausente, cuerpo nulo/HTML |
| `HttpCategoriesRepository` (GET `/categories` con `HttpParams type`); `createTransaction` en `HttpTransactionsRepository` (reutiliza `transactionDtoToDomain` con el 201) | `infrastructure/api/http-categories.repository.ts`, `http-transactions.repository.ts` | Errores HTTP se relanzan como `CreateTransactionError`; build pasa |

### Fase 3: Aplicación
**Objetivo**: casos de uso y fachada con Signals.
**Dependencias**: Fase 1 (y Fase 2 solo para el wiring de la 4)

| Tarea | Archivos | Criterio de done |
|---|---|---|
| Casos de uso `ListCategoriesUseCase`, `CreateTransactionUseCase` (delegan en puertos) y función pura de saldo estimado (balance + importe con signo en Money) | `application/use-cases/*.use-case.ts` + specs con puerto mockeado; `domain/...` si la función es pura de dominio | Specs: delega con argumentos correctos, propaga error del puerto, saldo con gasto/ingreso/redondeo de céntimos |
| `RegisterTransactionFacade`: signals `type`, `categories` (filtradas por tipo, recarga al cambiar tipo), `balance` (summary actual), `submitting`, `success` (última creada), `fieldErrors`, `formError`; `submit(NewTransaction)`; evita respuestas obsoletas (patrón `requestId` ya usado); si falla categorías, error y submit deshabilitado | `application/facades/register-transaction.facade.ts` + spec | Spec: carga inicial, cambio de tipo, éxito refresca balance, mapeo de cada error a estado, doble submit ignorado |

### Fase 4: Presentación y rutas
**Objetivo**: pantalla accesible y navegable.
**Dependencias**: Fases 2 y 3

| Tarea | Archivos | Criterio de done |
|---|---|---|
| Página con formulario reactivo tipado (`FormGroup` con tipo, importe, categoría, descripción max 60 con contador, fecha), accesos rápidos +10/+25/+50/+100 (suman al importe), chips de categoría como radiogroup accesible (`role="radiogroup"`/inputs radio visualmente ocultos, foco visible, no solo color), vista previa saldo (`aria-live="polite"`), banner de éxito `role="status"` con "Ver lista", errores de campo con `aria-describedby`/`aria-invalid` y resumen `role="alert"`, Cancelar vuelve a `/transactions`, botón "Guardar gasto/ingreso" con estado de envío | `presentation/pages/register-transaction-page/register-transaction-page.{ts,html,css}`; componentes presentacionales opcionales `category-chips`, `amount-input` si la página supera lo razonable | 3 archivos por componente, OnPush, control flow, sin lógica en plantilla, `npm run lint` pasa (reglas a11y); layout mobile-first con variables CSS |
| Ruta `new` lazy con providers (puerto->adaptador, casos de uso, fachada) | `presentation/transactions.routes.ts` (convertir a rutas hijas o añadir ruta hermana `new` con sus providers) | `/transactions/new` carga y `/transactions` sigue funcionando |
| Shell y enlaces: activar "Registrar" (sidebar y bottombar), `exact` en Movimientos, activar botones Añadir ingreso/gasto en `transactions-page.html` con query param `type`; actualizar comentario del shell | `core/layout/app-shell.{html,ts}`, `transactions-page.html` | Navegación entre pantallas sin ítems activos duplicados |
| Envolver la página en `app-shell` como la existente (comprobar cómo lo hace `app.html`) | `app.html` si procede | Shell visible en la nueva ruta |

### Fase 5: Tests de UI y cierre
**Objetivo**: cobertura de la página y verificación global.
**Dependencias**: Fase 4

| Tarea | Archivos | Criterio de done |
|---|---|---|
| Spec de página con fachada stub: validación (importe vacío/0, descripción vacía/>60), cambio de tipo cambia etiqueta del botón y chips, accesos rápidos, submit llama a la fachada con datos correctos (fecha por defecto hoy con fake timers), muestra errores de campo y 422, banner de éxito, deshabilitado durante envío | `register-transaction-page.spec.ts`; actualizar `transactions-page.spec.ts` si cambia | Tests pasan, consultas por rol/texto |
| Actualizar docs | `docs/architecture.md` (contrato: POST /transactions, GET /categories, errores Problem); quitar de CLAUDE.md nada | Documentado |
| Verificación | - | `npm run build`, `npm run lint`, `npm test` pasan; luego security-reviewer (obligatorio en PR) |

## Riesgos y pendientes
- [PENDIENTE] Ruta final: `/transactions/new` (propuesta) vs `/register`. Se recomienda la primera.
- [PENDIENTE] Si el usuario guarda con fecha en un mes distinto al actual, el "saldo mensual estimado" (mes actual) no es correcto. Propuesta: mostrar la vista previa solo cuando la fecha cae en el mes actual, o consultar el summary del mes de la fecha elegida (`yearMonth`). Elegir una.
- [PENDIENTE] Cabecera "periodo" de la pantalla: texto estático "Diciembre 2026" (como en el shell actual) o derivado de la fecha actual. Se recomienda derivarlo.
- [PENDIENTE] Estructura de rutas: convertir `transactionsRoutes` en padre con providers compartidos (más limpio) o ruta hermana con providers duplicados.
- [RIESGO] Soltar floats: el input numérico da `number`; conversión a céntimos con `Math.round(x*100)` en `Money.fromAmount`. Cubrir con tests (0.1+0.2, 142.30).
- [RIESGO] Formato de `FieldError` (nombres `field`) y códigos exactos del back: verificar contra `openapi.yaml` y respuestas reales al implementar; mapper defensivo con fallback a mensaje genérico.
- [RIESGO] Mocks existentes de `TransactionsRepository` romperán al añadir `createTransaction`: actualizar en la misma tarea.
- [RIESGO] Fecha por defecto: zona horaria. Usar Europe/Madrid (o la local) de forma consistente y no depender del reloj real en tests.
- [RIESGO] Chips con `category.color` del back: aplicar solo si cumple `^#[0-9A-Fa-f]{6}$`; si no, color neutro (anti inyección CSS).
