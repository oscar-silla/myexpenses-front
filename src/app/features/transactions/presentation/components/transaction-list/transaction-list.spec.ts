import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Money } from '../../../domain/models/money';
import { Transaction } from '../../../domain/models/transaction.model';
import { TransactionList } from './transaction-list';

function transaction(id: string, description: string): Transaction {
  return {
    id,
    type: 'EXPENSE',
    amount: Money.fromAmount(10, 'EUR'),
    signedAmount: Money.fromAmount(-10, 'EUR'),
    description,
    date: '2026-12-11',
    category: { code: 'GROCERIES', name: 'Alimentación', color: '#E07A5F' },
    createdAt: '2026-12-11T10:00:00Z',
  };
}

describe('TransactionList', () => {
  async function setup(transactions: readonly Transaction[]): Promise<HTMLElement> {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(TransactionList);
    fixture.componentRef.setInput('transactions', transactions);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('cada fila enlaza a editar y eliminar su movimiento, con nombre accesible propio', async () => {
    const element = await setup([transaction('a1', 'Compra'), transaction('b2', 'Alquiler')]);

    const links = [...element.querySelectorAll('a')].map((a) => [
      a.getAttribute('aria-label'),
      a.getAttribute('href'),
    ]);

    expect(links).toEqual([
      ['Editar Compra', '/transactions/a1/edit'],
      ['Eliminar Compra', '/transactions/a1/edit?confirm=delete'],
      ['Editar Alquiler', '/transactions/b2/edit'],
      ['Eliminar Alquiler', '/transactions/b2/edit?confirm=delete'],
    ]);
  });

  it('sin movimientos no hay enlaces', async () => {
    const element = await setup([]);
    expect(element.querySelector('a')).toBeNull();
  });
});
