import { Money } from '../../domain/models/money';
import { Movement } from '../../domain/models/movement.model';
import { MovementDto } from '../dto/movement.dto';

/** Traduce entre el DTO de la API y el modelo de dominio. */
export function movementDtoToDomain(dto: MovementDto): Movement {
  return {
    id: dto.id,
    type: dto.type,
    amount: Money.fromEuros(dto.amountEuros),
    category: dto.category,
    description: dto.description,
    date: dto.date,
  };
}

export function movementDomainToDto(movement: Movement): MovementDto {
  return {
    id: movement.id,
    type: movement.type,
    amountEuros: movement.amount.euros,
    category: movement.category,
    description: movement.description,
    date: movement.date,
  };
}
