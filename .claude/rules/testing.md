# Testing (Vitest + TestBed)

- Todo caso de uso, mapper y fachada nuevo tiene `*.spec.ts` junto al archivo. Todo componente con lógica, también.
- Casos de uso: puerto **mockeado** (sin Angular ni HTTP). Mappers: casos límite (nulos, importes en céntimos, fechas).
- Componentes: prueba comportamiento observable (DOM, outputs), no detalles internos. Consulta por rol/texto, no por clases CSS.
- Patrón Arrange–Act–Assert; un comportamiento por `it`, nombres descriptivos en español o inglés (consistente con el archivo).
- Sin dependencias de red, reloj real ni orden entre tests; fija fechas con `vi.useFakeTimers()`/`vi.setSystemTime`.
- Un bug corregido añade un test que fallaba antes del arreglo.
- Cubre rutas felices, vacíos, errores del back y estados de carga.
- Si el test revela un bug de producción, repórtalo; no debilites el test para que pase.
