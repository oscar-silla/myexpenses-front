import { problemToCreateTransactionError } from './problem.mapper';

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
