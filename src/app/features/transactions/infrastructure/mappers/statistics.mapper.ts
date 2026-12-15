import { Money } from '../../domain/models/money';
import { CategoryBreakdown, PeriodSummary } from '../../domain/models/statistics.model';
import { CategoryBreakdownDto, PeriodSummaryDto } from '../dto/statistics.dto';

export function periodSummaryDtoToDomain(dto: PeriodSummaryDto): PeriodSummary {
  return {
    period: { ...dto.period },
    totalIncome: Money.fromAmount(dto.totalIncome, dto.currency),
    totalExpense: Money.fromAmount(dto.totalExpense, dto.currency),
    balance: Money.fromAmount(dto.balance, dto.currency),
  };
}

export function categoryBreakdownDtoToDomain(dto: CategoryBreakdownDto): CategoryBreakdown {
  return {
    period: { ...dto.period },
    groups: dto.groups.map((group) => ({
      type: group.type,
      total: Money.fromAmount(group.total, dto.currency),
      categories: group.categories.map((category) => ({
        code: category.code,
        name: category.name,
        color: category.color,
        amount: Money.fromAmount(category.amount, dto.currency),
        percentage: category.percentage,
      })),
    })),
  };
}
