import { UpdateCategoryCommand } from '../../domain/models/category-command.model';
import { Category } from '../../domain/models/category.model';
import { TransactionType } from '../../domain/models/transaction.model';
import { CategoriesRepository } from '../../domain/ports/categories-repository.port';

/** Caso de uso: modificar nombre y/o color de una categoría (tipo y `code` inmutables). */
export class UpdateCategoryUseCase {
  constructor(private readonly repository: CategoriesRepository) {}

  execute(
    type: TransactionType,
    code: string,
    command: UpdateCategoryCommand,
  ): Promise<Category> {
    return this.repository.update(type, code, command);
  }
}
