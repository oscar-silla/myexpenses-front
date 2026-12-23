import { Component, computed, DestroyRef, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EditTransactionFacade } from '../../../application/facades/edit-transaction.facade';
import { Money } from '../../../domain/models/money';
import {
  DATE_MAX,
  DATE_MIN,
  DESCRIPTION_MAX_LENGTH,
} from '../../../domain/models/new-transaction.model';
import { Transaction, TransactionType } from '../../../domain/models/transaction.model';
import { DeleteTransactionSection } from '../../components/delete-transaction-section/delete-transaction-section';
import { TypeToggle } from '../../components/type-toggle/type-toggle';
import {
  createTransactionForm,
  errorSummaryMessages,
  TransactionFormErrors,
  TransactionFormField,
  visibleFieldErrors,
} from '../../forms/transaction-form';
import { TRANSACTION_DELETED_NOTICE } from '../../navigation/navigation-notice';

const FIELD_ORDER: readonly TransactionFormField[] = [
  'amount',
  'date',
  'categoryCode',
  'description',
];

/** Componente contenedor de "Editar movimiento". */
@Component({
  selector: 'app-edit-transaction-page',
  imports: [DeleteTransactionSection, ReactiveFormsModule, RouterLink, TypeToggle],
  templateUrl: './edit-transaction-page.html',
  styleUrls: [
    '../../styles/form-page.css',
    '../../styles/form-controls.css',
    './edit-transaction-page.css',
  ],
})
export class EditTransactionPage {
  protected readonly facade = inject(EditTransactionFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly descriptionMax = DESCRIPTION_MAX_LENGTH;
  protected readonly dateMin = DATE_MIN;
  protected readonly dateMax = DATE_MAX;
  protected readonly form = createTransactionForm({ date: '', dateRequired: true });
  /** `?confirm=delete` solo abre la confirmación. */
  protected readonly confirmDelete = signal(false);

  private readonly submitted = signal(false);
  private readonly formEvents = toSignal(this.form.events);
  private destroyed = false;

  protected readonly errors = computed<TransactionFormErrors>(() => {
    this.formEvents();
    const server = this.facade.fieldErrors();
    const errors = visibleFieldErrors(this.form, server, this.submitted(), FIELD_ORDER);
    // El rechazo de la categoría por el back prevalece sobre "Selecciona una categoría".
    return server.categoryCode ? { ...errors, categoryCode: server.categoryCode } : errors;
  });

  protected readonly errorSummary = computed(() =>
    errorSummaryMessages(this.errors(), this.facade.formError(), FIELD_ORDER),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));

    this.form.controls.categoryCode.valueChanges.pipe(takeUntilDestroyed()).subscribe((code) => {
      if (code) {
        this.facade.clearCategoryError();
      }
    });

    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.confirmDelete.set(this.route.snapshot.queryParamMap.get('confirm') === 'delete');
      this.submitted.set(false);
      this.form.reset();
      void this.facade.start(params.get('id') ?? '');
    });

    // Vuelca en el formulario los datos guardados (tras cargar y tras guardar).
    effect(() => {
      const transaction = this.facade.transaction();
      if (transaction) {
        untracked(() => this.fill(transaction));
      }
    });

    // Descarta una categoría elegida que ya no está en el catálogo recargado.
    effect(() => {
      const categories = this.facade.categories();
      untracked(() => {
        const control = this.form.controls.categoryCode;
        if (categories.length && !categories.some((category) => category.code === control.value)) {
          control.setValue('');
        }
      });
    });
  }

  protected selectType(type: TransactionType): void {
    if (type === this.facade.type() || this.facade.busy()) {
      return;
    }
    this.form.controls.categoryCode.reset('');
    void this.facade.selectType(type);
  }

  protected async onSubmit(): Promise<void> {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    const transaction = this.facade.transaction();
    if (this.form.invalid || !this.facade.canSubmit() || !transaction) {
      return;
    }
    const value = this.form.getRawValue();
    await this.facade.save({
      type: this.facade.type(),
      amount: Money.fromAmount(value.amount ?? 0, transaction.amount.currency),
      categoryCode: value.categoryCode,
      description: value.description.trim(),
      date: value.date,
    });
  }

  protected async onDelete(): Promise<void> {
    if ((await this.facade.remove()) && !this.destroyed) {
      await this.router.navigate(['/transactions'], {
        state: { notice: TRANSACTION_DELETED_NOTICE },
        replaceUrl: true,
      });
    }
  }

  private fill(transaction: Transaction): void {
    this.submitted.set(false);
    this.form.reset({
      amount: transaction.amount.amount,
      categoryCode: transaction.category.code,
      description: transaction.description,
      date: transaction.date,
    });
    // Un dato antiguo que ya no cumple las reglas se señala desde el principio.
    if (this.form.controls.date.invalid) {
      this.form.controls.date.markAsTouched();
    }
  }
}
