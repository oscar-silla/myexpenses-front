import { CategoryActivity } from '../models/category-activity.model';
import {
  CreateCategoryCommand,
  UpdateCategoryCommand,
} from '../models/category-command.model';
import { Category } from '../models/category.model';
import { PeriodSelection } from '../models/transaction-query.model';
import { TransactionType } from '../models/transaction.model';

/**
 * Puerto de salida de categorías: catálogo para Registrar y gestión
 * (actividad del periodo, alta, modificación y borrado).
 * Las operaciones de escritura lanzan `CategoryException` ante un rechazo del back.
 */
export abstract class CategoriesRepository {
  abstract list(type?: TransactionType): Promise<readonly Category[]>;
  abstract listActivity(
    period?: PeriodSelection,
  ): Promise<readonly CategoryActivity[]>;
  abstract create(command: CreateCategoryCommand): Promise<Category>;
  abstract update(
    type: TransactionType,
    code: string,
    command: UpdateCategoryCommand,
  ): Promise<Category>;
  abstract delete(
    type: TransactionType,
    code: string,
    deleteTransactions: boolean,
  ): Promise<void>;
}
