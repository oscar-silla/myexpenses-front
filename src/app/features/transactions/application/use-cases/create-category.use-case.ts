import { CreateCategoryCommand } from '../../domain/models/category-command.model';
import { Category } from '../../domain/models/category.model';
import { CategoriesRepository } from '../../domain/ports/categories-repository.port';

/** Caso de uso: crear una categoría (el `code` lo genera el servidor). */
export class CreateCategoryUseCase {
  constructor(private readonly repository: CategoriesRepository) {}

  execute(command: CreateCategoryCommand): Promise<Category> {
    return this.repository.create(command);
  }
}
