import { problemToCategoryError } from './problem.mapper';

import { problemToCreateTransactionError, problemToEditTransactionError } from './problem.mapper';

describe('problemToCreateTransactionError', () => {
  it('VALIDATION_ERROR con errors[] devuelve errores por campo en español', () => {
    const result = problemToCreateTransactionError(400, {
      status: 400,
      code: 'VALIDATION_ERROR',
      errors: [
        { field: 'amount', message: 'must be greater than or equal to 0.01' },
        { field: 'description', message: 'size must be between 1 and 60' },
      ],
    });
    expect(result.kind).toBe('validation');
    if (result.kind === 'validation') {
      expect(Object.keys(result.fieldErrors).sort()).toEqual(['amount', 'description']);
      expect(result.fieldErrors.amount).toContain('0,01');
    }
  });

  it('ignora campos desconocidos', () => {
    const result = problemToCreateTransactionError(400, {
      status: 400,
      code: 'VALIDATION_ERROR',
      errors: [{ field: 'constructor', message: 'x' }, { field: 'otro', message: 'y' }, null, 3],
    });
    expect(result).toEqual({ kind: 'validation', fieldErrors: {} });
  });

  it('VALIDATION_ERROR con errors vacío o ausente => validation sin campos', () => {
    expect(problemToCreateTransactionError(400, { status: 400, code: 'VALIDATION_ERROR', errors: [] })).toEqual({
      kind: 'validation',
      fieldErrors: {},
    });
    expect(problemToCreateTransactionError(400, { status: 400, code: 'VALIDATION_ERROR' })).toEqual({
      kind: 'validation',
      fieldErrors: {},
    });
  });

  it('INVALID_AMOUNT marca el campo importe', () => {
    const result = problemToCreateTransactionError(400, { status: 400, code: 'INVALID_AMOUNT' });
    expect(result.kind === 'validation' && Object.keys(result.fieldErrors)).toEqual(['amount']);
  });

  it('INVALID_DESCRIPTION marca el campo descripción', () => {
    const result = problemToCreateTransactionError(400, { status: 400, code: 'INVALID_DESCRIPTION' });
    expect(result.kind === 'validation' && Object.keys(result.fieldErrors)).toEqual(['description']);
  });

  it('CATEGORY_NOT_FOUND (422)', () => {
    expect(problemToCreateTransactionError(422, { status: 422, code: 'CATEGORY_NOT_FOUND' })).toEqual({
      kind: 'category-not-found',
    });
  });

  it('INTERNAL_ERROR y 5xx => unknown', () => {
    expect(problemToCreateTransactionError(500, { status: 500, code: 'INTERNAL_ERROR' })).toEqual({ kind: 'unknown' });
  });

  it('error de red (status 0) => unknown', () => {
    expect(problemToCreateTransactionError(0, new ProgressEvent('error'))).toEqual({ kind: 'unknown' });
  });

  it('cuerpo nulo, HTML o de otro tipo => unknown', () => {
    expect(problemToCreateTransactionError(502, null)).toEqual({ kind: 'unknown' });
    expect(problemToCreateTransactionError(502, '<html>Bad gateway</html>')).toEqual({ kind: 'unknown' });
    expect(problemToCreateTransactionError(400, [])).toEqual({ kind: 'unknown' });
  });

  it('un código de validación con status distinto de 400 => unknown', () => {
    expect(problemToCreateTransactionError(500, { code: 'VALIDATION_ERROR' })).toEqual({ kind: 'unknown' });
  });

  it('errors[] con todos los campos conocidos los devuelve todos', () => {
    const fields = ['type', 'amount', 'categoryCode', 'description', 'date'];
    const result = problemToCreateTransactionError(400, {
      code: 'VALIDATION_ERROR',
      errors: fields.map((field) => ({ field, message: 'x' })),
    });
    expect(result.kind === 'validation' && Object.keys(result.fieldErrors).sort()).toEqual([...fields].sort());
  });

  it('no muestra el mensaje en inglés del back, solo el propio', () => {
    const result = problemToCreateTransactionError(400, {
      code: 'VALIDATION_ERROR',
      errors: [{ field: 'amount', message: 'must be greater than or equal to 0.01' }],
    });
    expect(result.kind === 'validation' && result.fieldErrors.amount).not.toContain('must be');
  });

  it('errors que no es un array se ignora', () => {
    expect(problemToCreateTransactionError(400, { code: 'VALIDATION_ERROR', errors: 'x' })).toEqual({
      kind: 'validation',
      fieldErrors: {},
    });
  });

  it('CATEGORY_NOT_FOUND se reconoce con independencia del status', () => {
    expect(problemToCreateTransactionError(400, { code: 'CATEGORY_NOT_FOUND' })).toEqual({
      kind: 'category-not-found',
    });
  });

  it('code que no es string => unknown', () => {
    expect(problemToCreateTransactionError(400, { code: 42 })).toEqual({ kind: 'unknown' });
  });

  it('un 404 con code desconocido => unknown', () => {
    expect(problemToCreateTransactionError(404, { code: 'NOT_FOUND' })).toEqual({ kind: 'unknown' });
  });
});

