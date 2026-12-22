import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
} from '@angular/core';

/**
 * Contenedor modal genérico: capa con fondo, contenido proyectado y cierre
 * con Escape o clic en el fondo. El contenedor decide cuándo montarlo.
 */
@Component({
  selector: 'app-modal',
  templateUrl: './modal.html',
  styleUrl: './modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(keydown.escape)': 'dismiss.emit()' },
})
export class Modal {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** `id` del elemento que titula el diálogo. */
  readonly labelledBy = input.required<string>();
  readonly dismiss = output<void>();

  constructor() {
    afterNextRender(() => {
      this.host.nativeElement.querySelector<HTMLElement>('.modal')?.focus();
    });
  }
}
