import { TransactionType } from '../../domain/models/transaction.model';
import { CategoriesRepository } from '../../domain/ports/categories-repository.port';

/**
 * Caso de uso: eliminar una categoría. Con `deleteTransactions` el back
 * borra también sus movimientos; sin él responde `in-use` si los tiene.
 */
export class DeleteCategoryUseCase {
  constructor(private readonly repository: CategoriesRepository) {}

  execute(
    type: TransactionType,
    code: string,
    deleteTransactions: boolean,
  ): Promise<void> {
    return this.repository.delete(type, code, deleteTransactions);
  }
}
