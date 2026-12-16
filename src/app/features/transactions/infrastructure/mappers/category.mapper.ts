import { Category } from '../../domain/models/category.model';
import { CategoryDto, CategoryListResponseDto } from '../dto/category.dto';

/** Color neutro para colores del back que no cumplan #RRGGBB (anti inyección CSS). */
export const NEUTRAL_COLOR = '#7A7368';

const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

export function categoryDtoToDomain(dto: CategoryDto): Category {
  return {
    code: dto.code,
    name: dto.name,
    type: dto.type,
    color: HEX_COLOR.test(dto.color) ? dto.color : NEUTRAL_COLOR,
  };
}

/** Respuesta defensiva: si `items` no es un array se devuelve una lista vacía. */
export function categoryListDtoToDomain(dto: CategoryListResponseDto): readonly Category[] {
  return Array.isArray(dto?.items) ? dto.items.map(categoryDtoToDomain) : [];
}
