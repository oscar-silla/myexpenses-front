import { CategoryActivity } from '../../domain/models/category-activity.model';
import { PeriodSelection } from '../../domain/models/transaction-query.model';
import { CategoriesRepository } from '../../domain/ports/categories-repository.port';

/** Caso de uso: listar categorías con su actividad del periodo. */
export class ListCategoryActivityUseCase {
  constructor(private readonly repository: CategoriesRepository) {}

  execute(period?: PeriodSelection): Promise<readonly CategoryActivity[]> {
    return this.repository.listActivity(period);
  }
}
