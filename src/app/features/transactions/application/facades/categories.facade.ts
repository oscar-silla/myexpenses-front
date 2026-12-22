import { computed, inject, Injectable, signal } from '@angular/core';
import { CategoryActivity } from '../../domain/models/category-activity.model';
import {
  CreateCategoryCommand,
  UpdateCategoryCommand,
} from '../../domain/models/category-command.model';
import {
  CategoryException,
  CategoryFieldErrors,
} from '../../domain/models/category-error.model';
import { Category } from '../../domain/models/category.model';
import { PeriodSelection } from '../../domain/models/transaction-query.model';
import { TransactionType } from '../../domain/models/transaction.model';
import { CreateCategoryUseCase } from '../use-cases/create-category.use-case';
import { DeleteCategoryUseCase } from '../use-cases/delete-category.use-case';
import { ListCategoryActivityUseCase } from '../use-cases/list-category-activity.use-case';
import { UpdateCategoryUseCase } from '../use-cases/update-category.use-case';

/** Resultado de un intento de borrado, para la confirmación en dos pasos. */
export type DeleteCategoryResult = 'deleted' | 'in-use' | 'error';

/**
 * Fachada de "Gestión de categorías": actividad del periodo por tipo y
 * operaciones de alta, modificación y borrado con errores de campo.
 * La presentación solo habla con esta clase.
 */
@Injectable()
export class CategoriesFacade {
  private readonly listActivity = inject(ListCategoryActivityUseCase);
  private readonly createCategory = inject(CreateCategoryUseCase);
  private readonly updateCategory = inject(UpdateCategoryUseCase);
  private readonly deleteCategory = inject(DeleteCategoryUseCase);

  private readonly activitiesState = signal<readonly CategoryActivity[]>([]);
  private readonly loadingState = signal(false);
  private readonly errorState = signal<string | null>(null);
  private readonly periodState = signal<PeriodSelection | undefined>(undefined);
  private readonly typeState = signal<TransactionType>('EXPENSE');
  private readonly submittingState = signal(false);
  private readonly fieldErrorsState = signal<CategoryFieldErrors>({});
  private readonly formErrorState = signal<string | null>(null);

  readonly activities = this.activitiesState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly period = this.periodState.asReadonly();
  readonly type = this.typeState.asReadonly();
  readonly submitting = this.submittingState.asReadonly();
  readonly fieldErrors = this.fieldErrorsState.asReadonly();
  readonly formError = this.formErrorState.asReadonly();

  readonly visibleActivities = computed(() =>
    this.activitiesState().filter(
      (activity) => activity.category.type === this.typeState(),
    ),
  );
  readonly expenseCount = computed(
    () =>
      this.activitiesState().filter((a) => a.category.type === 'EXPENSE')
        .length,
  );
  readonly incomeCount = computed(
    () =>
      this.activitiesState().filter((a) => a.category.type === 'INCOME').length,
  );

  private requestId = 0;

  load(): Promise<void> {
    return this.reload();
  }

  selectPeriod(period: PeriodSelection | undefined): Promise<void> {
    this.periodState.set(period);
    return this.reload();
  }

  selectType(type: TransactionType): void {
    this.typeState.set(type);
  }

  clearFormErrors(): void {
    this.fieldErrorsState.set({});
    this.formErrorState.set(null);
  }

  /** Crea la categoría; true si el back la aceptó (y la lista se recargó). */
  async create(command: CreateCategoryCommand): Promise<boolean> {
    return this.submit(async () => {
      await this.createCategory.execute(command);
      this.typeState.set(command.type);
    });
  }

  /** Modifica nombre/color; true si el back lo aceptó (y la lista se recargó). */
  async update(
    category: Category,
    command: UpdateCategoryCommand,
  ): Promise<boolean> {
    return this.submit(async () => {
      await this.updateCategory.execute(category.type, category.code, command);
    });
  }

  /**
   * Elimina la categoría. Sin `deleteTransactions`, si tiene movimientos el
   * back responde `in-use` y la presentación ofrece el segundo paso.
   */
  async delete(
    category: Category,
    deleteTransactions: boolean,
  ): Promise<DeleteCategoryResult> {
    if (this.submittingState()) {
      return 'error';
    }
    this.submittingState.set(true);
    this.clearFormErrors();
    try {
      await this.deleteCategory.execute(
        category.type,
        category.code,
        deleteTransactions,
      );
    } catch (error) {
      const failure =
        error instanceof CategoryException
          ? error.error
          : { kind: 'unknown' as const };
      if (failure.kind === 'in-use') {
        return 'in-use';
      }
      if (failure.kind === 'not-found') {
        this.formErrorState.set('La categoría ya no existe.');
        await this.reload();
      } else {
        this.formErrorState.set(
          'No se ha podido eliminar la categoría. Inténtalo de nuevo.',
        );
      }
      return 'error';
    } finally {
      this.submittingState.set(false);
    }
    await this.reload();
    return 'deleted';
  }

  private async submit(action: () => Promise<void>): Promise<boolean> {
    if (this.submittingState()) {
      return false;
    }
    this.submittingState.set(true);
    this.clearFormErrors();
    try {
      await action();
    } catch (error) {
      this.applyError(error);
      return false;
    } finally {
      this.submittingState.set(false);
    }
    await this.reload();
    return true;
  }

  private applyError(error: unknown): void {
    const failure =
      error instanceof CategoryException
        ? error.error
        : { kind: 'unknown' as const };
    switch (failure.kind) {
      case 'validation':
        this.fieldErrorsState.set(failure.fieldErrors);
        this.formErrorState.set('Revisa los datos del formulario.');
        break;
      case 'already-exists':
        this.fieldErrorsState.set({
          name: 'Ya existe una categoría con ese nombre para este tipo.',
        });
        this.formErrorState.set(
          'Ya existe una categoría con ese nombre para este tipo.',
        );
        break;
      case 'not-found':
        this.formErrorState.set('La categoría ya no existe.');
        void this.reload();
        break;
      default:
        this.formErrorState.set(
          'No se ha podido guardar la categoría. Inténtalo de nuevo.',
        );
    }
  }

  private async reload(): Promise<void> {
    const id = ++this.requestId;
    this.loadingState.set(true);
    this.errorState.set(null);
    try {
      const activities = await this.listActivity.execute(this.periodState());
      if (id === this.requestId) {
        this.activitiesState.set(activities);
      }
    } catch {
      if (id === this.requestId) {
        this.errorState.set('No se han podido cargar las categorías.');
      }
    } finally {
      if (id === this.requestId) {
        this.loadingState.set(false);
      }
    }
  }
}
