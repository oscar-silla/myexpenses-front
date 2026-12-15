import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../../../../core/http/api-base-url.token';
import { CategoryBreakdown, PeriodSummary } from '../../domain/models/statistics.model';
import { PeriodSelection } from '../../domain/models/transaction-query.model';
import { TransactionType } from '../../domain/models/transaction.model';
import { TransactionStatisticsRepository } from '../../domain/ports/transaction-statistics-repository.port';
import { CategoryBreakdownDto, PeriodSummaryDto } from '../dto/statistics.dto';
import { categoryBreakdownDtoToDomain, periodSummaryDtoToDomain } from '../mappers/statistics.mapper';
import { periodToParams } from '../mappers/transaction.mapper';

/** Adaptador HTTP de las estadísticas (GET /transactions/summary y /by-category). */
@Injectable()
export class HttpTransactionStatisticsRepository extends TransactionStatisticsRepository {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  async getPeriodSummary(period?: PeriodSelection): Promise<PeriodSummary> {
    const dto = await firstValueFrom(
      this.http.get<PeriodSummaryDto>(`${this.apiBaseUrl}/transactions/summary`, {
        params: periodToParams(period),
      }),
    );
    return periodSummaryDtoToDomain(dto);
  }

  async getCategoryBreakdown(
    period?: PeriodSelection,
    type?: TransactionType,
  ): Promise<CategoryBreakdown> {
    const params: Record<string, string> = periodToParams(period);
    if (type) {
      params['type'] = type;
    }
    const dto = await firstValueFrom(
      this.http.get<CategoryBreakdownDto>(`${this.apiBaseUrl}/transactions/by-category`, {
        params,
      }),
    );
    return categoryBreakdownDtoToDomain(dto);
  }
}
