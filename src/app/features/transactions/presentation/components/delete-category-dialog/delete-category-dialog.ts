import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { Category } from '../../../domain/models/category.model';

/**
 * Confirmación de borrado en dos pasos, espejo del contrato:
 * `confirm` primero sin flag; si el back responde que está en uso,
 * la página pasa a `in-use` y confirmar borra también los movimientos.
 */
@Component({
  selector: 'app-delete-category-dialog',
  templateUrl: './delete-category-dialog.html',
  styleUrl: './delete-category-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeleteCategoryDialog {
  readonly category = input.required<Category>();
  readonly stage = input<'confirm' | 'in-use'>('confirm');
  readonly submitting = input(false);

  readonly confirm = output<void>();
  readonly dismiss = output<void>();
}
