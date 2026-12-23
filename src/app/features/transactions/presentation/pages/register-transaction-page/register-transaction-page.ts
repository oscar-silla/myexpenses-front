import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { formatCurrency } from '../../../../../shared/util/format-currency';
import { monthLabel, todayIso } from '../../../../../shared/util/local-date';
import { RegisterTransactionFacade } from '../../../application/facades/register-transaction.facade';
import { Money } from '../../../domain/models/money';
import {
  DATE_MAX,
  DATE_MIN,
  DESCRIPTION_MAX_LENGTH,
} from '../../../domain/models/new-transaction.model';
import { TransactionType } from '../../../domain/models/transaction.model';
import { TypeToggle } from '../../components/type-toggle/type-toggle';
import {
  createTransactionForm,
  errorSummaryMessages,
  TransactionFormField,
  visibleFieldErrors,
} from '../../forms/transaction-form';

const FIELD_ORDER: readonly TransactionFormField[] = [
  'amount',
  'categoryCode',
  'description',
  'date',
];

/** Componente contenedor de "Registrar transacción": formulario reactivo sobre la fachada. */
@Component({
  selector: 'app-register-transaction-page',
  imports: [ReactiveFormsModule, RouterLink, TypeToggle],
  templateUrl: './register-transaction-page.html',
  styleUrls: [
    '../../styles/form-page.css',
    '../../styles/form-controls.css',
    './register-transaction-page.css',
  ],
})
export class RegisterTransactionPage {
  protected readonly facade = inject(RegisterTransactionFacade);
  private readonly route = inject(ActivatedRoute);

  protected readonly descriptionMax = DESCRIPTION_MAX_LENGTH;
  protected readonly quickAmounts: readonly number[] = [10, 25, 50, 100];
  protected readonly periodLabel = monthLabel();

  protected readonly dateMin = DATE_MIN;
  protected readonly dateMax = DATE_MAX;
  protected readonly form = createTransactionForm({ date: todayIso(), dateRequired: false });

  private readonly submitted = signal(false);
  /** Cambia con cada evento del formulario para que los `computed` reaccionen. */
  private readonly formEvents = toSignal(this.form.events);
  private readonly descriptionValue = toSignal(this.form.controls.description.valueChanges, {
    initialValue: '',
  });

  protected readonly descriptionLength = computed(() => this.descriptionValue().length);
  protected readonly isExpense = computed(() => this.facade.type() === 'EXPENSE');
  protected readonly submitLabel = computed(() =>
    this.isExpense() ? 'Guardar gasto' : 'Guardar ingreso',
  );

  protected readonly estimatedLabel = computed(() => {
    const balance = this.facade.estimatedBalance();
    return balance ? formatCurrency(balance.amount, balance.currency) : null;
  });

  protected readonly successMessage = computed(() => {
    const created = this.facade.success();
    if (!created) {
      return null;
    }
    const kind = created.type === 'INCOME' ? 'Ingreso' : 'Gasto';
    const amount = formatCurrency(created.amount.amount, created.amount.currency);
    return `${kind} "${created.description}" (${amount}) registrado en ${created.category.name}.`;
  });

  protected readonly errors = computed(() => {
    this.formEvents();
    return visibleFieldErrors(this.form, this.facade.fieldErrors(), this.submitted(), FIELD_ORDER);
  });

  /** Resumen accesible (`role="alert"`) con todos los errores visibles. */
  protected readonly errorSummary = computed(() =>
    errorSummaryMessages(this.errors(), this.facade.formError(), FIELD_ORDER),
  );

  constructor() {
    const type = this.initialType();
    void this.facade.start(type, this.form.controls.date.value);
    this.form.controls.amount.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((amount) => this.facade.setDraftAmount(amount));
    this.form.controls.date.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((date) => void this.facade.selectDate(date));
  }

  protected selectType(type: TransactionType): void {
    this.form.controls.categoryCode.reset('');
    void this.facade.selectType(type);
  }

  protected addQuickAmount(delta: number): void {
    const current = this.form.controls.amount.value ?? 0;
    this.form.controls.amount.setValue(Money.fromAmount(current + delta, 'EUR').amount);
    this.form.controls.amount.markAsTouched();
  }

  protected async onSubmit(): Promise<void> {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid || !this.facade.canSubmit()) {
      return;
    }
    const value = this.form.getRawValue();
    const created = await this.facade.submit({
      type: this.facade.type(),
      amount: Money.fromAmount(value.amount ?? 0, this.facade.currency()),
      categoryCode: value.categoryCode,
      description: value.description.trim(),
      ...(value.date ? { date: value.date } : {}),
    });
    if (created) {
      this.submitted.set(false);
      this.form.reset({ amount: null, categoryCode: '', description: '', date: todayIso() });
    }
  }

  /** Tipo inicial desde `?type=`; solo se aceptan los valores del contrato. */
  private initialType(): TransactionType {
    return this.route.snapshot.queryParamMap.get('type') === 'INCOME' ? 'INCOME' : 'EXPENSE';
  }
}
