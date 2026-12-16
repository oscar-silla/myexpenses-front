import { NewTransaction } from '../../domain/models/new-transaction.model';
import { CreateTransactionRequestDto } from '../dto/transaction.dto';

/** NewTransaction -> cuerpo del POST. Céntimos -> decimal; `date` vacía se omite. */
export function newTransactionToRequest(transaction: NewTransaction): CreateTransactionRequestDto {
  const request: CreateTransactionRequestDto = {
    type: transaction.type,
    amount: transaction.amount.amount,
    categoryCode: transaction.categoryCode,
    description: transaction.description,
  };
  return transaction.date ? { ...request, date: transaction.date } : request;
}
