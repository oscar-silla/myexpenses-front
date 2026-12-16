import { Category } from '../../domain/models/category.model';
import { TransactionType } from '../../domain/models/transaction.model';
import { CategoriesRepository } from '../../domain/ports/categories-repository.port';

/** Caso de uso: listar el catálogo de categorías, opcionalmente de un tipo. */
export class ListCategoriesUseCase {
  constructor(private readonly repository: CategoriesRepository) {}

  execute(type?: TransactionType): Promise<readonly Category[]> {
    return this.repository.list(type);
  }
}
