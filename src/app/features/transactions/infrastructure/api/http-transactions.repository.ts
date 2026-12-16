import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../../../../core/http/api-base-url.token';
import { CreateTransactionException } from '../../domain/models/create-transaction-error.model';
import { NewTransaction } from '../../domain/models/new-transaction.model';
import { Transaction, TransactionPage } from '../../domain/models/transaction.model';
import { TransactionsQuery } from '../../domain/models/transaction-query.model';
import { TransactionsRepository } from '../../domain/ports/transactions-repository.port';
import { TransactionDto, TransactionPageDto } from '../dto/transaction.dto';
import { newTransactionToRequest } from '../mappers/new-transaction.mapper';
import { problemToCreateTransactionError } from '../mappers/problem.mapper';
import {
  transactionDtoToDomain,
  transactionPageDtoToDomain,
  transactionsQueryToParams,
} from '../mappers/transaction.mapper';

/** Adaptador HTTP del puerto TransactionsRepository (GET y POST /transactions). */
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

  async createTransaction(transaction: NewTransaction): Promise<Transaction> {
    let dto: TransactionDto;
    try {
      dto = await firstValueFrom(
        this.http.post<TransactionDto>(
          `${this.apiBaseUrl}/transactions`,
          newTransactionToRequest(transaction),
        ),
      );
    } catch (error) {
      throw new CreateTransactionException(
        error instanceof HttpErrorResponse
          ? problemToCreateTransactionError(error.status, error.error)
          : { kind: 'unknown' },
      );
    }
    return transactionDtoToDomain(dto);
  }
}
