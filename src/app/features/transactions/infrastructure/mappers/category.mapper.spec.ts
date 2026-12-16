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
