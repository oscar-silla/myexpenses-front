import { Component, computed, inject, OnInit } from '@angular/core';
import { EmptyState } from '../../../../../shared/ui/empty-state/empty-state';
import { Pagination } from '../../../../../shared/ui/pagination/pagination';
import { TransactionsFacade } from '../../../application/facades/transactions.facade';
import { TransactionType } from '../../../domain/models/transaction.model';
import { CategoryBreakdown } from '../../components/category-breakdown/category-breakdown';
import { PeriodSummary } from '../../components/period-summary/period-summary';
import { TransactionList } from '../../components/transaction-list/transaction-list';

/** Componente contenedor: conecta la fachada con la vista. */
@Component({
  selector: 'app-transactions-page',
  imports: [CategoryBreakdown, EmptyState, Pagination, PeriodSummary, TransactionList],
  templateUrl: './transactions-page.html',
  styleUrl: './transactions-page.css',
})
export class TransactionsPage implements OnInit {
  protected readonly facade = inject(TransactionsFacade);

  /** Mes seleccionado (yyyy-MM) o vacío si se usa el mes actual del back. */
  protected readonly selectedMonth = computed(() => {
    const period = this.facade.period();
    return period?.kind === 'month' ? period.yearMonth : '';
  });

  ngOnInit(): void {
    void this.facade.load();
  }

  /** Valor de `<input type="month">` (yyyy-MM). Vacío = mes actual del back. */
  protected onMonthChange(yearMonth: string): void {
    void this.facade.selectPeriod(yearMonth ? { kind: 'month', yearMonth } : undefined);
  }

  protected onTypeChange(value: string): void {
    void this.facade.selectType(value === '' ? undefined : (value as TransactionType));
  }

  protected onPageChange(page: number): void {
    void this.facade.goToPage(page);
  }
}
