import { TransactionTypeDto } from './transaction.dto';

export interface CategoryDto {
  code: string;
  name: string;
  type: TransactionTypeDto;
  color: string;
  /** Actividad del periodo; presente en GET /categories. */
  transactionCount?: number;
  total?: number;
  currency?: string;
}

export interface CategoryListResponseDto {
  items: CategoryDto[];
}

export interface CreateCategoryRequestDto {
  name: string;
  type: TransactionTypeDto;
  color: string;
}

export interface UpdateCategoryRequestDto {
  name?: string;
  color?: string;
}
