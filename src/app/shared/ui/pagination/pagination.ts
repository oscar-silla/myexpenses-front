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
    .pagination { display: flex; align-items: center; justify-content: center; gap: 1rem; padding: 1rem 0; }
  `,
})
export class Pagination {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly pageChange = output<number>();

  protected readonly lastPage = computed(() => Math.max(this.totalPages() - 1, 0));
}
