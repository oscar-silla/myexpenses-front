# Reglas Angular (versión moderna)

- Todos los componentes, directivas y pipes son **standalone** (no `NgModule`; no pongas `standalone: true`, es el valor por defecto).
- Estado con **Signals**: `signal`, `computed`, `effect` (solo para efectos laterales, nunca para derivar estado → usa `computed`). `linkedSignal` para estado derivable y escribible.
- `input()`, `output()`, `model()` y `viewChild()`; prohibido `@Input`, `@Output`, `@ViewChild` y `@HostBinding/@HostListener` (usa el objeto `host` del decorador).
- Plantillas con control flow nativo: `@if`, `@for` (siempre con `track` por id estable), `@switch`, `@defer` para carga diferida. Prohibido `*ngIf/*ngFor/*ngSwitch`.
- `ChangeDetectionStrategy.OnPush` en todos los componentes.
- Inyección con `inject()`, no por constructor.
- Rutas **lazy** (`loadComponent` / `loadChildren`) por feature.
- Formularios **reactivos y tipados** (`FormGroup`/`FormControl` con tipos); evita `any`.
- Sin `ngClass`/`ngStyle`: usa `[class.x]` / `[style.x]`.
- `NgOptimizedImage` para imágenes estáticas.
- Prefiere `httpResource`/`resource` o `toSignal` para lectura de datos en la capa de presentación/fachada; RxJS solo donde aporte (streams, debounce, cancelación). Cancela/limpia suscripciones con `takeUntilDestroyed`.
- Plantillas sin lógica: nada de llamadas a métodos costosos; usa `computed` o pipes puros.
- Accesibilidad: AXE/WCAG AA, elementos semánticos, `aria-*` cuando haga falta (ya hay lint `templateAccessibility`).
- Selectores con prefijo `app-`, nombres de archivo en kebab-case sin sufijo redundante (`transaction-list.ts`).
