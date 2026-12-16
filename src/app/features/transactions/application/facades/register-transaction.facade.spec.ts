import { TestBed } from '@angular/core/testing';
import { Category } from '../../domain/models/category.model';
import { CreateTransactionException } from '../../domain/models/create-transaction-error.model';
import { Money } from '../../domain/models/money';
import { NewTransaction } from '../../domain/models/new-transaction.model';
import { PeriodSummary } from '../../domain/models/statistics.model';
import { Transaction } from '../../domain/models/transaction.model';
import { CreateTransactionUseCase } from '../use-cases/create-transaction.use-case';
import { GetPeriodSummaryUseCase } from '../use-cases/get-period-summary.use-case';
import { ListCategoriesUseCase } from '../use-cases/list-categories.use-case';
import { RegisterTransactionFacade } from './register-transaction.facade';

const expenseCategories: Category[] = [
  { code: 'GROCERIES', name: 'Alimentación', type: 'EXPENSE', color: '#E07A5F' },
];
const incomeCategories: Category[] = [
  { code: 'SALARY', name: 'Nómina', type: 'INCOME', color: '#22553B' },
];

function summary(balance: number, from = '2026-12-01'): PeriodSummary {
  return {
    period: { from, to: '2026-12-31' },
    totalIncome: Money.fromAmount(0, 'EUR'),
    totalExpense: Money.fromAmount(0, 'EUR'),
    balance: Money.fromAmount(balance, 'EUR'),
  };
}

const input: NewTransaction = {
  type: 'EXPENSE',
  amount: Money.fromAmount(10, 'EUR'),
  categoryCode: 'GROCERIES',
  description: 'Compra',
};

