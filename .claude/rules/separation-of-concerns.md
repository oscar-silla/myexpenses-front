# Separación de responsabilidades por archivo

Cada componente son **tres archivos** con una única responsabilidad:

```
transaction-list/
  transaction-list.ts     # solo lógica (clase, signals, inputs/outputs)
  transaction-list.html   # solo estructura
  transaction-list.css    # solo estilos
```

- Prohibido `template:` y `styles:` inline en `@Component`; usa `templateUrl` y `styleUrl`.
- Prohibido HTML en strings dentro de `.ts` y `style=""` / `<style>` en el HTML.
- El `.html` no contiene lógica de negocio ni estilos; el `.css` no depende de la estructura interna de otros componentes (nada de `::ng-deep`).
- Estilos con **clases** (BEM o similar) y **variables CSS** (`--color-*`, `--space-*`) definidas en `src/styles.css`; no colores/medidas mágicos repetidos.
- Estilos encapsulados por componente (`ViewEncapsulation.Emulated` por defecto). Solo estilos globales (reset, tokens, tipografía) en `styles.css`.
- Mobile-first con `@media (min-width: …)`.
