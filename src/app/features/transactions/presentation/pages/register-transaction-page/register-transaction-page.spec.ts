import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { RegisterTransactionFacade } from '../../../application/facades/register-transaction.facade';
import { Category } from '../../../domain/models/category.model';
import { FieldErrors } from '../../../domain/models/create-transaction-error.model';
import { Money } from '../../../domain/models/money';
import { NewTransaction } from '../../../domain/models/new-transaction.model';
import { Transaction, TransactionType } from '../../../domain/models/transaction.model';
import { RegisterTransactionPage } from './register-transaction-page';

const expenseCategories: Category[] = [
  { code: 'GROCERIES', name: 'Alimentación', type: 'EXPENSE', color: '#E07A5F' },
  { code: 'HOUSING', name: 'Vivienda', type: 'EXPENSE', color: '#A23E28' },
];
const incomeCategories: Category[] = [
  { code: 'SALARY', name: 'Nómina', type: 'INCOME', color: '#22553B' },
];

function createStub() {
  const type = signal<TransactionType>('EXPENSE');
  const categories = signal<readonly Category[]>(expenseCategories);
  const submitting = signal(false);
  const success = signal<Transaction | null>(null);
  const fieldErrors = signal<FieldErrors>({});
  const formError = signal<string | null>(null);
  const estimated = signal<Money | null>(Money.fromAmount(1774.2, 'EUR'));
  const stub = {
    type: type.asReadonly(),
    categories: categories.asReadonly(),
    categoriesLoading: signal(false).asReadonly(),
    categoriesError: signal<string | null>(null).asReadonly(),
    balanceLoading: signal(false).asReadonly(),
    balanceError: signal<string | null>(null).asReadonly(),
    submitting: submitting.asReadonly(),
    success: success.asReadonly(),
    fieldErrors: fieldErrors.asReadonly(),
    formError: formError.asReadonly(),
    estimatedBalance: estimated.asReadonly(),
    currency: signal('EUR').asReadonly(),
    canSubmit: () => !submitting(),
    start: vi.fn(async () => undefined),
    selectType: vi.fn(async (next: TransactionType) => {
      type.set(next);
      categories.set(next === 'INCOME' ? incomeCategories : expenseCategories);
    }),
    selectDate: vi.fn(async () => undefined),
    setDraftAmount: vi.fn(),
    reloadCategories: vi.fn(async () => undefined),
    reloadBalance: vi.fn(async () => undefined),
    submit: vi.fn<(transaction: NewTransaction) => Promise<boolean>>(async () => true),
  };
  return { stub, signals: { submitting, success, fieldErrors, formError } };
}

