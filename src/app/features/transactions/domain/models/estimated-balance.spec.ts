import { estimateBalance } from './estimated-balance';
import { Money } from './money';

describe('estimateBalance', () => {
  const balance = Money.fromAmount(1774.2, 'EUR');

  it('resta el importe si es un gasto', () => {
    const result = estimateBalance(balance, 'EXPENSE', Money.fromAmount(142.3, 'EUR'));
    expect(result.cents).toBe(163190);
    expect(result.currency).toBe('EUR');
  });

  it('suma el importe si es un ingreso', () => {
    const result = estimateBalance(balance, 'INCOME', Money.fromAmount(620, 'EUR'));
    expect(result.cents).toBe(239420);
  });

  it('no acumula error de coma flotante (0,1 + 0,2)', () => {
    const result = estimateBalance(Money.fromAmount(0.1, 'EUR'), 'INCOME', Money.fromAmount(0.2, 'EUR'));
    expect(result.cents).toBe(30);
    expect(result.amount).toBe(0.3);
  });

  it('admite saldo negativo', () => {
    const result = estimateBalance(Money.fromAmount(10, 'EUR'), 'EXPENSE', Money.fromAmount(25.5, 'EUR'));
    expect(result.cents).toBe(-1550);
  });
});
