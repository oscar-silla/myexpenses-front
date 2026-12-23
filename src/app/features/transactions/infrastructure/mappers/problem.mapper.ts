import {
  CategoryError,
  CategoryField,
  CategoryFieldErrors,
} from '../../domain/models/category-error.model';

import {
  CreateTransactionError,
  FieldErrors,
  NewTransactionField,
} from '../../domain/models/create-transaction-error.model';
import { EditTransactionError } from '../../domain/models/edit-transaction-error.model';

/** Mensajes en español por campo; el texto del back (inglés) no se muestra. */
const FIELD_MESSAGES: Readonly<Record<NewTransactionField, string>> = {
  type: 'El tipo de movimiento no es válido.',
  amount: 'El importe debe estar entre 0,01 y 999.999.999,99.',
  categoryCode: 'Selecciona una categoría válida.',
  description: 'La descripción es obligatoria y admite hasta 60 caracteres.',
  date: 'La fecha debe estar entre el 01/01/1900 y el 31/12/2100.',
};

const VALIDATION_CODES = new Set([
  'VALIDATION_ERROR',
  'INVALID_AMOUNT',
  'INVALID_DESCRIPTION',
  'INVALID_DATE',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isField(value: unknown): value is NewTransactionField {
  return typeof value === 'string' && Object.hasOwn(FIELD_MESSAGES, value);
}

/**
 * Traduce la respuesta de error de POST o PUT /transactions (Problem) a un error
 * de dominio. Defensivo: cuerpo nulo, HTML o sin `code` => `unknown`.
 */
export function problemToCreateTransactionError(
  status: number,
  body: unknown,
): CreateTransactionError {
  const problem = isRecord(body) ? body : {};
  const code = typeof problem['code'] === 'string' ? problem['code'] : '';

  if (code === 'CATEGORY_NOT_FOUND') {
    return { kind: 'category-not-found' };
  }
  if (VALIDATION_CODES.has(code) && status === 400) {
    const fieldErrors: Partial<Record<NewTransactionField, string>> = {};
    const errors = Array.isArray(problem['errors']) ? problem['errors'] : [];
    for (const entry of errors) {
      if (isRecord(entry) && isField(entry['field'])) {
        fieldErrors[entry['field']] = FIELD_MESSAGES[entry['field']];
      }
    }
    if (code === 'INVALID_AMOUNT') {
      fieldErrors.amount = FIELD_MESSAGES.amount;
    } else if (code === 'INVALID_DESCRIPTION') {
      fieldErrors.description = FIELD_MESSAGES.description;
    } else if (code === 'INVALID_DATE') {
      fieldErrors.date = FIELD_MESSAGES.date;
    }
    return { kind: 'validation', fieldErrors: fieldErrors as FieldErrors };
  }
  return { kind: 'unknown' };
}

/**
 * Errores de GET/PUT/DELETE /transactions/{id}. Los 404 se discriminan por
 * `code`: movimiento inexistente o categoría inexistente.
 */
export function problemToEditTransactionError(
  status: number,
  body: unknown,
): EditTransactionError {
  if (isRecord(body) && body['code'] === 'TRANSACTION_NOT_FOUND') {
    return { kind: 'not-found' };
  }
  return problemToCreateTransactionError(status, body);
}

/** Mensajes en español por campo de categoría; el texto del back no se muestra. */
const CATEGORY_FIELD_MESSAGES: Readonly<Record<CategoryField, string>> = {
  name: 'El nombre es obligatorio y admite hasta 60 caracteres.',
  type: 'El tipo de categoría no es válido.',
  color: 'El color debe tener formato #RRGGBB.',
};

function isCategoryField(value: unknown): value is CategoryField {
  return (
    typeof value === 'string' && Object.hasOwn(CATEGORY_FIELD_MESSAGES, value)
  );
}

/**
 * Traduce la respuesta de error de la gestión de categorías (Problem) a un
 * error de dominio, discriminando por `code` estable, no por el status.
 * Defensivo: cuerpo nulo, HTML o sin `code` => `unknown`.
 */
export function problemToCategoryError(
  status: number,
  body: unknown,
): CategoryError {
  const problem = isRecord(body) ? body : {};
  const code = typeof problem['code'] === 'string' ? problem['code'] : '';

  switch (code) {
    case 'CATEGORY_ALREADY_EXISTS':
      return { kind: 'already-exists' };
    case 'CATEGORY_NOT_FOUND':
      return { kind: 'not-found' };
    case 'CATEGORY_IN_USE':
      return { kind: 'in-use' };
    case 'VALIDATION_ERROR': {
      if (status !== 400) {
        return { kind: 'unknown' };
      }
      const fieldErrors: Partial<Record<CategoryField, string>> = {};
      const errors = Array.isArray(problem['errors']) ? problem['errors'] : [];
      for (const entry of errors) {
        if (isRecord(entry) && isCategoryField(entry['field'])) {
          fieldErrors[entry['field']] = CATEGORY_FIELD_MESSAGES[entry['field']];
        }
      }
      return {
        kind: 'validation',
        fieldErrors: fieldErrors as CategoryFieldErrors,
      };
    }
    default:
      return { kind: 'unknown' };
  }
}
