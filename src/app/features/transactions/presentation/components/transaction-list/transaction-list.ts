import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatCurrency } from '../../../../../shared/util/format-currency';
import { Transaction } from '../../../domain/models/transaction.model';

/** Componente presentacional: solo recibe datos y los pinta. */
@Component({
  selector: 'app-transaction-list',
  imports: [RouterLink],
  templateUrl: './transaction-list.html',
  styleUrl: './transaction-list.css',
})
export class TransactionList {
  readonly transactions = input.required<readonly Transaction[]>();

  protected signedAmountLabel(transaction: Transaction): string {
    return formatCurrency(transaction.signedAmount.amount, transaction.signedAmount.currency);
  }

  protected shortDate(transaction: Transaction): string {
    const date = new Date(`${transaction.date}T00:00:00`);
    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'short',
    }).format(date);
  }
}
