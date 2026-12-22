import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { Modal } from '../../../../../shared/ui/modal/modal';
import { EmptyState } from '../../../../../shared/ui/empty-state/empty-state';
import { formatCurrency } from '../../../../../shared/util/format-currency';
import { CategoriesFacade } from '../../../application/facades/categories.facade';
import { CategoryActivity } from '../../../domain/models/category-activity.model';
import { Category } from '../../../domain/models/category.model';
import { TransactionType } from '../../../domain/models/transaction.model';
import {
  CategoryForm,
  CategoryFormValue,
} from '../../components/category-form/category-form';
import { DeleteCategoryDialog } from '../../components/delete-category-dialog/delete-category-dialog';

/** Componente contenedor de "Gestión de categorías": conecta la fachada con la vista. */
@Component({
  selector: 'app-categories-page',
  imports: [CategoryForm, DeleteCategoryDialog, EmptyState, Modal],
  templateUrl: './categories-page.html',
  styleUrl: './categories-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriesPage implements OnInit {
  protected readonly facade = inject(CategoriesFacade);
  protected readonly formatCurrency = formatCurrency;

  /** Categoría en edición; null con `formOpen` = alta nueva. */
  protected readonly editing = signal<Category | null>(null);
  protected readonly formOpen = signal(false);
  protected readonly deleting = signal<Category | null>(null);
  protected readonly deleteStage = signal<'confirm' | 'in-use'>('confirm');

  protected readonly selectedMonth = computed(() => {
    const period = this.facade.period();
    return period?.kind === 'month' ? period.yearMonth : '';
  });

  ngOnInit(): void {
    void this.facade.load();
  }

  protected onMonthChange(yearMonth: string): void {
    void this.facade.selectPeriod(
      yearMonth ? { kind: 'month', yearMonth } : undefined,
    );
  }

  protected selectType(type: TransactionType): void {
    this.facade.selectType(type);
  }

  protected openCreate(): void {
    this.facade.clearFormErrors();
    this.editing.set(null);
    this.formOpen.set(true);
  }

  protected openEdit(category: Category): void {
    this.facade.clearFormErrors();
    this.editing.set(category);
    this.formOpen.set(true);
  }

  protected closeForm(): void {
    this.formOpen.set(false);
    this.editing.set(null);
  }

  protected async onSave(value: CategoryFormValue): Promise<void> {
    const editing = this.editing();
    const saved = editing
      ? await this.facade.update(editing, {
          name: value.name,
          color: value.color,
        })
      : await this.facade.create(value);
    if (saved) {
      this.closeForm();
    }
  }

  protected openDelete(category: Category): void {
    this.facade.clearFormErrors();
    this.deleteStage.set('confirm');
    this.deleting.set(category);
  }

  protected closeDelete(): void {
    this.deleting.set(null);
    this.deleteStage.set('confirm');
  }

  protected async onConfirmDelete(): Promise<void> {
    const category = this.deleting();
    if (!category) {
      return;
    }
    const result = await this.facade.delete(
      category,
      this.deleteStage() === 'in-use',
    );
    if (result === 'in-use') {
      this.deleteStage.set('in-use');
    } else if (result === 'deleted') {
      this.closeDelete();
    }
  }

  protected activityLabel(activity: CategoryActivity): string {
    const count = activity.transactionCount;
    const movements = count === 1 ? '1 movimiento' : `${count} movimientos`;
    return `${movements} · ${formatCurrency(activity.total.amount, activity.total.currency)}`;
  }
}
