import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../../../../core/http/api-base-url.token';
import { TransactionPage } from '../../domain/models/transaction.model';
import { TransactionsQuery } from '../../domain/models/transaction-query.model';
import { TransactionsRepository } from '../../domain/ports/transactions-repository.port';
import { TransactionPageDto } from '../dto/transaction.dto';
import {
  transactionPageDtoToDomain,
  transactionsQueryToParams,
} from '../mappers/transaction.mapper';

/** Adaptador HTTP del puerto TransactionsRepository (GET /transactions). */
@Injectable()
export class HttpTransactionsRepository extends TransactionsRepository {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  async getTransactions(query: TransactionsQuery): Promise<TransactionPage> {
    const dto = await firstValueFrom(
      this.http.get<TransactionPageDto>(`${this.apiBaseUrl}/transactions`, {
        params: transactionsQueryToParams(query),
      }),
    );
    return transactionPageDtoToDomain(dto);
  }
}
