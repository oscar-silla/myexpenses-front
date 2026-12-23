/** Formas en las que la API (/api/v1) devuelve las transacciones. No salen de infrastructure/. */
export type TransactionTypeDto = 'INCOME' | 'EXPENSE';

export interface CategoryRefDto {
  code: string;
  name: string;
  color: string;
}

export interface PeriodDto {
  from: string;
  to: string;
}

export interface TransactionDto {
  id: string;
  type: TransactionTypeDto;
  amount: number;
  signedAmount: number;
  currency: string;
  description: string;
  date: string;
  category: CategoryRefDto;
  createdAt: string;
}

export interface TransactionPageDto {
  period: PeriodDto;
  items: TransactionDto[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/** Cuerpo de POST /transactions. `date` ausente = hoy (Europe/Madrid). */
export interface CreateTransactionRequestDto {
  type: TransactionTypeDto;
  amount: number;
  categoryCode: string;
  description: string;
  date?: string;
}

/** Cuerpo de PUT /transactions/{id}. Todos los campos son obligatorios. */
export interface UpdateTransactionRequestDto {
  type: TransactionTypeDto;
  amount: number;
  categoryCode: string;
  description: string;
  date: string;
}
