/** Campos del formulario de categoría que el back puede rechazar. */
export type CategoryField = 'name' | 'type' | 'color';

/** Errores de campo con mensaje ya en español. */
export type CategoryFieldErrors = Readonly<
  Partial<Record<CategoryField, string>>
>;

/** Motivos por los que el back rechaza (o no puede atender) la gestión de categorías. */
export type CategoryError =
  | { readonly kind: 'validation'; readonly fieldErrors: CategoryFieldErrors }
  | { readonly kind: 'already-exists' }
  | { readonly kind: 'not-found' }
  | { readonly kind: 'in-use' }
  | { readonly kind: 'unknown' };

/** Excepción que el puerto lanza al fallar una operación; envuelve el error de dominio. */
export class CategoryException extends Error {
  constructor(readonly error: CategoryError) {
    super(`Category operation failed: ${error.kind}`);
    this.name = 'CategoryException';
  }
}
