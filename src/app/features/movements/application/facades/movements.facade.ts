import { computed, inject, Injectable, signal } from '@angular/core';
import { Movement } from '../../domain/models/movement.model';
import { calculateBalance } from '../../domain/services/movement-rules';
import { GetMovementsUseCase } from '../use-cases/get-movements.use-case';

/**
 * Fachada de la feature: expone el estado con Signals y orquesta los
 * casos de uso. La presentación solo habla con esta clase.
 */
@Injectable()
export class MovementsFacade {
  private readonly getMovements = inject(GetMovementsUseCase);

  private readonly movementsState = signal<Movement[]>([]);
  private readonly loadingState = signal(false);
  private readonly errorState = signal<string | null>(null);

  readonly movements = this.movementsState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly balance = computed(() => calculateBalance(this.movementsState()));

  async load(): Promise<void> {
    this.loadingState.set(true);
    this.errorState.set(null);
    try {
      this.movementsState.set(await this.getMovements.execute());
    } catch {
      this.errorState.set('No se han podido cargar los movimientos.');
    } finally {
      this.loadingState.set(false);
    }
  }
}
