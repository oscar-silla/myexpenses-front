import { computed, inject, Injectable, signal } from '@angular/core';
import { Category } from '../../domain/models/category.model';
import { FieldErrors } from '../../domain/models/create-transaction-error.model';
import {
  EditTransactionError,
  EditTransactionException,
} from '../../domain/models/edit-transaction-error.model';
import { Transaction, TransactionType } from '../../domain/models/transaction.model';
import { TransactionUpdate } from '../../domain/models/transaction-update.model';
import { DeleteTransactionUseCase } from '../use-cases/delete-transaction.use-case';
import { GetTransactionUseCase } from '../use-cases/get-transaction.use-case';
import { ListCategoriesUseCase } from '../use-cases/list-categories.use-case';
import { UpdateTransactionUseCase } from '../use-cases/update-transaction.use-case';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NOT_FOUND_MESSAGE = 'Este movimiento no existe.';
const GONE_MESSAGE = 'Este movimiento ya no existe.';

type EditAction = 'save' | 'delete';

const GENERIC_MESSAGES: Readonly<Record<EditAction, string>> = {
  save: 'No se han podido guardar los cambios. Inténtalo de nuevo.',
  delete: 'No se ha podido eliminar el movimiento. Inténtalo de nuevo.',
};

/**
 * Fachada de "Editar movimiento": carga, guardado y borrado de un movimiento.
 * Vive en los providers de la ruta, así que `start` reinicia todo el estado
 * y descarta las respuestas tardías de una sesión anterior.
 */
@Injectable()
export class EditTransactionFacade {
  private readonly getTransaction = inject(GetTransactionUseCase);
  private readonly updateTransaction = inject(UpdateTransactionUseCase);
  private readonly deleteTransaction = inject(DeleteTransactionUseCase);
  private readonly listCategories = inject(ListCategoriesUseCase);

  private readonly transactionState = signal<Transaction | null>(null);
  private readonly typeState = signal<TransactionType>('EXPENSE');
  private readonly categoriesState = signal<readonly Category[]>([]);
  private readonly categoriesLoadingState = signal(false);
  private readonly categoriesErrorState = signal<string | null>(null);
  private readonly loadingState = signal(false);
  private readonly notFoundState = signal<string | null>(null);
  private readonly loadErrorState = signal<string | null>(null);
  private readonly savingState = signal(false);
  private readonly deletingState = signal(false);
  private readonly deletedState = signal(false);
  private readonly successState = signal(false);
  private readonly fieldErrorsState = signal<FieldErrors>({});
  private readonly formErrorState = signal<string | null>(null);

  /** Datos guardados en el libro (no el borrador del formulario). */
  readonly transaction = this.transactionState.asReadonly();
  /** Tipo elegido en el formulario. */
  readonly type = this.typeState.asReadonly();
  readonly categories = this.categoriesState.asReadonly();
  readonly categoriesLoading = this.categoriesLoadingState.asReadonly();
  readonly categoriesError = this.categoriesErrorState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  /** Mensaje si el movimiento no existe; null en otro caso. */
  readonly notFound = this.notFoundState.asReadonly();
  readonly loadError = this.loadErrorState.asReadonly();
  readonly saving = this.savingState.asReadonly();
  readonly deleting = this.deletingState.asReadonly();
  /** El último guardado tuvo éxito. */
  readonly success = this.successState.asReadonly();
  readonly fieldErrors = this.fieldErrorsState.asReadonly();
  readonly formError = this.formErrorState.asReadonly();

  /** Guardado y borrado se excluyen mutuamente. */
  readonly busy = computed(
    () => this.savingState() || this.deletingState() || this.deletedState(),
  );

  readonly canSubmit = computed(
    () =>
      !this.busy() &&
      this.transactionState() !== null &&
      this.categoriesErrorState() === null &&
      this.categoriesState().length > 0,
  );

  private id = '';
  private session = 0;
  private categoriesRequestId = 0;

  /** Reinicia el estado y carga el movimiento. Un id que no es UUID no llega a la API. */
  start(id: string): Promise<void> {
    this.reset();
    this.id = id;
    if (!UUID.test(id)) {
      this.notFoundState.set(NOT_FOUND_MESSAGE);
      return Promise.resolve();
    }
    return this.load();
  }

  retryLoad(): Promise<void> {
    return this.loadingState() ? Promise.resolve() : this.load();
  }

  selectType(type: TransactionType): Promise<void> {
    if (type === this.typeState() || this.busy()) {
      return Promise.resolve();
    }
    this.typeState.set(type);
    this.clearCategoryError();
    return this.loadCategories();
  }

  reloadCategories(): Promise<void> {
    return this.loadCategories();
  }

