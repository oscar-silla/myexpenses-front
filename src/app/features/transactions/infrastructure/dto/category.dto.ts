import { TransactionTypeDto } from './transaction.dto';

export interface CategoryDto {
  code: string;
  name: string;
  type: TransactionTypeDto;
  color: string;
}

export interface CategoryListResponseDto {
  items: CategoryDto[];
}
