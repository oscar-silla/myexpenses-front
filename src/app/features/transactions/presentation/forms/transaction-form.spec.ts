import {
  createTransactionForm,
  errorSummaryMessages,
  TransactionFormField,
  visibleFieldErrors,
} from './transaction-form';

const ORDER: readonly TransactionFormField[] = ['amount', 'categoryCode', 'description', 'date'];
const RANGE = 'La fecha debe estar entre el 01/01/1900 y el 31/12/2100.';

function validForm(dateRequired = true) {
  const form = createTransactionForm({ date: '2026-12-11', dateRequired });
  form.patchValue({ amount: 10, categoryCode: 'GROCERIES', description: 'Compra' });
  return form;
}

const errorsOf = (form: ReturnType<typeof validForm>) => visibleFieldErrors(form, {}, true, ORDER);

describe('transaction-form', () => {
  it('un formulario completo es válido', () => {
    expect(validForm().valid).toBe(true);
    expect(errorsOf(validForm())).toEqual({});
  });

  it.each([
    [null, 'Introduce un importe.'],
    [-1, 'El importe mínimo es 0,01 €.'],
    [0, 'El importe mínimo es 0,01 €.'],
    [0.009, 'El importe mínimo es 0,01 €.'],
    [10.005, 'El importe admite como máximo 2 decimales.'],
    [1.234, 'El importe admite como máximo 2 decimales.'],
    [1000000000, 'El importe máximo es 999.999.999,99 €.'],
  ])('importe %j es inválido', (amount, message) => {
    const form = validForm();
    form.controls.amount.setValue(amount);
    expect(errorsOf(form).amount).toBe(message);
  });

  it.each([0.01, 0.29, 0.1 + 0.2, 19.99, 1234567.89, 999999999.99])('importe %d es válido', (amount) => {
    const form = validForm();
    form.controls.amount.setValue(amount);
    expect(form.controls.amount.errors).toBeNull();
  });

  it.each([
    ['', 'Escribe una descripción.'],
    ['   ', 'Escribe una descripción.'],
    ['a'.repeat(61), 'La descripción admite como máximo 60 caracteres.'],
  ])('descripción %j es inválida', (description, message) => {
    const form = validForm();
    form.controls.description.setValue(description);
    expect(errorsOf(form).description).toBe(message);
  });

  it('admite 60 caracteres de descripción', () => {
    const form = validForm();
    form.controls.description.setValue('a'.repeat(60));
    expect(form.valid).toBe(true);
  });

  it.each(['1900-01-01', '2100-12-31'])('admite el límite %s', (date) => {
    const form = validForm();
    form.controls.date.setValue(date);
    expect(form.valid).toBe(true);
  });

  it.each(['1899-12-31', '2101-01-01', '+010000-01-01', '11/12/2026'])('rechaza la fecha %s', (date) => {
    const form = validForm();
    form.controls.date.setValue(date);
    expect(errorsOf(form).date).toBe(RANGE);
  });

  it('la fecha vacía solo es error si es obligatoria', () => {
    const required = validForm(true);
    const optional = validForm(false);
    required.controls.date.setValue('');
    optional.controls.date.setValue('');

    expect(errorsOf(required).date).toBe('Introduce una fecha.');
    expect(optional.valid).toBe(true);
  });

  it('no muestra errores de cliente sin tocar ni enviar, pero sí los del back', () => {
    const form = createTransactionForm({ date: '', dateRequired: true });

    expect(visibleFieldErrors(form, {}, false, ORDER)).toEqual({});
    expect(visibleFieldErrors(form, { amount: 'del back' }, false, ORDER)).toEqual({
      amount: 'del back',
    });
    form.controls.amount.markAsTouched();
    expect(visibleFieldErrors(form, { amount: 'del back' }, false, ORDER)).toEqual({
      amount: 'Introduce un importe.',
    });
  });

  it('el resumen pone el mensaje general primero y no lo repite', () => {
    const errors = { date: 'fecha', amount: 'importe' };

    expect(errorSummaryMessages(errors, 'general', ORDER)).toEqual(['general', 'importe', 'fecha']);
    expect(errorSummaryMessages(errors, 'fecha', ORDER)).toEqual(['importe', 'fecha']);
    expect(errorSummaryMessages({}, null, ORDER)).toEqual([]);
  });
});
