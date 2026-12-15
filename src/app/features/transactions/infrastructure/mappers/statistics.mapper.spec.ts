import { CategoryBreakdownDto, PeriodSummaryDto } from '../dto/statistics.dto';
import { categoryBreakdownDtoToDomain, periodSummaryDtoToDomain } from './statistics.mapper';

describe('statistics mapper', () => {
  it('convierte el resumen del periodo', () => {
    const dto: PeriodSummaryDto = {
      period: { from: '2026-12-01', to: '2026-12-31' },
      currency: 'EUR',
      totalIncome: 3420,
      totalExpense: 1645.8,
      balance: 1774.2,
    };

    const summary = periodSummaryDtoToDomain(dto);

    expect(summary.totalIncome.cents).toBe(342000);
    expect(summary.totalExpense.cents).toBe(164580);
    expect(summary.balance.cents).toBe(177420);
    expect(summary.balance.currency).toBe('EUR');
  });

  it('convierte el desglose por categoría con los importes en la moneda del periodo', () => {
    const dto: CategoryBreakdownDto = {
      period: { from: '2026-12-01', to: '2026-12-31' },
      currency: 'EUR',
      groups: [
        {
          type: 'EXPENSE',
          total: 100,
          categories: [
            { code: 'GROCERIES', name: 'Alimentación', color: '#E07A5F', amount: 60, percentage: 60 },
            { code: 'LEISURE', name: 'Ocio', color: '#3D405B', amount: 40, percentage: 40 },
          ],
        },
      ],
    };

    const breakdown = categoryBreakdownDtoToDomain(dto);

    expect(breakdown.groups).toHaveLength(1);
    expect(breakdown.groups[0].total.cents).toBe(10000);
    expect(breakdown.groups[0].categories.map((c) => c.percentage)).toEqual([60, 40]);
    expect(breakdown.groups[0].categories[0].amount.currency).toBe('EUR');
  });
});
