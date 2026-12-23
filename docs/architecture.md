# Arquitectura del frontend

Equivalente a hexagonal + DDD de backend, adaptado a Angular. Cada
feature vive en `src/app/features/<feature>/` con cuatro capas:

```text
features/transactions/
  domain/          Entidades, value objects, reglas puras y puertos.
                   TypeScript puro: prohibido importar @angular/*.
  application/     Casos de uso y fachadas (Signals) que orquestan puertos.
  infrastructure/  Adaptadores HTTP, DTOs y mappers DTO <-> dominio.
  presentation/    Páginas (contenedores), componentes y rutas lazy.
                   Solo el archivo de rutas enlaza puerto -> adaptador.
core/              Servicios transversales (http, layout).
shared/            UI y utilidades reutilizables sin lógica de negocio.
```

## Regla de dependencias

```text
presentation -> application -> domain <- infrastructure
```

El dominio no importa nada de Angular ni de otras capas. Las fronteras
están forzadas por ESLint con `no-restricted-imports` en
`eslint.config.js`:

- `domain/` no importa `@angular/*`, `application/`, `infrastructure/`
  ni `presentation/`.
- `application/` no importa `infrastructure/` ni `presentation/`.
- `presentation/` no importa `infrastructure/` (salvo el archivo de
  rutas, que es el composition root de la feature).

Los puertos son clases abstractas del dominio que actúan también como
token de inyección de Angular, para no necesitar `InjectionToken` (que
obligaría al dominio a importar `@angular/core`).

## Cómo añadir una nueva feature

1. Copia la estructura de `features/transactions/` a
   `features/<nueva-feature>/`.
2. Define el modelo y el puerto en `domain/` (TypeScript puro).
3. Escribe los casos de uso y la fachada en `application/`.
4. Implementa el adaptador HTTP, el DTO y el mapper en
   `infrastructure/`, con su spec del mapper.
5. Crea la página y los componentes en `presentation/` y enlaza
   puerto -> adaptador en `<nueva-feature>.routes.ts`.
6. Registra la ruta lazy en `src/app/app.routes.ts`.
7. Añade el spec del caso de uso con el puerto mockeado y comprueba
   que `npm run build`, `npm run lint` y `npm test` pasan.

## Contrato con el back

El back (`myexpenses-back`) guarda el dominio real; el front se alinea con
su OpenAPI (`/api/v1`):

- Nombres y tipos iguales: `Transaction`, `TransactionType` (`INCOME` |
  `EXPENSE`), `CategoryRef`, `Period`.
- Los importes llegan como `amount` (magnitud positiva), `signedAmount` y
  `currency`; en dominio son `Money` (céntimos + moneda).
- `GET /transactions` devuelve una página (`items`, `page`, `size`,
  `totalElements`, `totalPages`; `page` base 0) ya ordenada por el back.
- `GET /transactions/summary` y `/by-category` alimentan el resumen y las
  dos donas; el front no recalcula saldos ni porcentajes.
- Periodo: `yearMonth` o `from`+`to` (excluyentes); sin periodo = mes
  actual. Se modela con la unión `PeriodSelection`.
- `API_BASE_URL` apunta a `http://localhost:8080/api/v1`; el back permite
  el origen `http://localhost:4200` por CORS
  (`myexpenses.cors.allowed-origins`).
- `POST /transactions` registra un movimiento: `type`, `amount` (decimal
  entre 0,01 y 999999999,99; en dominio `Money` en céntimos, se convierte
  solo en `new-transaction.mapper`), `categoryCode` (max. 32),
  `description` (1-60) y `date` opcional (yyyy-MM-dd; si falta el back usa
  hoy en Europe/Madrid y el front la omite). Responde 201 con la
  `Transaction` creada.
- `GET /transactions/{id}` devuelve la `Transaction`; `PUT /transactions/{id}`
  la reemplaza (`type`, `amount` entre 0,01 y 999999999,99, `categoryCode`,
  `description` 1-60 y `date`, todos obligatorios; el cuerpo lo genera
  `transaction-update.mapper`) y responde 200; `DELETE /transactions/{id}`
  responde 204. El `id` es un UUID: el front lo valida antes de llamar y lo
  codifica en la URL.
