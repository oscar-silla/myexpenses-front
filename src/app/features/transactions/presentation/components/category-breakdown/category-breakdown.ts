import { Component, input } from '@angular/core';
import { formatCurrency } from '../../../../../shared/util/format-currency';
import { Money } from '../../../domain/models/money';
import { CategoryBreakdown as CategoryBreakdownModel } from '../../../domain/models/statistics.model';
import { TransactionType } from '../../../domain/models/transaction.model';

const GROUP_TITLES: Record<TransactionType, string> = {
  INCOME: 'Ingresos por categoría',
  EXPENSE: 'Gastos por categoría',
};

/** Componente presentacional: desglose por categoría de cada grupo (datos de las donas). */
@Component({
  selector: 'app-category-breakdown',
  templateUrl: './category-breakdown.html',
  styleUrl: './category-breakdown.css',
})
export class CategoryBreakdown {
  readonly breakdown = input.required<CategoryBreakdownModel>();

  protected title(type: TransactionType): string {
    return GROUP_TITLES[type];
  }

  protected label(money: Money): string {
    return formatCurrency(money.amount, money.currency);
  }
}
