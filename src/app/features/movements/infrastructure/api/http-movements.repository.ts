import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../../../../core/http/api-base-url.token';
import { Movement } from '../../domain/models/movement.model';
import { MovementsRepository } from '../../domain/ports/movements-repository.port';
import { MovementDto } from '../dto/movement.dto';
import { movementDtoToDomain } from '../mappers/movement.mapper';

/** Adaptador HTTP del puerto MovementsRepository. */
@Injectable()
export class HttpMovementsRepository extends MovementsRepository {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  async getMovements(): Promise<Movement[]> {
    const dtos = await firstValueFrom(
      this.http.get<MovementDto[]>(`${this.apiBaseUrl}/movements`),
    );
    return dtos.map(movementDtoToDomain);
  }
}
