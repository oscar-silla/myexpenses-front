import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { FieldErrors } from '../../domain/models/create-transaction-error.model';
import {
  AMOUNT_MAX,
  AMOUNT_MIN,
  DATE_MAX,
  DATE_MIN,
  DESCRIPTION_MAX_LENGTH,
} from '../../domain/models/new-transaction.model';

export type TransactionFormField = 'amount' | 'categoryCode' | 'description' | 'date';
export type TransactionFormErrors = Readonly<Partial<Record<TransactionFormField, string>>>;

export type TransactionForm = FormGroup<{
  amount: FormControl<number | null>;
  categoryCode: FormControl<string>;
  description: FormControl<string>;
  date: FormControl<string>;
}>;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Admite como máximo 2 decimales (céntimos), tolerando el error de coma flotante. */
function maxTwoDecimals(control: AbstractControl<number | null>): ValidationErrors | null {
  const value = control.value;
  if (value === null || Math.abs(value - Math.round(value * 100) / 100) < 1e-9) {
    return null;
  }
  return { decimals: true };
}

/** Fecha dentro del rango del contrato; vacía es válida (la obligatoriedad va aparte). */
function dateInRange(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value;
  if (!value || (ISO_DATE.test(value) && value >= DATE_MIN && value <= DATE_MAX)) {
    return null;
  }
  return { dateRange: true };
}

/** Formulario compartido por el alta y la edición de un movimiento. */
export function createTransactionForm(options: {
  readonly date: string;
  readonly dateRequired: boolean;
}): TransactionForm {
  return new FormGroup({
    amount: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(AMOUNT_MIN),
      Validators.max(AMOUNT_MAX),
      maxTwoDecimals,
    ]),
    categoryCode: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.maxLength(DESCRIPTION_MAX_LENGTH),
      ],
    }),
    date: new FormControl(options.date, {
      nonNullable: true,
      validators: options.dateRequired ? [Validators.required, dateInRange] : [dateInRange],
    }),
  });
}

function clientMessage(form: TransactionForm, field: TransactionFormField): string | null {
  const errors = form.controls[field].errors;
  if (!errors) {
    return null;
  }
  switch (field) {
    case 'amount':
      if (errors['required']) return 'Introduce un importe.';
      if (errors['min']) return 'El importe mínimo es 0,01 €.';
      if (errors['max']) return 'El importe máximo es 999.999.999,99 €.';
      return 'El importe admite como máximo 2 decimales.';
    case 'categoryCode':
      return 'Selecciona una categoría.';
    case 'description':
      return errors['maxlength']
        ? `La descripción admite como máximo ${DESCRIPTION_MAX_LENGTH} caracteres.`
        : 'Escribe una descripción.';
    case 'date':
      return errors['required']
        ? 'Introduce una fecha.'
        : 'La fecha debe estar entre el 01/01/1900 y el 31/12/2100.';
  }
}

/** Error visible por campo: el del cliente (tras tocar o enviar) o, si no, el del back. */
export function visibleFieldErrors(
  form: TransactionForm,
  serverErrors: FieldErrors,
  submitted: boolean,
  order: readonly TransactionFormField[],
): TransactionFormErrors {
  const result: Partial<Record<TransactionFormField, string>> = {};
  for (const field of order) {
    const client =
      submitted || form.controls[field].touched ? clientMessage(form, field) : null;
    const message = client ?? serverErrors[field];
    if (message) {
      result[field] = message;
    }
  }
  return result;
}

/** Mensajes del resumen de errores: el general primero, sin repetir. */
export function errorSummaryMessages(
  errors: TransactionFormErrors,
  general: string | null,
  order: readonly TransactionFormField[],
): readonly string[] {
  const messages = order.flatMap((field) => errors[field] ?? []);
  if (general && !messages.includes(general)) {
    messages.unshift(general);
  }
  return messages;
}
