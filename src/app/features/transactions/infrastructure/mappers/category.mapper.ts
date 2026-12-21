import { CategoryActivity } from '../../domain/models/category-activity.model';
import {
  CreateCategoryCommand,
  UpdateCategoryCommand,
} from '../../domain/models/category-command.model';
import { Category } from '../../domain/models/category.model';
import { Money } from '../../domain/models/money';
import {
  CategoryDto,
  CategoryListResponseDto,
  CreateCategoryRequestDto,
  UpdateCategoryRequestDto,
} from '../dto/category.dto';

/** Color neutro para colores del back que no cumplan #RRGGBB (anti inyección CSS). */
export const NEUTRAL_COLOR = '#7A7368';

const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;
const DEFAULT_CURRENCY = 'EUR';

export function categoryDtoToDomain(dto: CategoryDto): Category {
  return {
    code: dto.code,
    name: dto.name,
    type: dto.type,
    color: HEX_COLOR.test(dto.color) ? dto.color : NEUTRAL_COLOR,
  };
}

/** Respuesta defensiva: si `items` no es un array se devuelve una lista vacía. */
export function categoryListDtoToDomain(
  dto: CategoryListResponseDto,
): readonly Category[] {
  return Array.isArray(dto?.items) ? dto.items.map(categoryDtoToDomain) : [];
}

/** Actividad del periodo; campos ausentes o no numéricos se tratan como cero. */
export function categoryActivityDtoToDomain(
  dto: CategoryDto,
): CategoryActivity {
  const count =
    typeof dto.transactionCount === 'number' &&
    Number.isFinite(dto.transactionCount)
      ? Math.max(0, Math.trunc(dto.transactionCount))
      : 0;
  const total =
    typeof dto.total === 'number' && Number.isFinite(dto.total) ? dto.total : 0;
  const currency =
    typeof dto.currency === 'string' && /^[A-Z]{3}$/.test(dto.currency)
      ? dto.currency
      : DEFAULT_CURRENCY;
  return {
    category: categoryDtoToDomain(dto),
    transactionCount: count,
    total: Money.fromAmount(total, currency),
  };
}

export function categoryActivityListDtoToDomain(
  dto: CategoryListResponseDto,
): readonly CategoryActivity[] {
  return Array.isArray(dto?.items)
    ? dto.items.map(categoryActivityDtoToDomain)
    : [];
}

export function createCategoryCommandToDto(
  command: CreateCategoryCommand,
): CreateCategoryRequestDto {
  return { name: command.name, type: command.type, color: command.color };
}

export function updateCategoryCommandToDto(
  command: UpdateCategoryCommand,
): UpdateCategoryRequestDto {
  return {
    ...(command.name !== undefined ? { name: command.name } : {}),
    ...(command.color !== undefined ? { color: command.color } : {}),
  };
}
