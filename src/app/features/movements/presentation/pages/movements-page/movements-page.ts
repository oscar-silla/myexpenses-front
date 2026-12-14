import { Component, inject, OnInit } from '@angular/core';
import { EmptyState } from '../../../../../shared/ui/empty-state/empty-state';
import { formatEuro } from '../../../../../shared/util/format-euro';
import { MovementsFacade } from '../../../application/facades/movements.facade';
import { MovementList } from '../../components/movement-list/movement-list';

/** Componente contenedor: conecta la fachada con la vista. */
@Component({
  selector: 'app-movements-page',
  imports: [EmptyState, MovementList],
  templateUrl: './movements-page.html',
  styleUrl: './movements-page.css',
})
export class MovementsPage implements OnInit {
  protected readonly facade = inject(MovementsFacade);
  protected readonly formatEuro = formatEuro;

  ngOnInit(): void {
    void this.facade.load();
  }
}
