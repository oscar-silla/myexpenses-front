import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../../../../core/http/api-base-url.token';
import { CreateTransactionException } from '../../domain/models/create-transaction-error.model';
import { EditTransactionException } from '../../domain/models/edit-transaction-error.model';
import { NewTransaction } from '../../domain/models/new-transaction.model';
import { Transaction, TransactionPage } from '../../domain/models/transaction.model';
import { TransactionUpdate } from '../../domain/models/transaction-update.model';
import { TransactionsQuery } from '../../domain/models/transaction-query.model';
import { TransactionsRepository } from '../../domain/ports/transactions-repository.port';
import { TransactionDto, TransactionPageDto } from '../dto/transaction.dto';
import { newTransactionToRequest } from '../mappers/new-transaction.mapper';
import {
  problemToCreateTransactionError,
  problemToEditTransactionError,
} from '../mappers/problem.mapper';
import { transactionUpdateToRequest } from '../mappers/transaction-update.mapper';
import {
  transactionDtoToDomain,
  transactionPageDtoToDomain,
  transactionsQueryToParams,
} from '../mappers/transaction.mapper';

/** Adaptador HTTP del puerto TransactionsRepository (/transactions y /transactions/{id}). */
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

  async getTransaction(id: string): Promise<Transaction> {
    const dto = await this.edit(() =>
      firstValueFrom(this.http.get<TransactionDto>(this.transactionUrl(id))),
    );
    return transactionDtoToDomain(dto);
  }

  async updateTransaction(id: string, data: TransactionUpdate): Promise<Transaction> {
    const dto = await this.edit(() =>
      firstValueFrom(
        this.http.put<TransactionDto>(this.transactionUrl(id), transactionUpdateToRequest(data)),
      ),
    );
    return transactionDtoToDomain(dto);
  }

  async deleteTransaction(id: string): Promise<void> {
    await this.edit(() => firstValueFrom(this.http.delete<void>(this.transactionUrl(id))));
  }

  private transactionUrl(id: string): string {
    return `${this.apiBaseUrl}/transactions/${encodeURIComponent(id)}`;
  }

  /** Traduce cualquier fallo HTTP a `EditTransactionException`. */
  private async edit<T>(request: () => Promise<T>): Promise<T> {
    try {
      return await request();
    } catch (error) {
      throw new EditTransactionException(
        error instanceof HttpErrorResponse
          ? problemToEditTransactionError(error.status, error.error)
          : { kind: 'unknown' },
      );
    }
  }
}
