import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { EmptyState } from '../../../../../shared/ui/empty-state/empty-state';
import { Pagination } from '../../../../../shared/ui/pagination/pagination';
import { formatCurrency } from '../../../../../shared/util/format-currency';
import { TransactionsFacade } from '../../../application/facades/transactions.facade';
import { TransactionType } from '../../../domain/models/transaction.model';
import { CategoryBreakdown } from '../../components/category-breakdown/category-breakdown';
import { PeriodSummary } from '../../components/period-summary/period-summary';
import { TransactionList } from '../../components/transaction-list/transaction-list';
import { TRANSACTION_DELETED_NOTICE } from '../../navigation/navigation-notice';

/** Componente contenedor: conecta la fachada con la vista. */
@Component({
  selector: 'app-transactions-page',
  imports: [CategoryBreakdown, EmptyState, Pagination, PeriodSummary, RouterLink, TransactionList],
  templateUrl: './transactions-page.html',
  styleUrl: './transactions-page.css',
})
export class TransactionsPage implements OnInit {
  protected readonly facade = inject(TransactionsFacade);
  protected readonly formatCurrency = formatCurrency;
  /** Solo se reconoce el aviso conocido del `state` de la navegación en curso. */
  protected readonly deletedNotice =
    inject(Router).currentNavigation()?.extras.state?.['notice'] === TRANSACTION_DELETED_NOTICE;

  /** Buscador y categoría filtran en cliente sobre la página cargada. */
  protected readonly search = signal('');
  protected readonly categoryCode = signal('');

  /** Mes seleccionado (yyyy-MM) o vacío si se usa el mes actual del back. */
  protected readonly selectedMonth = computed(() => {
    const period = this.facade.period();
    return period?.kind === 'month' ? period.yearMonth : '';
  });

  protected readonly categories = computed(() => {
    const groups = this.facade.breakdown()?.groups ?? [];
    const byCode = new Map<string, string>();
    for (const group of groups) {
      for (const category of group.categories) {
        byCode.set(category.code, category.name);
      }
    }
    return [...byCode].map(([code, name]) => ({ code, name }));
  });

  protected readonly visibleTransactions = computed(() => {
    const search = this.search().trim().toLowerCase();
    return (this.facade.page()?.items ?? []).filter((transaction) => {
      if (this.categoryCode() && transaction.category.code !== this.categoryCode()) {
        return false;
      }
      return (
        !search ||
        transaction.description.toLowerCase().includes(search) ||
        transaction.category.name.toLowerCase().includes(search)
      );
    });
  });

  ngOnInit(): void {
    void this.facade.load();
  }

  /** Valor de `<input type="month">` (yyyy-MM). Vacío = mes actual del back. */
  protected onMonthChange(yearMonth: string): void {
    void this.facade.selectPeriod(yearMonth ? { kind: 'month', yearMonth } : undefined);
  }

  protected setTypeFilter(type: TransactionType | undefined): void {
    void this.facade.selectType(type);
  }

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected onCategory(event: Event): void {
    this.categoryCode.set((event.target as HTMLSelectElement).value);
  }

  protected onPageChange(page: number): void {
    void this.facade.goToPage(page);
  }
}
