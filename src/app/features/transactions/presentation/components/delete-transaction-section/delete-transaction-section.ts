import {
  Component,
  computed,
  effect,
  ElementRef,
  input,
  linkedSignal,
  output,
  viewChild,
} from '@angular/core';
import { formatCurrency } from '../../../../../shared/util/format-currency';
import { Transaction } from '../../../domain/models/transaction.model';

/** Zona de borrado con confirmación en línea. Solo emite la confirmación. */
@Component({
  selector: 'app-delete-transaction-section',
  templateUrl: './delete-transaction-section.html',
  styleUrls: ['../../styles/form-controls.css', './delete-transaction-section.css'],
})
export class DeleteTransactionSection {
  /** Movimiento tal y como está guardado. */
  readonly transaction = input.required<Transaction>();
  /** Abre la confirmación al entrar; nunca borra. */
  readonly startOpen = input(false);
  /** Hay un guardado o borrado en curso. */
  readonly disabled = input(false);
  readonly deleting = input(false);
  readonly confirmed = output<void>();

  protected readonly open = linkedSignal(() => this.startOpen());
  protected readonly amountLabel = computed(() => {
    const { amount, currency } = this.transaction().signedAmount;
    return formatCurrency(amount, currency);
  });

  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly confirmation = viewChild<ElementRef<HTMLElement>>('confirmation');

  constructor() {
    effect(() => this.confirmation()?.nativeElement.focus());
  }

  protected cancel(): void {
    this.trigger().nativeElement.focus();
    this.open.set(false);
  }
}
