import { Component, computed, input, output } from '@angular/core';

/** Paginador genérico. `page` es el índice base 0 que usa el back. */
@Component({
  selector: 'app-pagination',
  template: `
    <nav class="pagination" aria-label="Paginación">
      <button type="button" [disabled]="page() <= 0" (click)="pageChange.emit(page() - 1)">
        Anterior
      </button>
      <span>Página {{ page() + 1 }} de {{ lastPage() + 1 }}</span>
      <button type="button" [disabled]="page() >= lastPage()" (click)="pageChange.emit(page() + 1)">
        Siguiente
      </button>
    </nav>
  `,
  styles: `
    .pagination { display: flex; align-items: center; justify-content: center; gap: var(--space-md); padding: var(--space-md) 0; color: var(--color-on-surface-variant); } .pagination button { border: 1px solid var(--color-outline-variant); background: var(--color-surface-container-lowest); color: var(--color-on-surface); border-radius: var(--radius-full); padding: var(--space-xs) var(--space-md); cursor: pointer; } .pagination button:disabled { cursor: not-allowed; opacity: 0.55; }
  `,
})
export class Pagination {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly pageChange = output<number>();

  protected readonly lastPage = computed(() => Math.max(this.totalPages() - 1, 0));
}
