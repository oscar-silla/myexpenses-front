import { computed, inject, Injectable, signal } from '@angular/core';
import { Category } from '../../domain/models/category.model';
import {
  CreateTransactionException,
  FieldErrors,
} from '../../domain/models/create-transaction-error.model';
import { estimateBalance } from '../../domain/models/estimated-balance';
import { Money } from '../../domain/models/money';
import { NewTransaction } from '../../domain/models/new-transaction.model';
import { PeriodSummary } from '../../domain/models/statistics.model';
import { PeriodSelection } from '../../domain/models/transaction-query.model';
import { Transaction, TransactionType } from '../../domain/models/transaction.model';
import { CreateTransactionUseCase } from '../use-cases/create-transaction.use-case';
import { GetPeriodSummaryUseCase } from '../use-cases/get-period-summary.use-case';
import { ListCategoriesUseCase } from '../use-cases/list-categories.use-case';

const ISO_DATE = /^(\d{4}-\d{2})-\d{2}$/;
const DEFAULT_CURRENCY = 'EUR';

/**
 * Fachada de "Registrar transacción": categorías del tipo elegido, saldo
 * del mes de la fecha elegida (para la vista previa) y envío con errores
 * de campo. La presentación solo habla con esta clase.
 */
@Injectable()
export class RegisterTransactionFacade {
  private readonly listCategories = inject(ListCategoriesUseCase);
  private readonly createTransaction = inject(CreateTransactionUseCase);
  private readonly getPeriodSummary = inject(GetPeriodSummaryUseCase);

  private readonly typeState = signal<TransactionType>('EXPENSE');
  private readonly categoriesState = signal<readonly Category[]>([]);
  private readonly categoriesLoadingState = signal(false);
  private readonly categoriesErrorState = signal<string | null>(null);
  private readonly balanceState = signal<PeriodSummary | null>(null);
  private readonly balanceLoadingState = signal(false);
  private readonly balanceErrorState = signal<string | null>(null);
  private readonly draftAmountState = signal<number | null>(null);
  private readonly submittingState = signal(false);
  private readonly successState = signal<Transaction | null>(null);
  private readonly fieldErrorsState = signal<FieldErrors>({});
  private readonly formErrorState = signal<string | null>(null);

  readonly type = this.typeState.asReadonly();
  readonly categories = this.categoriesState.asReadonly();
  readonly categoriesLoading = this.categoriesLoadingState.asReadonly();
  readonly categoriesError = this.categoriesErrorState.asReadonly();
  /** Resumen del mes de la fecha elegida; null mientras carga o si falló. */
  readonly balance = this.balanceState.asReadonly();
  readonly balanceLoading = this.balanceLoadingState.asReadonly();
  readonly balanceError = this.balanceErrorState.asReadonly();
  readonly submitting = this.submittingState.asReadonly();
  /** Última transacción creada con éxito. */
  readonly success = this.successState.asReadonly();
  readonly fieldErrors = this.fieldErrorsState.asReadonly();
  readonly formError = this.formErrorState.asReadonly();

  readonly currency = computed(() => this.balanceState()?.balance.currency ?? DEFAULT_CURRENCY);

  /** Sin categorías cargadas (o con error) o enviando, no se puede guardar. */
  readonly canSubmit = computed(
    () =>
      !this.submittingState() &&
      this.categoriesErrorState() === null &&
      this.categoriesState().length > 0,
  );

  /** Saldo del mes + importe con signo del borrador; null si no hay saldo cargado. */
  readonly estimatedBalance = computed<Money | null>(() => {
    const summary = this.balanceState();
    if (!summary) {
      return null;
    }
    const draft = this.draftAmountState();
    const amount = draft !== null && Number.isFinite(draft) && draft > 0 ? draft : 0;
    return estimateBalance(
      summary.balance,
      this.typeState(),
      Money.fromAmount(amount, summary.balance.currency),
    );
  });

  /** Mes (yyyy-MM) del saldo cargado o pedido; '' = mes actual del back. */
  private balanceKey: string | null = null;
  private categoriesRequestId = 0;
  private balanceRequestId = 0;