- `date` (alta y edición) solo admite de 1900-01-01 a 2100-12-31
  (`DATE_MIN`/`DATE_MAX`); fuera de rango el back responde 400
  `INVALID_DATE`. Un movimiento antiguo fuera de rango se puede borrar, pero
  no guardar sin corregir la fecha.
- `GET /categories` acepta `type` y periodo (`yearMonth` o `from`+`to`, mes
  actual por defecto) y devuelve `{ items: Category[] }` (`code`, `name`,
  `type`, `color`, mas `transactionCount`, `total` y `currency` del periodo).
  El mapper sustituye colores que no cumplan `#RRGGBB` por un neutro (anti
  inyeccion CSS) y trata actividad ausente o no numerica como cero. El
  catalogo y su gestion viven dentro de `features/transactions`.
- Gestion de categorias: `POST /categories` (`name`, `type`, `color`; el
  `code` opaco lo genera el servidor), `PATCH /categories/{type}/{code}`
  (`name` y/o `color`; tipo y `code` inmutables) y
  `DELETE /categories/{type}/{code}` (con `?deleteTransactions=true` borra
  tambien los movimientos). Errores por `code` estable:
  `CATEGORY_ALREADY_EXISTS` 409, `CATEGORY_NOT_FOUND` 404,
  `CATEGORY_IN_USE` 409 y `VALIDATION_ERROR` 400 con errores por campo;
  `problem.mapper` los traduce a `CategoryError` y el puerto lanza
  `CategoryException`. El conteo de actividad es del periodo, no historico:
  la confirmacion de borrado no promete una cifra total.
- Errores `application/problem+json` (RFC 9457): `status`, `code` estable y
  `errors[{field, message}]`. `problem.mapper` los traduce a
  `CreateTransactionError` (`validation` con errores por campo en espanol
  para `VALIDATION_ERROR`/`INVALID_AMOUNT`/`INVALID_DESCRIPTION` con 400,
  `category-not-found` para `CATEGORY_NOT_FOUND` (404; antes 422, se discrimina por `code`), `unknown` para 5xx,
  red o cuerpos que no sean Problem). El puerto lanza
  `CreateTransactionException`; la presentacion nunca ve `HttpErrorResponse`.
  `INVALID_DATE` (400) se traduce a un error del campo `date` con el rango.
  En `/transactions/{id}` los 404 se discriminan por `code`:
  `TRANSACTION_NOT_FOUND` es `not-found` (el movimiento no existe) y
  `CATEGORY_NOT_FOUND` es un error del campo categoría (se recarga el
  catálogo); el puerto lanza `EditTransactionException`. El texto de error del
  back nunca se muestra.
- Saldo estimado de "Registrar": `GET /transactions/summary?yearMonth=` del
  mes de la fecha elegida (sin fecha valida = mes actual) + importe con
  signo (+ ingreso, - gasto), sumado en centimos por `estimateBalance`.

## Rutas de la feature

`transactionsRoutes` es una ruta padre sin componente que aporta los
puertos, adaptadores y casos de uso compartidos; cada pantalla aporta su
fachada:

- `/transactions` -> `TransactionsPage` + `TransactionsFacade`.
- `/transactions/new` (lazy, acepta `?type=INCOME|EXPENSE`) ->
  `RegisterTransactionPage` + `RegisterTransactionFacade`.
- `/transactions/:id/edit` (lazy) -> `EditTransactionPage` +
  `EditTransactionFacade` y los casos de uso get/update/delete. Con
  `?confirm=delete` solo abre la confirmación de borrado. Tras borrar vuelve a
  `/transactions` con el aviso en el `state` de navegación; el listado recarga
  lista y totales al entrar (no hay caché).
- `/categories` (lazy, `categoriesRoutes` con los mismos puertos compartidos)
  -> `CategoriesPage` + `CategoriesFacade`.
