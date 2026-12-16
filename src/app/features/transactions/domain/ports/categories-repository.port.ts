import { Category } from '../models/category.model';
import { TransactionType } from '../models/transaction.model';

/** Puerto de salida del catálogo de categorías (solo lectura). */
export abstract class CategoriesRepository {
  abstract list(type?: TransactionType): Promise<readonly Category[]>;
}
