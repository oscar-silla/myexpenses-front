import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TransactionsFacade } from '../../../application/facades/transactions.facade';
import { Money } from '../../../domain/models/money';
import { Transaction, TransactionPage } from '../../../domain/models/transaction.model';
import { TransactionsPage } from './transactions-page';

function transaction(id: string, description: string, categoryCode: string): Transaction {
  const amount = Money.fromAmount(10, 'EUR');
  return {
    id,
    type: 'EXPENSE',
    amount,
    signedAmount: Money.fromAmount(-10, 'EUR'),
    description,
    date: '2026-12-11',
    category: { code: categoryCode, name: categoryCode, color: '#000000' },
    createdAt: '2026-12-11T10:00:00Z',
  };
}

describe('TransactionsPage', () => {
  beforeEach(async () => {
    const page: TransactionPage = {
      period: { from: '2026-12-01', to: '2026-12-31' },
      items: [
        transaction('1', 'Compra semanal Mercadona', 'alimentacion'),
        transaction('2', 'Alquiler piso centro', 'vivienda'),
      ],
      page: 0,
      size: 20,
      totalElements: 2,
      totalPages: 1,
    };
    const facadeStub = {
      page: signal<TransactionPage | null>(page).asReadonly(),
      summary: signal(null).asReadonly(),
      breakdown: signal(null).asReadonly(),
      loading: signal(false).asReadonly(),
      error: signal<string | null>(null).asReadonly(),
      period: signal(undefined).asReadonly(),
      type: signal(undefined).asReadonly(),
      load: async () => undefined,
      selectPeriod: async () => undefined,
      selectType: async () => undefined,
      goToPage: async () => undefined,
    };
    await TestBed.configureTestingModule({
      imports: [TransactionsPage],
      providers: [
        provideRouter([{ path: 'transactions', component: TransactionsPage }]),
        { provide: TransactionsFacade, useValue: facadeStub },
      ],
    }).compileComponents();
  });

  it('filtra la página cargada por buscador y categoría', () => {
    const fixture = TestBed.createComponent(TransactionsPage);
    const page = fixture.componentInstance as unknown as {
      search: { set: (value: string) => void };
      categoryCode: { set: (value: string) => void };
      visibleTransactions: () => Transaction[];
    };

    page.search.set('mercadona');
    expect(page.visibleTransactions().map((item) => item.id)).toEqual(['1']);

    page.search.set('');
    page.categoryCode.set('vivienda');
    expect(page.visibleTransactions().map((item) => item.id)).toEqual(['2']);
  });

  it('enlaza "Añadir ingreso/gasto" a la pantalla de registro con el tipo', () => {
    const fixture = TestBed.createComponent(TransactionsPage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    const income = [...element.querySelectorAll('a')].find((a) => a.textContent?.includes('Añadir ingreso'));
    const expense = [...element.querySelectorAll('a')].find((a) => a.textContent?.includes('Añadir gasto'));

    expect(income?.getAttribute('href')).toBe('/transactions/new?type=INCOME');
    expect(expense?.getAttribute('href')).toBe('/transactions/new?type=EXPENSE');
  });

  async function arriveWith(state?: Record<string, unknown>): Promise<HTMLElement> {
    const harness = await RouterTestingHarness.create();
    await TestBed.inject(Router).navigate(['/transactions'], { state });
    harness.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  }

  it('muestra el aviso de borrado al llegar con el aviso conocido en el state', async () => {
    const element = await arriveWith({ notice: 'transaction-deleted' });

    expect(element.querySelector('[role="status"]')?.textContent).toContain('Movimiento eliminado.');
  });

  it.each([
    undefined,
    {},
    { notice: 'otro-aviso' },
    { notice: '<b>texto inyectado</b>' },
    { notice: true },
  ])('no muestra aviso con el state %j', async (state) => {
    const element = await arriveWith(state);

    expect(element.textContent).not.toContain('Movimiento eliminado');
    expect(element.textContent).not.toContain('texto inyectado');
  });
});
