import { PeriodDto, TransactionTypeDto } from './transaction.dto';

export interface PeriodSummaryDto {
  period: PeriodDto;
  currency: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export interface CategoryBreakdownItemDto {
  code: string;
  name: string;
  color: string;
  amount: number;
  percentage: number;
}

export interface CategoryBreakdownGroupDto {
  type: TransactionTypeDto;
  total: number;
  categories: CategoryBreakdownItemDto[];
}

export interface CategoryBreakdownDto {
  period: PeriodDto;
  currency: string;
  groups: CategoryBreakdownGroupDto[];
}