  /** Carga inicial: categorías del tipo y saldo del mes de la fecha. */
  async start(type: TransactionType, date: string): Promise<void> {
    this.typeState.set(type);
    await Promise.all([this.loadCategories(), this.selectDate(date)]);
  }

  selectType(type: TransactionType): Promise<void> {
    if (type === this.typeState()) {
      return Promise.resolve();
    }
    this.typeState.set(type);
    return this.loadCategories();
  }

  /** Recalcula el saldo solo si la fecha cae en otro mes (fecha vacía/inválida = mes actual). */
  selectDate(date: string): Promise<void> {
    const key = ISO_DATE.exec(date)?.[1] ?? '';
    if (key === this.balanceKey) {
      return Promise.resolve();
    }
    this.balanceKey = key;
    return this.loadBalance(true);
  }

  reloadCategories(): Promise<void> {
    return this.loadCategories();
  }

  reloadBalance(): Promise<void> {
    return this.loadBalance(true);
  }

  setDraftAmount(amount: number | null): void {
    this.draftAmountState.set(amount);
  }

  /** Registra la transacción. Devuelve true si el back la aceptó. Ignora envíos concurrentes. */
  async submit(transaction: NewTransaction): Promise<boolean> {
    if (this.submittingState()) {
      return false;
    }
    this.submittingState.set(true);
    this.successState.set(null);
    this.fieldErrorsState.set({});
    this.formErrorState.set(null);
    let created = false;
    try {
      this.successState.set(await this.createTransaction.execute(transaction));
      created = true;
    } catch (error) {
      this.applyError(error);
    } finally {
      this.submittingState.set(false);
    }
    if (created) {
      await this.loadBalance(false);
    }
    return created;
  }

  private applyError(error: unknown): void {
    const failure = error instanceof CreateTransactionException ? error.error : { kind: 'unknown' as const };
    switch (failure.kind) {
      case 'validation':
        this.fieldErrorsState.set(failure.fieldErrors);
        this.formErrorState.set('Revisa los datos del formulario.');
        break;
      case 'category-not-found':
        this.fieldErrorsState.set({ categoryCode: 'La categoría seleccionada ya no existe.' });
        this.formErrorState.set('La categoría seleccionada ya no existe.');
        void this.loadCategories();
        break;
      default:
        this.formErrorState.set('No se ha podido registrar la transacción. Inténtalo de nuevo.');
    }
  }

  private async loadCategories(): Promise<void> {
    const id = ++this.categoriesRequestId;
    this.categoriesLoadingState.set(true);
    this.categoriesErrorState.set(null);
    this.categoriesState.set([]);
    try {
      const categories = await this.listCategories.execute(this.typeState());
      if (id === this.categoriesRequestId) {
        this.categoriesState.set(categories);
      }
    } catch {
      if (id === this.categoriesRequestId) {
        this.categoriesErrorState.set('No se han podido cargar las categorías.');
      }
    } finally {
      if (id === this.categoriesRequestId) {
        this.categoriesLoadingState.set(false);
      }
    }
  }

  /** `clear`: vacía el saldo anterior (cambio de mes); falso al refrescar tras guardar. */
  private async loadBalance(clear: boolean): Promise<void> {
    const id = ++this.balanceRequestId;
    const period: PeriodSelection | undefined = this.balanceKey
      ? { kind: 'month', yearMonth: this.balanceKey }
      : undefined;
    this.balanceLoadingState.set(true);
    this.balanceErrorState.set(null);
    if (clear) {
      this.balanceState.set(null);
    }
    try {
      const summary = await this.getPeriodSummary.execute(period);
      if (id === this.balanceRequestId) {
        this.balanceState.set(summary);
      }
    } catch {
      if (id === this.balanceRequestId) {
        this.balanceErrorState.set('No se ha podido calcular el saldo estimado.');
      }
    } finally {
      if (id === this.balanceRequestId) {
        this.balanceLoadingState.set(false);
      }
    }
  }
}
