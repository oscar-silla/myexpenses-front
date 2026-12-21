import {
  HttpClient,
  HttpErrorResponse,
  HttpParams,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../../../../core/http/api-base-url.token';
import { CategoryActivity } from '../../domain/models/category-activity.model';
import {
  CreateCategoryCommand,
  UpdateCategoryCommand,
} from '../../domain/models/category-command.model';
import { CategoryException } from '../../domain/models/category-error.model';
import { Category } from '../../domain/models/category.model';
import { PeriodSelection } from '../../domain/models/transaction-query.model';
import { TransactionType } from '../../domain/models/transaction.model';
import { CategoriesRepository } from '../../domain/ports/categories-repository.port';
import { CategoryDto, CategoryListResponseDto } from '../dto/category.dto';
import {
  categoryActivityListDtoToDomain,
  categoryDtoToDomain,
  categoryListDtoToDomain,
  createCategoryCommandToDto,
  updateCategoryCommandToDto,
} from '../mappers/category.mapper';
import { problemToCategoryError } from '../mappers/problem.mapper';

/** Adaptador HTTP de categorías (GET/POST/PATCH/DELETE /categories). */
@Injectable()
export class HttpCategoriesRepository extends CategoriesRepository {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  async list(type?: TransactionType): Promise<readonly Category[]> {
    let params = new HttpParams();
    if (type) {
      params = params.set('type', type);
    }
    const dto = await firstValueFrom(
      this.http.get<CategoryListResponseDto>(`${this.apiBaseUrl}/categories`, {
        params,
      }),
    );
    return categoryListDtoToDomain(dto);
  }

  async listActivity(
    period?: PeriodSelection,
  ): Promise<readonly CategoryActivity[]> {
    let params = new HttpParams();
    if (period?.kind === 'month') {
      params = params.set('yearMonth', period.yearMonth);
    } else if (period?.kind === 'range') {
      params = params.set('from', period.from).set('to', period.to);
    }
    const dto = await firstValueFrom(
      this.http.get<CategoryListResponseDto>(`${this.apiBaseUrl}/categories`, {
        params,
      }),
    );
    return categoryActivityListDtoToDomain(dto);
  }

  async create(command: CreateCategoryCommand): Promise<Category> {
    try {
      const dto = await firstValueFrom(
        this.http.post<CategoryDto>(
          `${this.apiBaseUrl}/categories`,
          createCategoryCommandToDto(command),
        ),
      );
      return categoryDtoToDomain(dto);
    } catch (error) {
      throw this.toCategoryException(error);
    }
  }

  async update(
    type: TransactionType,
    code: string,
    command: UpdateCategoryCommand,
  ): Promise<Category> {
    try {
      const dto = await firstValueFrom(
        this.http.patch<CategoryDto>(
          this.categoryUrl(type, code),
          updateCategoryCommandToDto(command),
        ),
      );
      return categoryDtoToDomain(dto);
    } catch (error) {
      throw this.toCategoryException(error);
    }
  }

  async delete(
    type: TransactionType,
    code: string,
    deleteTransactions: boolean,
  ): Promise<void> {
    const params = deleteTransactions
      ? new HttpParams().set('deleteTransactions', 'true')
      : undefined;
    try {
      await firstValueFrom(
        this.http.delete<void>(this.categoryUrl(type, code), { params }),
      );
    } catch (error) {
      throw this.toCategoryException(error);
    }
  }

  /** URL del recurso; tipo y código siempre codificados, nunca concatenados en crudo. */
  private categoryUrl(type: TransactionType, code: string): string {
    return `${this.apiBaseUrl}/categories/${encodeURIComponent(type)}/${encodeURIComponent(code)}`;
  }

  /** La presentación nunca ve `HttpErrorResponse`: solo errores de dominio. */
  private toCategoryException(error: unknown): CategoryException {
    if (error instanceof HttpErrorResponse) {
      return new CategoryException(
        problemToCategoryError(error.status, error.error),
      );
    }
    return new CategoryException({ kind: 'unknown' });
  }
}
