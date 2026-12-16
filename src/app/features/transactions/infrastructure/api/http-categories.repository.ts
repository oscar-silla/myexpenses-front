import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../../../../core/http/api-base-url.token';
import { Category } from '../../domain/models/category.model';
import { TransactionType } from '../../domain/models/transaction.model';
import { CategoriesRepository } from '../../domain/ports/categories-repository.port';
import { CategoryListResponseDto } from '../dto/category.dto';
import { categoryListDtoToDomain } from '../mappers/category.mapper';

/** Adaptador HTTP del catálogo de categorías (GET /categories). */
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
      this.http.get<CategoryListResponseDto>(`${this.apiBaseUrl}/categories`, { params }),
    );
    return categoryListDtoToDomain(dto);
  }
}
