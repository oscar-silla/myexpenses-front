import {
  categoryActivityDtoToDomain,
  categoryActivityListDtoToDomain,
  createCategoryCommandToDto,
  updateCategoryCommandToDto,
} from './category.mapper';

import { CategoryDto } from '../dto/category.dto';
import { categoryDtoToDomain, categoryListDtoToDomain, NEUTRAL_COLOR } from './category.mapper';

const dto: CategoryDto = { code: 'GROCERIES', name: 'Alimentación', type: 'EXPENSE', color: '#E07A5F' };

describe('category mapper', () => {
  it('traduce el DTO al dominio', () => {
    expect(categoryDtoToDomain(dto)).toEqual(dto);
  });

  it('sustituye un color inválido por el neutro', () => {
    expect(categoryDtoToDomain({ ...dto, color: 'red; background:url(x)' }).color).toBe(NEUTRAL_COLOR);
    expect(categoryDtoToDomain({ ...dto, color: '#FFF' }).color).toBe(NEUTRAL_COLOR);
  });

  it('mapea la lista de items', () => {
    expect(categoryListDtoToDomain({ items: [dto] })).toEqual([dto]);
  });

  it('devuelve lista vacía si items falta o la respuesta es nula', () => {
    expect(categoryListDtoToDomain({} as never)).toEqual([]);
    expect(categoryListDtoToDomain(null as never)).toEqual([]);
  });
});

describe('category activity mapper', () => {
  it('mapea conteo y total a Money en céntimos', () => {
    const activity = categoryActivityDtoToDomain({
      ...dto,
      transactionCount: 2,
      total: 355.8,
      currency: 'EUR',
    });
    expect(activity.transactionCount).toBe(2);
    expect(activity.total.cents).toBe(35580);
    expect(activity.total.currency).toBe('EUR');
  });

  it('actividad ausente o no numérica se trata como cero', () => {
    expect(categoryActivityDtoToDomain(dto).transactionCount).toBe(0);
    expect(categoryActivityDtoToDomain(dto).total.cents).toBe(0);
    const weird = categoryActivityDtoToDomain({
      ...dto,
      transactionCount: Number.NaN,
      total: Number.POSITIVE_INFINITY,
    });
    expect(weird.transactionCount).toBe(0);
    expect(weird.total.cents).toBe(0);
  });

  it('moneda no ISO se sustituye por EUR', () => {
    expect(categoryActivityDtoToDomain({ ...dto, currency: 'euro!' }).total.currency).toBe('EUR');
  });

  it('lista de actividad defensiva ante items ausente', () => {
    expect(categoryActivityListDtoToDomain({} as never)).toEqual([]);
    expect(categoryActivityListDtoToDomain(null as never)).toEqual([]);
  });

  it('comandos a DTO sin campos undefined', () => {
    expect(createCategoryCommandToDto({ name: 'Salud', type: 'EXPENSE', color: '#22553B' })).toEqual({
      name: 'Salud',
      type: 'EXPENSE',
      color: '#22553B',
    });
    expect(updateCategoryCommandToDto({ name: 'Salud' })).toEqual({ name: 'Salud' });
    expect(updateCategoryCommandToDto({ color: '#22553B' })).toEqual({ color: '#22553B' });
  });
});
