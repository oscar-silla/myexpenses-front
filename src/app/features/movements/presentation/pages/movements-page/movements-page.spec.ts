import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MovementsFacade } from '../../../application/facades/movements.facade';
import { Money } from '../../../domain/models/money';
import { Movement } from '../../../domain/models/movement.model';
import { MovementsPage } from './movements-page';

const movements: Movement[] = [
  {
    id: '1',
    type: 'income',
    amount: Money.fromEuros(2650),
    category: 'Nómina',
    description: 'Nómina mensual diciembre',
    date: '2026-12-01',
  },
  {
    id: '2',
    type: 'expense',
    amount: Money.fromEuros(142.3),
    category: 'Alimentación',
    description: 'Compra semanal Mercadona',
    date: '2026-12-11',
  },
];

describe('MovementsPage', () => {
  beforeEach(async () => {
    const facadeStub = {
      movements: signal(movements).asReadonly(),
      loading: signal(false).asReadonly(),
      error: signal<string | null>(null).asReadonly(),
      balance: signal(Money.zero()).asReadonly(),
      load: async () => undefined,
    };
    await TestBed.configureTestingModule({
      imports: [MovementsPage],
      providers: [{ provide: MovementsFacade, useValue: facadeStub }],
    }).compileComponents();
  });

  it('filtra por tipo y calcula el balance filtrado', () => {
    const fixture = TestBed.createComponent(MovementsPage);
    const page = fixture.componentInstance as unknown as {
      setTypeFilter: (filter: 'expense') => void;
      filteredMovements: () => Movement[];
      filteredBalance: () => Money;
    };

    page.setTypeFilter('expense');

    expect(page.filteredMovements().map((movement) => movement.id)).toEqual(['2']);
    expect(page.filteredBalance()).toEqual(Money.fromCents(-14230));
  });
});