  clearCategoryError(): void {
    this.fieldErrorsState.update((errors) => ({ ...errors, categoryCode: undefined }));
  }

  /** Devuelve true si el back aceptó los cambios. */
  async save(data: TransactionUpdate): Promise<boolean> {
    if (this.busy() || !this.transactionState()) {
      return false;
    }
    const session = this.session;
    this.beginAction(this.savingState);
    try {
      const updated = await this.updateTransaction.execute(this.id, data);
      if (session !== this.session) {
        return false;
      }
      this.transactionState.set(updated);
      this.successState.set(true);
      return true;
    } catch (error) {
      if (session === this.session) {
        this.applyError(error, 'save');
      }
      return false;
    } finally {
      if (session === this.session) {
        this.savingState.set(false);
      }
    }
  }

  /** Devuelve true si el movimiento se ha borrado. */
  async remove(): Promise<boolean> {
    if (this.busy() || !this.transactionState()) {
      return false;
    }
    const session = this.session;
    this.beginAction(this.deletingState);
    try {
      await this.deleteTransaction.execute(this.id);
      if (session !== this.session) {
        return false;
      }
      this.deletedState.set(true);
      return true;
    } catch (error) {
      if (session === this.session) {
        this.applyError(error, 'delete');
      }
      return false;
    } finally {
      if (session === this.session) {
        this.deletingState.set(false);
      }
    }
  }

  private reset(): void {
    this.session++;
    this.categoriesRequestId++;
    this.transactionState.set(null);
    this.typeState.set('EXPENSE');
    this.categoriesState.set([]);
    this.categoriesLoadingState.set(false);
    this.categoriesErrorState.set(null);
    this.loadingState.set(false);
    this.notFoundState.set(null);
    this.loadErrorState.set(null);
    this.savingState.set(false);
    this.deletingState.set(false);
    this.deletedState.set(false);
    this.successState.set(false);
    this.fieldErrorsState.set({});
    this.formErrorState.set(null);
  }

  private beginAction(state: typeof this.savingState): void {
    state.set(true);
    this.successState.set(false);
    this.fieldErrorsState.set({});
    this.formErrorState.set(null);
  }

  private async load(): Promise<void> {
    const session = this.session;
    this.loadingState.set(true);
    this.loadErrorState.set(null);
    try {
      const transaction = await this.getTransaction.execute(this.id);
      if (session !== this.session) {
        return;
      }
      this.transactionState.set(transaction);
      this.typeState.set(transaction.type);
    } catch (error) {
      if (session !== this.session) {
        return;
      }
      const { kind } = this.toFailure(error);
      // 404 del movimiento o 400 (id rechazado): no hay nada que reintentar.
      if (kind === 'not-found' || kind === 'validation') {
        this.notFoundState.set(NOT_FOUND_MESSAGE);
      } else {
        this.loadErrorState.set('No se ha podido cargar el movimiento.');
      }
      return;
    } finally {
      if (session === this.session) {
        this.loadingState.set(false);
      }
    }
    await this.loadCategories();
  }

  private toFailure(error: unknown): EditTransactionError {
    return error instanceof EditTransactionException ? error.error : { kind: 'unknown' };
  }

  private applyError(error: unknown, action: EditAction): void {
    const failure = this.toFailure(error);
    switch (failure.kind) {
      case 'not-found':
        this.transactionState.set(null);
        this.notFoundState.set(GONE_MESSAGE);
        break;
      case 'validation':
        if (action === 'delete') {
          this.formErrorState.set(GENERIC_MESSAGES.delete);
          break;
        }
        this.fieldErrorsState.set(failure.fieldErrors);
        this.formErrorState.set('Revisa los datos del formulario.');
        break;
      case 'category-not-found':
        this.fieldErrorsState.set({ categoryCode: 'La categoría seleccionada ya no existe.' });
        this.formErrorState.set('La categoría seleccionada ya no existe.');
        void this.loadCategories();
        break;
      default:
        this.formErrorState.set(GENERIC_MESSAGES[action]);
    }
  }

  private async loadCategories(): Promise<void> {
    const id = ++this.categoriesRequestId;
    this.categoriesLoadingState.set(true);
    this.categoriesErrorState.set(null);
    this.categoriesState.set([]);
    try {
      const categories = await this.listCategories.execute(this.typeState());
      if (id === this.categoriesRequestId) {
        this.categoriesState.set(categories);
      }
    } catch {
      if (id === this.categoriesRequestId) {
        this.categoriesErrorState.set('No se han podido cargar las categorías.');
      }
    } finally {
      if (id === this.categoriesRequestId) {
        this.categoriesLoadingState.set(false);
      }
    }
  }
}
