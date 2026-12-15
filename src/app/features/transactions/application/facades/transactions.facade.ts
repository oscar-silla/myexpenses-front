import { inject, Injectable, signal } from '@angular/core';
import { CategoryBreakdown, PeriodSummary } from '../../domain/models/statistics.model';
import { PeriodSelection } from '../../domain/models/transaction-query.model';
import { TransactionPage, TransactionType } from '../../domain/models/transaction.model';
import { GetCategoryBreakdownUseCase } from '../use-cases/get-category-breakdown.use-case';
import { GetPeriodSummaryUseCase } from '../use-cases/get-period-summary.use-case';
import { GetTransactionsUseCase } from '../use-cases/get-transactions.use-case';

/**
 * Fachada de la feature: expone el estado con Signals y orquesta los
 * casos de uso. La presentación solo habla con esta clase.
 *
 * El periodo ausente significa "mes actual" (decide el back).
 */
@Injectable()
export class TransactionsFacade {
  private readonly getTransactions = inject(GetTransactionsUseCase);
  private readonly getPeriodSummary = inject(GetPeriodSummaryUseCase);
  private readonly getCategoryBreakdown = inject(GetCategoryBreakdownUseCase);

  private readonly pageState = signal<TransactionPage | null>(null);
  private readonly summaryState = signal<PeriodSummary | null>(null);
  private readonly breakdownState = signal<CategoryBreakdown | null>(null);
  private readonly loadingState = signal(false);
  private readonly errorState = signal<string | null>(null);
  private readonly periodState = signal<PeriodSelection | undefined>(undefined);
  private readonly typeState = signal<TransactionType | undefined>(undefined);

  readonly page = this.pageState.asReadonly();
  readonly summary = this.summaryState.asReadonly();
  readonly breakdown = this.breakdownState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly period = this.periodState.asReadonly();
  readonly type = this.typeState.asReadonly();

  /** Evita que una respuesta antigua pise a otra más reciente. */
  private requestId = 0;

  /** Carga lista, resumen y desglose del periodo actual. */
  load(): Promise<void> {
    const period = this.periodState();
    return this.run(
      () =>
        Promise.all([
          this.getTransactions.execute({ period, type: this.typeState(), page: 0 }),
          this.getPeriodSummary.execute(period),
          this.getCategoryBreakdown.execute(period),
        ]),
      ([page, summary, breakdown]) => {
        this.pageState.set(page);
        this.summaryState.set(summary);
        this.breakdownState.set(breakdown);
      },
    );
  }

  selectPeriod(period: PeriodSelection | undefined): Promise<void> {
    this.periodState.set(period);
    return this.load();
  }

  /** Filtra solo la lista; el resumen y el desglose siempre cubren ambos tipos. */
  selectType(type: TransactionType | undefined): Promise<void> {
    this.typeState.set(type);
    return this.goToPage(0);
  }

  /** Cambia de página (base 0) sin recargar las estadísticas. */
  goToPage(page: number): Promise<void> {
    return this.run(
      () =>
        this.getTransactions.execute({
          period: this.periodState(),
          type: this.typeState(),
          page,
          size: this.pageState()?.size,
        }),
      (result) => this.pageState.set(result),
    );
  }

  private async run<T>(fetch: () => Promise<T>, apply: (result: T) => void): Promise<void> {
    const id = ++this.requestId;
    this.loadingState.set(true);
    this.errorState.set(null);
    try {
      const result = await fetch();
      if (id === this.requestId) {
        apply(result);
      }
    } catch {
      if (id === this.requestId) {
        this.errorState.set('No se han podido cargar las transacciones.');
      }
    } finally {
      if (id === this.requestId) {
        this.loadingState.set(false);
      }
    }
  }
}
