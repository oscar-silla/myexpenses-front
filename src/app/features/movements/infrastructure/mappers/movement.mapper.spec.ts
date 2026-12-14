import { Money } from '../../domain/models/money';
import { MovementDto } from '../dto/movement.dto';
import { movementDomainToDto, movementDtoToDomain } from './movement.mapper';

describe('movement mapper', () => {
  const dto: MovementDto = {
    id: '42',
    type: 'expense',
    amountEuros: 142.3,
    category: 'Alimentación',
    description: 'Compra semanal Mercadona',
    date: '2026-12-11',
  };

  it('convierte el DTO a modelo de dominio con Money en céntimos', () => {
    const movement = movementDtoToDomain(dto);

    expect(movement.id).toBe('42');
    expect(movement.amount).toEqual(Money.fromCents(14230));
    expect(movement.category).toBe('Alimentación');
  });

  it('hace el viaje de ida y vuelta sin perder datos', () => {
    expect(movementDomainToDto(movementDtoToDomain(dto))).toEqual(dto);
  });
});
