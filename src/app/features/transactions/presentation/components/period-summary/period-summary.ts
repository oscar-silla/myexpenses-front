import { Component, input } from '@angular/core';
import { formatCurrency } from '../../../../../shared/util/format-currency';
import { PeriodSummary as PeriodSummaryModel } from '../../../domain/models/statistics.model';
import { Money } from '../../../domain/models/money';

/** Componente presentacional: ingresos, gastos y saldo del periodo. */
@Component({
  selector: 'app-period-summary',
  template: `
    <dl class="period-summary">
      <div>
        <dt>Ingresos</dt>
        <dd>{{ label(summary().totalIncome) }}</dd>
      </div>
      <div>
        <dt>Gastos</dt>
        <dd>{{ label(summary().totalExpense) }}</dd>
      </div>
      <div>
        <dt>Saldo</dt>
        <dd class="balance">{{ label(summary().balance) }}</dd>
      </div>
    </dl>
  `,
  styles: `
    .period-summary { display: flex; flex-wrap: wrap; gap: var(--space-xl); margin: 0; padding: var(--space-lg); background: var(--color-surface-container-lowest); border: 1px solid var(--color-outline-variant); border-radius: var(--radius-lg); }
    .period-summary dt { color: var(--color-on-surface-variant); }
    .period-summary dd { margin: 0; font-family: var(--font-display); font-size: 22px; font-weight: 600; font-variant-numeric: tabular-nums; }
  `,
})
export class PeriodSummary {
  readonly summary = input.required<PeriodSummaryModel>();

  protected label(money: Money): string {
    return formatCurrency(money.amount, money.currency);
  }
}
