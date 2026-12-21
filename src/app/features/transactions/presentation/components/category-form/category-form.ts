import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CATEGORY_NAME_MAX_LENGTH } from '../../../domain/models/category-command.model';
import { CategoryFieldErrors } from '../../../domain/models/category-error.model';
import { Category } from '../../../domain/models/category.model';
import { TransactionType } from '../../../domain/models/transaction.model';

/** Valores del formulario que la página traduce a comando de dominio. */
export interface CategoryFormValue {
  readonly name: string;
  readonly type: TransactionType;
  readonly color: string;
}

/** Paleta cerrada del sistema de diseño Minimalista Editorial. */
export const CATEGORY_PALETTE: readonly string[] = [
  '#22553B',
  '#4E8264',
  '#82B796',
  '#A23E28',
  '#C85A42',
  '#733C40',
  '#B57B52',
  '#7A7368',
];

/**
 * Formulario presentacional de categoría (alta o modificación).
 * En modificación el tipo se muestra deshabilitado: es inmutable.
 */
@Component({
  selector: 'app-category-form',
  imports: [ReactiveFormsModule],
  templateUrl: './category-form.html',
  styleUrl: './category-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryForm implements OnInit {
  /** Categoría a modificar; null = alta nueva. */
  readonly category = input<Category | null>(null);
  readonly initialType = input<TransactionType>('EXPENSE');
  readonly fieldErrors = input<CategoryFieldErrors>({});
  readonly submitting = input(false);

  readonly save = output<CategoryFormValue>();
  readonly dismiss = output<void>();

  protected readonly palette = CATEGORY_PALETTE;
  protected readonly nameMaxLength = CATEGORY_NAME_MAX_LENGTH;
  protected readonly isEdit = computed(() => this.category() !== null);

  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.maxLength(CATEGORY_NAME_MAX_LENGTH),
      ],
    }),
    type: new FormControl<TransactionType>('EXPENSE', { nonNullable: true }),
    color: new FormControl(CATEGORY_PALETTE[3], { nonNullable: true }),
  });

  private readonly submitted = signal(false);
  private readonly formEvents = toSignal(this.form.events);

  protected readonly nameError = computed<string | null>(() => {
    this.formEvents();
    const control = this.form.controls.name;
    if ((this.submitted() || control.touched) && control.invalid) {
      return control.errors?.['maxlength']
        ? `El nombre admite como máximo ${CATEGORY_NAME_MAX_LENGTH} caracteres.`
        : 'Escribe un nombre para la categoría.';
    }
    return this.fieldErrors().name ?? null;
  });

  ngOnInit(): void {
    const category = this.category();
    if (category) {
      this.form.setValue({
        name: category.name,
        type: category.type,
        color: category.color,
      });
      this.form.controls.type.disable();
    } else {
      const type = this.initialType();
      this.form.patchValue({
        type,
        color: type === 'INCOME' ? CATEGORY_PALETTE[0] : CATEGORY_PALETTE[3],
      });
    }
  }

  protected selectColor(color: string): void {
    this.form.controls.color.setValue(color);
    this.form.controls.color.markAsTouched();
  }

  protected isSelectedColor(color: string): boolean {
    this.formEvents();
    return this.form.controls.color.value === color;
  }

  protected onSubmit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid || this.submitting()) {
      return;
    }
    const value = this.form.getRawValue();
    this.save.emit({
      name: value.name.trim(),
      type: value.type,
      color: value.color,
    });
  }
}