const created = { id: 'abc' } as unknown as Transaction;

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('RegisterTransactionFacade', () => {
  let listCategories: ReturnType<typeof vi.fn>;
  let createTransaction: ReturnType<typeof vi.fn>;
  let getSummary: ReturnType<typeof vi.fn>;
  let facade: RegisterTransactionFacade;

  beforeEach(() => {
    listCategories = vi.fn(async (type: string) => (type === 'INCOME' ? incomeCategories : expenseCategories));
    createTransaction = vi.fn(async () => created);
    getSummary = vi.fn(async () => summary(1000));
    TestBed.configureTestingModule({
      providers: [
        RegisterTransactionFacade,
        { provide: ListCategoriesUseCase, useValue: { execute: listCategories } },
        { provide: CreateTransactionUseCase, useValue: { execute: createTransaction } },
        { provide: GetPeriodSummaryUseCase, useValue: { execute: getSummary } },
      ],
    });
    facade = TestBed.inject(RegisterTransactionFacade);
  });

  it('carga inicial: categorías del tipo y saldo del mes de la fecha', async () => {
    await facade.start('EXPENSE', '2026-12-11');

    expect(listCategories).toHaveBeenCalledWith('EXPENSE');
    expect(getSummary).toHaveBeenCalledWith({ kind: 'month', yearMonth: '2026-12' });
    expect(facade.categories()).toEqual(expenseCategories);
    expect(facade.balance()?.balance.cents).toBe(100000);
    expect(facade.canSubmit()).toBe(true);
  });

  it('al cambiar de tipo recarga las categorías de ese tipo', async () => {
    await facade.start('EXPENSE', '2026-12-11');
    await facade.selectType('INCOME');

    expect(facade.type()).toBe('INCOME');
    expect(listCategories).toHaveBeenLastCalledWith('INCOME');
    expect(facade.categories()).toEqual(incomeCategories);
  });

  it('ignora la respuesta obsoleta de categorías', async () => {
    const slow = deferred<readonly Category[]>();
    listCategories.mockReturnValueOnce(slow.promise);
    const first = facade.start('EXPENSE', '2026-12-11');
    await facade.selectType('INCOME');
    slow.resolve(expenseCategories);
    await first;

    expect(facade.categories()).toEqual(incomeCategories);
  });

  it('error al cargar categorías: mensaje y no se puede guardar', async () => {
    listCategories.mockRejectedValueOnce(new Error('x'));
    await facade.start('EXPENSE', '2026-12-11');

    expect(facade.categoriesError()).toBe('No se han podido cargar las categorías.');
    expect(facade.canSubmit()).toBe(false);
  });

  it('cambiar la fecha a otro mes consulta el summary de ese yearMonth; el mismo mes no', async () => {
    await facade.start('EXPENSE', '2026-12-11');
    getSummary.mockClear();

    await facade.selectDate('2026-12-20');
    expect(getSummary).not.toHaveBeenCalled();

    getSummary.mockResolvedValueOnce(summary(500, '2026-11-01'));
    await facade.selectDate('2026-11-30');
    expect(getSummary).toHaveBeenCalledWith({ kind: 'month', yearMonth: '2026-11' });
    expect(facade.balance()?.balance.cents).toBe(50000);
  });

  it('fecha vacía consulta el mes actual del back (sin periodo)', async () => {
    await facade.start('EXPENSE', '2026-12-11');
    await facade.selectDate('');
    expect(getSummary).toHaveBeenLastCalledWith(undefined);
  });

  it('ignora el saldo obsoleto al cambiar de mes rápidamente', async () => {
    await facade.start('EXPENSE', '2026-12-11');
    const slow = deferred<PeriodSummary>();
    getSummary.mockReturnValueOnce(slow.promise);
    const first = facade.selectDate('2026-10-01');
    getSummary.mockResolvedValueOnce(summary(42));
    await facade.selectDate('2026-09-01');
    slow.resolve(summary(999));
    await first;

    expect(facade.balance()?.balance.cents).toBe(4200);
    expect(facade.balanceLoading()).toBe(false);
  });

  it('error del saldo es no bloqueante: no hay saldo pero se puede guardar', async () => {
    getSummary.mockRejectedValueOnce(new Error('x'));
    await facade.start('EXPENSE', '2026-12-11');

    expect(facade.balanceError()).toBe('No se ha podido calcular el saldo estimado.');
    expect(facade.estimatedBalance()).toBeNull();
    expect(facade.canSubmit()).toBe(true);
  });

  it('saldo estimado: resta gasto y suma ingreso con el borrador', async () => {
    await facade.start('EXPENSE', '2026-12-11');
    expect(facade.estimatedBalance()?.cents).toBe(100000);

    facade.setDraftAmount(142.3);
    expect(facade.estimatedBalance()?.cents).toBe(85770);

    await facade.selectType('INCOME');
    expect(facade.estimatedBalance()?.cents).toBe(114230);

    facade.setDraftAmount(null);
    expect(facade.estimatedBalance()?.cents).toBe(100000);
  });

  it('éxito: guarda la creada y refresca el saldo sin vaciarlo', async () => {
    await facade.start('EXPENSE', '2026-12-11');
    getSummary.mockClear();
    getSummary.mockResolvedValueOnce(summary(990));

    const ok = await facade.submit(input);

    expect(ok).toBe(true);
    expect(createTransaction).toHaveBeenCalledWith(input);
    expect(facade.success()).toBe(created);
    expect(getSummary).toHaveBeenCalledTimes(1);
    expect(facade.balance()?.balance.cents).toBe(99000);
    expect(facade.submitting()).toBe(false);
  });

  it('error de validación: errores de campo y mensaje general', async () => {
    createTransaction.mockRejectedValueOnce(
      new CreateTransactionException({ kind: 'validation', fieldErrors: { amount: 'Importe inválido' } }),
    );

    const ok = await facade.submit(input);

    expect(ok).toBe(false);
    expect(facade.fieldErrors()).toEqual({ amount: 'Importe inválido' });
    expect(facade.formError()).toBe('Revisa los datos del formulario.');
    expect(facade.success()).toBeNull();
  });

  it('category-not-found: error en la categoría y recarga del catálogo', async () => {
    await facade.start('EXPENSE', '2026-12-11');
    listCategories.mockClear();
    createTransaction.mockRejectedValueOnce(new CreateTransactionException({ kind: 'category-not-found' }));

    await facade.submit(input);

    expect(facade.fieldErrors().categoryCode).toBeTruthy();
    expect(listCategories).toHaveBeenCalledTimes(1);
  });

  it('error desconocido o no controlado: mensaje genérico', async () => {
    createTransaction.mockRejectedValueOnce(new Error('network'));
    await facade.submit(input);
    expect(facade.formError()).toBe('No se ha podido registrar la transacción. Inténtalo de nuevo.');
    expect(facade.fieldErrors()).toEqual({});
  });

  it('ignora un segundo envío mientras hay uno en curso', async () => {
    const pending = deferred<Transaction>();
    createTransaction.mockReturnValueOnce(pending.promise);

    const first = facade.submit(input);
    expect(facade.submitting()).toBe(true);
    const second = await facade.submit(input);
    pending.resolve(created);
    await first;

    expect(second).toBe(false);
    expect(createTransaction).toHaveBeenCalledTimes(1);
  });

  it('un nuevo envío limpia éxito y errores previos', async () => {
    createTransaction.mockRejectedValueOnce(new CreateTransactionException({ kind: 'unknown' }));
    await facade.submit(input);
    expect(facade.formError()).not.toBeNull();

    await facade.submit(input);
    expect(facade.formError()).toBeNull();
    expect(facade.success()).toBe(created);
  });

  it('seleccionar el tipo actual no recarga las categorías', async () => {
    await facade.start('EXPENSE', '2026-12-11');
    listCategories.mockClear();

    await facade.selectType('EXPENSE');

    expect(listCategories).not.toHaveBeenCalled();
  });

  it('un borrador no válido (NaN, negativo o cero) no altera el saldo estimado', async () => {
    await facade.start('EXPENSE', '2026-12-11');

    for (const draft of [Number.NaN, -50, 0]) {
      facade.setDraftAmount(draft);
      expect(facade.estimatedBalance()?.cents).toBe(100000);
    }
  });

  it('el saldo estimado no acumula error de coma flotante con borradores como 0.1 y 0.2', async () => {
    getSummary.mockResolvedValue(summary(0.1));
    await facade.start('INCOME', '2026-12-11');

    facade.setDraftAmount(0.2);

    expect(facade.estimatedBalance()?.cents).toBe(30);
  });

  it('una fecha con formato inválido se trata como mes actual (sin periodo)', async () => {
    await facade.start('EXPENSE', '2026-12-11');
    await facade.selectDate('11/12/2026');
    expect(getSummary).toHaveBeenLastCalledWith(undefined);
  });

  it('cambiar de mes vacía el saldo anterior mientras carga el nuevo', async () => {
    await facade.start('EXPENSE', '2026-12-11');
    const slow = deferred<PeriodSummary>();
    getSummary.mockReturnValueOnce(slow.promise);

    const pending = facade.selectDate('2026-11-01');

    expect(facade.balance()).toBeNull();
    expect(facade.estimatedBalance()).toBeNull();
    expect(facade.balanceLoading()).toBe(true);
    slow.resolve(summary(5, '2026-11-01'));
    await pending;
    expect(facade.balance()?.balance.cents).toBe(500);
  });

  it('el refresco del saldo tras guardar no pisa el saldo de un mes elegido después', async () => {
    await facade.start('EXPENSE', '2026-12-11');
    const refresh = deferred<PeriodSummary>();
    getSummary.mockReturnValueOnce(refresh.promise);
    const submitting = facade.submit(input);
    await Promise.resolve();
    await Promise.resolve();
    getSummary.mockResolvedValueOnce(summary(77, '2026-11-01'));
    await facade.selectDate('2026-11-05');
    refresh.resolve(summary(999));
    await submitting;

    expect(facade.balance()?.balance.cents).toBe(7700);
  });

  it('un error al refrescar el saldo tras guardar no invalida el éxito del registro', async () => {
    await facade.start('EXPENSE', '2026-12-11');
    getSummary.mockRejectedValueOnce(new Error('x'));

    const ok = await facade.submit(input);

    expect(ok).toBe(true);
    expect(facade.success()).toBe(created);
    expect(facade.balanceError()).toBe('No se ha podido calcular el saldo estimado.');
  });

  it('un envío fallido no refresca el saldo', async () => {
    await facade.start('EXPENSE', '2026-12-11');
    getSummary.mockClear();
    createTransaction.mockRejectedValueOnce(new CreateTransactionException({ kind: 'unknown' }));

    await facade.submit(input);

    expect(getSummary).not.toHaveBeenCalled();
  });

  it('tras un error se puede volver a enviar (submitting vuelve a false)', async () => {
    createTransaction.mockRejectedValueOnce(new Error('network'));
    await facade.submit(input);
    expect(facade.submitting()).toBe(false);

    expect(await facade.submit(input)).toBe(true);
    expect(createTransaction).toHaveBeenCalledTimes(2);
  });

  it('canSubmit es false mientras se envía', async () => {
    await facade.start('EXPENSE', '2026-12-11');
    const pending = deferred<Transaction>();
    createTransaction.mockReturnValueOnce(pending.promise);

    const sending = facade.submit(input);
    expect(facade.canSubmit()).toBe(false);
    pending.resolve(created);
    await sending;

    expect(facade.canSubmit()).toBe(true);
  });

  it('la moneda sale del saldo cargado y por defecto es EUR', async () => {
    expect(facade.currency()).toBe('EUR');
    await facade.start('EXPENSE', '2026-12-11');
    expect(facade.currency()).toBe('EUR');
  });
});
