import { Component, input, output } from '@angular/core';
import { TransactionType } from '../../../domain/models/transaction.model';

/** Conmutador presentacional Gasto / Ingreso. */
@Component({
  selector: 'app-type-toggle',
  templateUrl: './type-toggle.html',
  styleUrl: './type-toggle.css',
})
export class TypeToggle {
  readonly type = input.required<TransactionType>();
  readonly typeChange = output<TransactionType>();
}