describe('RegisterTransactionPage', () => {
  let fixture: ComponentFixture<RegisterTransactionPage>;
  let element: HTMLElement;
  let ctx: ReturnType<typeof createStub>;

  async function setup(queryType: string | null = null): Promise<void> {
    ctx = createStub();
    await TestBed.configureTestingModule({
      imports: [RegisterTransactionPage],
      providers: [
        provideRouter([]),
        { provide: RegisterTransactionFacade, useValue: ctx.stub },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap(queryType ? { type: queryType } : {}) } },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(RegisterTransactionPage);
    element = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
  }

  function input(selector: string): HTMLInputElement {
    return element.querySelector(selector) as HTMLInputElement;
  }

  function type(selector: string, value: string): void {
    const el = input(selector);
    el.value = value;
    el.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function button(name: RegExp): HTMLButtonElement {
    return [...element.querySelectorAll('button')].find((b) => name.test(b.textContent ?? '')) as HTMLButtonElement;
  }

  function chip(name: string): HTMLInputElement {
    const label = [...element.querySelectorAll('label.chip')].find((l) => l.textContent?.includes(name));
    return label?.querySelector('input') as HTMLInputElement;
  }

  async function submit(): Promise<void> {
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-13T10:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('arranca como gasto con la fecha de hoy y el periodo de la cabecera derivado de la fecha', async () => {
    await setup();

    expect(ctx.stub.start).toHaveBeenCalledWith('EXPENSE', '2026-12-13');
    expect(input('#reg-date').value).toBe('2026-12-13');
    expect(element.textContent).toContain('Diciembre 2026');
    expect(button(/Guardar gasto/)).toBeTruthy();
  });

  it('lee el tipo inicial de ?type=INCOME y rechaza valores no válidos', async () => {
    await setup('INCOME');
    expect(ctx.stub.start).toHaveBeenCalledWith('INCOME', '2026-12-13');
    TestBed.resetTestingModule();

    await setup('HACK');
    expect(ctx.stub.start).toHaveBeenCalledWith('EXPENSE', '2026-12-13');
  });

  it('cambiar a Ingreso cambia la etiqueta del botón y los chips', async () => {
    await setup();
    expect(chip('Alimentación')).toBeTruthy();

    button(/^\s*Ingreso\s*$/).click();
    fixture.detectChanges();

    expect(ctx.stub.selectType).toHaveBeenCalledWith('INCOME');
    expect(button(/Guardar ingreso/)).toBeTruthy();
    expect(chip('Nómina')).toBeTruthy();
    expect(chip('Alimentación')).toBeUndefined();
  });

  it('los accesos rápidos suman al importe sin errores de coma flotante', async () => {
    await setup();
    type('#reg-amount', '0.1');

    button(/\+10 €/).click();
    fixture.detectChanges();
    expect(input('#reg-amount').value).toBe('10.1');

    button(/\+25 €/).click();
    fixture.detectChanges();
    expect(input('#reg-amount').value).toBe('35.1');
    expect(ctx.stub.setDraftAmount).toHaveBeenLastCalledWith(35.1);
  });

  it('muestra la vista previa del saldo estimado en un aria-live', async () => {
    await setup();
    const live = element.querySelector('[aria-live="polite"]');
    expect(live?.textContent).toContain('1774,20');
  });

  it('valida: importe vacío, categoría y descripción obligatorios; no llama a la fachada', async () => {
    await setup();

    await submit();

    expect(ctx.stub.submit).not.toHaveBeenCalled();
    const alert = element.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Introduce un importe.');
    expect(alert?.textContent).toContain('Selecciona una categoría.');
    expect(alert?.textContent).toContain('Escribe una descripción.');
    expect(input('#reg-amount').getAttribute('aria-invalid')).toBe('true');
    expect(input('#reg-amount').getAttribute('aria-describedby')).toBe('reg-amount-error');
  });

  it('valida: importe 0 es inferior al mínimo y descripción en blanco es inválida', async () => {
    await setup();
    type('#reg-amount', '0');
    chip('Alimentación').click();
    type('#reg-description', '   ');

    await submit();

    expect(ctx.stub.submit).not.toHaveBeenCalled();
    const text = element.querySelector('[role="alert"]')?.textContent;
    expect(text).toContain('El importe mínimo es 0,01 €.');
    expect(text).toContain('Escribe una descripción.');
  });

  it('limita la descripción a 60 caracteres y muestra el contador', async () => {
    await setup();
    expect(input('#reg-description').getAttribute('maxlength')).toBe('60');

    type('#reg-description', 'Compra');
    expect(element.textContent).toContain('6/60');
  });

  it('envía los datos correctos (fecha por defecto hoy) y reinicia el formulario', async () => {
    await setup();
    type('#reg-amount', '142.3');
    chip('Alimentación').click();
    type('#reg-description', '  Compra Mercadona ');

    await submit();

    expect(ctx.stub.submit).toHaveBeenCalledTimes(1);
    const sent = ctx.stub.submit.mock.calls[0][0];
    expect(sent.type).toBe('EXPENSE');
    expect(sent.amount.cents).toBe(14230);
    expect(sent.categoryCode).toBe('GROCERIES');
    expect(sent.description).toBe('Compra Mercadona');
    expect(sent.date).toBe('2026-12-13');
    expect(input('#reg-amount').value).toBe('');
    expect(input('#reg-description').value).toBe('');
  });

  it('si la fachada rechaza el envío conserva los datos', async () => {
    await setup();
    ctx.stub.submit.mockResolvedValueOnce(false);
    type('#reg-amount', '10');
    chip('Alimentación').click();
    type('#reg-description', 'Compra');

    await submit();

    expect(input('#reg-amount').value).toBe('10');
    expect(input('#reg-description').value).toBe('Compra');
  });

  it('muestra los errores de campo del back y el 422 de categoría', async () => {
    await setup();
    ctx.signals.fieldErrors.set({ categoryCode: 'La categoría seleccionada ya no existe.' });
    ctx.signals.formError.set('La categoría seleccionada ya no existe.');
    fixture.detectChanges();

    expect(element.textContent).toContain('La categoría seleccionada ya no existe.');
    expect(element.querySelector('[role="alert"]')).not.toBeNull();
    expect(element.querySelector('#reg-category-error')).not.toBeNull();
  });

  it('muestra el banner de éxito con enlace "Ver lista"', async () => {
    await setup();
    ctx.signals.success.set({
      id: '1',
      type: 'EXPENSE',
      amount: Money.fromAmount(142.3, 'EUR'),
      signedAmount: Money.fromAmount(-142.3, 'EUR'),
      description: 'Compra Mercadona',
      date: '2026-12-13',
      category: { code: 'GROCERIES', name: 'Alimentación', color: '#E07A5F' },
      createdAt: '2026-12-13T10:00:00Z',
    });
    fixture.detectChanges();

    const status = element.querySelector('[role="status"]');
    expect(status?.textContent).toContain('Compra Mercadona');
    expect(status?.textContent).toContain('Alimentación');
    expect(status?.querySelector('a')?.getAttribute('href')).toBe('/transactions');
  });

  it('deshabilita el guardado y muestra "Guardando…" durante el envío', async () => {
    await setup();
    ctx.signals.submitting.set(true);
    fixture.detectChanges();

    const save = button(/Guardando/);
    expect(save.disabled).toBe(true);
  });

  it('Cancelar vuelve a /transactions', async () => {
    await setup();
    const cancel = [...element.querySelectorAll('a')].find((a) => a.textContent?.includes('Cancelar'));
    expect(cancel?.getAttribute('href')).toBe('/transactions');
  });

  it('cambiar la fecha avisa a la fachada para recalcular el saldo del mes', async () => {
    await setup();
    type('#reg-date', '2026-11-30');
    expect(ctx.stub.selectDate).toHaveBeenLastCalledWith('2026-11-30');
  });

  it('?type= en minúsculas o vacío no es válido y arranca como gasto', async () => {
    await setup('income');
    expect(ctx.stub.start).toHaveBeenCalledWith('EXPENSE', '2026-12-13');
    TestBed.resetTestingModule();

    await setup('');
    expect(ctx.stub.start).toHaveBeenCalledWith('EXPENSE', '2026-12-13');
  });

  it('con fecha vacía el request omite date y avisa a la fachada', async () => {
    await setup();
    type('#reg-amount', '10');
    chip('Alimentación').click();
    type('#reg-description', 'Compra');
    type('#reg-date', '');
    expect(ctx.stub.selectDate).toHaveBeenLastCalledWith('');

    await submit();

    const sent = ctx.stub.submit.mock.calls[0][0];
    expect('date' in sent).toBe(false);
  });

  it('envía importes con decimales en céntimos exactos (19.99 y 0.3)', async () => {
    await setup();
    chip('Alimentación').click();
    type('#reg-description', 'Compra');

    type('#reg-amount', '19.99');
    await submit();
    expect(ctx.stub.submit.mock.calls[0][0].amount.cents).toBe(1999);

    type('#reg-amount', String(0.1 + 0.2));
    chip('Alimentación').click();
    type('#reg-description', 'Otra');
    await submit();
    expect(ctx.stub.submit.mock.calls[1][0].amount.cents).toBe(30);
  });

  it('el importe máximo admitido es 999999999.99 y uno superior se rechaza', async () => {
    await setup();
    chip('Alimentación').click();
    type('#reg-description', 'Compra');

    type('#reg-amount', '1000000000');
    await submit();
    expect(ctx.stub.submit).not.toHaveBeenCalled();
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('El importe máximo');

    type('#reg-amount', '999999999.99');
    await submit();
    expect(ctx.stub.submit).toHaveBeenCalledTimes(1);
  });

  it('una descripción de 61 caracteres se rechaza aunque venga por código', async () => {
    await setup();
    type('#reg-amount', '10');
    chip('Alimentación').click();
    type('#reg-description', 'a'.repeat(61));

    await submit();

    expect(ctx.stub.submit).not.toHaveBeenCalled();
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('como máximo 60');
  });

  it('no envía mientras la fachada está guardando (doble envío)', async () => {
    await setup();
    type('#reg-amount', '10');
    chip('Alimentación').click();
    type('#reg-description', 'Compra');
    ctx.signals.submitting.set(true);
    fixture.detectChanges();

    await submit();

    expect(ctx.stub.submit).not.toHaveBeenCalled();
  });

  it('un doble submit del formulario con la fachada lenta solo llama una vez', async () => {
    await setup();
    type('#reg-amount', '10');
    chip('Alimentación').click();
    type('#reg-description', 'Compra');
    ctx.stub.submit.mockImplementationOnce(async () => {
      ctx.signals.submitting.set(true);
      return new Promise<boolean>(() => undefined);
    });

    void submit();
    await Promise.resolve();
    await submit();

    expect(ctx.stub.submit).toHaveBeenCalledTimes(1);
  });

  it('cambiar de tipo vacía la categoría elegida', async () => {
    await setup();
    chip('Alimentación').click();
    fixture.detectChanges();
    expect(chip('Alimentación').checked).toBe(true);

    button(/^\s*Ingreso\s*$/).click();
    fixture.detectChanges();
    button(/^\s*Gasto\s*$/).click();
    fixture.detectChanges();

    expect(chip('Alimentación').checked).toBe(false);
  });

  it('tras guardar con éxito la fecha vuelve a hoy', async () => {
    await setup();
    type('#reg-amount', '10');
    chip('Alimentación').click();
    type('#reg-description', 'Compra');
    type('#reg-date', '2026-11-30');

    await submit();

    expect(input('#reg-date').value).toBe('2026-12-13');
  });

  it('muestra errores de campo del back (400) con aria-invalid en el campo', async () => {
    await setup();
    ctx.signals.fieldErrors.set({ amount: 'El importe debe estar entre 0,01 y 999.999.999,99.' });
    ctx.signals.formError.set('Revisa los datos del formulario.');
    fixture.detectChanges();

    expect(input('#reg-amount').getAttribute('aria-invalid')).toBe('true');
    expect(element.querySelector('#reg-amount-error')?.textContent).toContain('0,01');
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Revisa los datos del formulario.');
  });

  it('error genérico (5xx/red) se muestra en el resumen sin errores de campo', async () => {
    await setup();
    ctx.signals.formError.set('No se ha podido registrar la transacción. Inténtalo de nuevo.');
    fixture.detectChanges();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('No se ha podido registrar');
    expect(element.querySelector('.field-error')).toBeNull();
  });

  async function fillValid(): Promise<void> {
    await setup();
    type('#reg-amount', '10');
    chip('Alimentación').click();
    type('#reg-description', 'Compra');
  }

  it.each(['1899-12-31', '2101-01-01'])('rechaza la fecha fuera de rango %s', async (date) => {
    await fillValid();
    type('#reg-date', date);

    await submit();

    expect(ctx.stub.submit).not.toHaveBeenCalled();
    expect(element.querySelector('#reg-date-error')?.textContent).toContain('01/01/1900');
    expect(input('#reg-date').getAttribute('aria-invalid')).toBe('true');
  });

  it.each(['1900-01-01', '2100-12-31'])('envía la fecha límite %s', async (date) => {
    await fillValid();
    type('#reg-date', date);

    await submit();

    expect(ctx.stub.submit.mock.calls[0][0].date).toBe(date);
  });

  it('el input de fecha declara el rango admitido', async () => {
    await setup();

    expect(input('#reg-date').getAttribute('min')).toBe('1900-01-01');
    expect(input('#reg-date').getAttribute('max')).toBe('2100-12-31');
  });

  it('rechaza un importe con más de 2 decimales en vez de redondearlo', async () => {
    await fillValid();
    type('#reg-amount', '10.005');

    await submit();

    expect(ctx.stub.submit).not.toHaveBeenCalled();
    expect(element.querySelector('#reg-amount-error')?.textContent).toContain('2 decimales');
  });
});
