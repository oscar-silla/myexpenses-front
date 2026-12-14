import { Component, input } from '@angular/core';

/** Estado vacío reutilizable para listas sin elementos. */
@Component({
  selector: 'app-empty-state',
  template: `<p class="empty-state">{{ message() }}</p>`,
  styles: `.empty-state { color: #575249; }`,
})
export class EmptyState {
  readonly message = input('No hay elementos que mostrar.');
}
