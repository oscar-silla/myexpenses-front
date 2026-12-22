import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Modal } from './modal';

@Component({
  imports: [Modal],
  template: `<app-modal labelledBy="t" (dismiss)="dismissed = dismissed + 1">
    <h2 id="t">Título</h2>
  </app-modal>`,
})
class Host {
  dismissed = 0;
}

describe('Modal', () => {
  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el, dialog: el.querySelector<HTMLElement>('[role="dialog"]')! };
  }

  it('expone un diálogo modal etiquetado con su contenido', () => {
    const { dialog } = render();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBe('t');
    expect(dialog.textContent).toContain('Título');
  });

  it('emite dismiss al hacer clic en el fondo, no dentro del diálogo', () => {
    const { fixture, el, dialog } = render();
    dialog.click();
    expect(fixture.componentInstance.dismissed).toBe(0);
    el.querySelector<HTMLElement>('.modal-scrim')!.click();
    expect(fixture.componentInstance.dismissed).toBe(1);
  });

  it('emite dismiss con Escape', () => {
    const { fixture, dialog } = render();
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(fixture.componentInstance.dismissed).toBe(1);
  });
});
