import { Component, input } from '@angular/core';
import { formatEuro } from '../../../../../shared/util/format-euro';
import { Movement } from '../../../domain/models/movement.model';
import { signedAmount } from '../../../domain/services/movement-rules';

/** Componente presentacional: solo recibe datos y los pinta. */
@Component({
  selector: 'app-movement-list',
  templateUrl: './movement-list.html',
  styleUrl: './movement-list.css',
})
export class MovementList {
  readonly movements = input.required<readonly Movement[]>();

  protected signedAmountLabel(movement: Movement): string {
    return formatEuro(signedAmount(movement).euros);
  }

  protected shortDate(movement: Movement): string {
    const date = new Date(`${movement.date}T00:00:00`);
    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'short',
    }).format(date);
  }
}
