import { Component, input } from '@angular/core';
import { formatCurrency } from '../../../../../shared/util/format-currency';
import { Transaction } from '../../../domain/models/transaction.model';

/** Componente presentacional: solo recibe datos y los pinta. */
@Component({
  selector: 'app-transaction-list',
  templateUrl: './transaction-list.html',
  styleUrl: './transaction-list.css',
})
export class TransactionList {
  readonly transactions = input.required<readonly Transaction[]>();

  protected signedAmountLabel(transaction: Transaction): string {
    return formatCurrency(transaction.signedAmount.amount, transaction.signedAmount.currency);
  }
}
