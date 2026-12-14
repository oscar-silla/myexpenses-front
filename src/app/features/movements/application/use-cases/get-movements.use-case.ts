import { Movement } from '../../domain/models/movement.model';
import { MovementsRepository } from '../../domain/ports/movements-repository.port';

/** Caso de uso: obtener los movimientos, del más reciente al más antiguo. */
export class GetMovementsUseCase {
  constructor(private readonly repository: MovementsRepository) {}

  async execute(): Promise<Movement[]> {
    const movements = await this.repository.getMovements();
    return [...movements].sort((a, b) => b.date.localeCompare(a.date));
  }
}
