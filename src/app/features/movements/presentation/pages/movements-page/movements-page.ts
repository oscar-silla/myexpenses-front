import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { EmptyState } from '../../../../../shared/ui/empty-state/empty-state';
import { formatEuro } from '../../../../../shared/util/format-euro';
import { MovementsFacade } from '../../../application/facades/movements.facade';
import { MovementType } from '../../../domain/models/movement.model';
import { calculateBalance } from '../../../domain/services/movement-rules';
import { MovementList } from '../../components/movement-list/movement-list';

export type MovementTypeFilter = 'all' | MovementType;

/** Componente contenedor: conecta la fachada con la vista y filtra en cliente. */
@Component({
  selector: 'app-movements-page',
  imports: [EmptyState, MovementList],
  templateUrl: './movements-page.html',
  styleUrl: './movements-page.css',
})
export class MovementsPage implements OnInit {
  protected readonly facade = inject(MovementsFacade);
  protected readonly formatEuro = formatEuro;

  protected readonly typeFilter = signal<MovementTypeFilter>('all');
  protected readonly search = signal('');
  protected readonly category = signal('');

  protected readonly categories = computed(() => [
    ...new Set(this.facade.movements().map((movement) => movement.category)),
  ]);

  protected readonly filteredMovements = computed(() => {
    const search = this.search().trim().toLowerCase();
    return this.facade.movements().filter((movement) => {
      if (this.typeFilter() !== 'all' && movement.type !== this.typeFilter()) {
        return false;
      }
      if (this.category() && movement.category !== this.category()) {
        return false;
      }
      return (
        !search ||
        movement.description.toLowerCase().includes(search) ||
        movement.category.toLowerCase().includes(search)
      );
    });
  });

  protected readonly filteredBalance = computed(() =>
    calculateBalance(this.filteredMovements()),
  );

  ngOnInit(): void {
    void this.facade.load();
  }

  protected setTypeFilter(filter: MovementTypeFilter): void {
    this.typeFilter.set(filter);
  }

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected onCategory(event: Event): void {
    this.category.set((event.target as HTMLSelectElement).value);
  }
}
