import { TransactionUpdate } from '../../domain/models/transaction-update.model';
import { UpdateTransactionRequestDto } from '../dto/transaction.dto';

/** TransactionUpdate -> cuerpo del PUT. Céntimos -> decimal. */
export function transactionUpdateToRequest(data: TransactionUpdate): UpdateTransactionRequestDto {
  return {
    type: data.type,
    amount: data.amount.amount,
    categoryCode: data.categoryCode,
    description: data.description,
    date: data.date,
  };
}