describe('problemToCategoryError', () => {
  it('CATEGORY_ALREADY_EXISTS 409 => already-exists', () => {
    expect(problemToCategoryError(409, { code: 'CATEGORY_ALREADY_EXISTS' })).toEqual({
      kind: 'already-exists',
    });
  });

  it('CATEGORY_NOT_FOUND 404 => not-found', () => {
    expect(problemToCategoryError(404, { code: 'CATEGORY_NOT_FOUND' })).toEqual({
      kind: 'not-found',
    });
  });

  it('CATEGORY_IN_USE 409 => in-use', () => {
    expect(problemToCategoryError(409, { code: 'CATEGORY_IN_USE' })).toEqual({ kind: 'in-use' });
  });

  it('VALIDATION_ERROR con errors[] devuelve errores por campo en español', () => {
    const result = problemToCategoryError(400, {
      code: 'VALIDATION_ERROR',
      errors: [{ field: 'name', message: 'size must be between 1 and 60' }],
    });
    expect(result.kind).toBe('validation');
    if (result.kind === 'validation') {
      expect(result.fieldErrors.name).toContain('60');
      expect(result.fieldErrors.name).not.toContain('size must');
    }
  });

  it('ignora campos desconocidos y cuerpos no Problem', () => {
    expect(
      problemToCategoryError(400, { code: 'VALIDATION_ERROR', errors: [{ field: 'x' }] }),
    ).toEqual({ kind: 'validation', fieldErrors: {} });
    expect(problemToCategoryError(500, null)).toEqual({ kind: 'unknown' });
    expect(problemToCategoryError(0, new ProgressEvent('error'))).toEqual({ kind: 'unknown' });
  });
});

const DATE_MESSAGE = 'La fecha debe estar entre el 01/01/1900 y el 31/12/2100.';

describe('INVALID_DATE', () => {
  it.each([
    ['alta', problemToCreateTransactionError],
    ['edición', problemToEditTransactionError],
  ])('en %s marca el campo fecha con el rango, aun sin errors[]', (_, map) => {
    expect(map(400, { code: 'INVALID_DATE', detail: 'date out of range' })).toEqual({
      kind: 'validation',
      fieldErrors: { date: DATE_MESSAGE },
    });
  });

  it('con status distinto de 400 es unknown', () => {
    expect(problemToCreateTransactionError(500, { code: 'INVALID_DATE' })).toEqual({
      kind: 'unknown',
    });
  });
});

describe('problemToEditTransactionError', () => {
  it('404 TRANSACTION_NOT_FOUND => not-found', () => {
    expect(problemToEditTransactionError(404, { code: 'TRANSACTION_NOT_FOUND' })).toEqual({
      kind: 'not-found',
    });
  });

  it('404 CATEGORY_NOT_FOUND => category-not-found, no not-found', () => {
    expect(problemToEditTransactionError(404, { code: 'CATEGORY_NOT_FOUND' })).toEqual({
      kind: 'category-not-found',
    });
  });

  it.each([
    [404, null],
    [404, '<html>Not found</html>'],
    [404, []],
    [404, {}],
    [500, { code: 'INTERNAL_ERROR', detail: 'stack' }],
    [0, new ProgressEvent('error')],
  ])('status %i con cuerpo sin code conocido => unknown', (status, body) => {
    expect(problemToEditTransactionError(status, body)).toEqual({ kind: 'unknown' });
  });

  it('400 VALIDATION_ERROR conserva los errores por campo', () => {
    const result = problemToEditTransactionError(400, {
      code: 'VALIDATION_ERROR',
      errors: [{ field: 'date', message: 'x' }],
    });
    expect(result).toEqual({ kind: 'validation', fieldErrors: { date: DATE_MESSAGE } });
  });
});
