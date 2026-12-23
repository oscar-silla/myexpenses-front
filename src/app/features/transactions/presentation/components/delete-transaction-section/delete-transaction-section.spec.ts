import { TestBed } from '@angular/core/testing';
import { Money } from '../../../domain/models/money';
import { Transaction } from '../../../domain/models/transaction.model';
import { DeleteTransactionSection } from './delete-transaction-section';

const transaction: Transaction = {
  id: '1',
  type: 'EXPENSE',
  amount: Money.fromAmount(142.3, 'EUR'),
  signedAmount: Money.fromAmount(-142.3, 'EUR'),
  description: 'Compra',
  date: '2026-12-11',
  category: { code: 'GROCERIES', name: 'Alimentación', color: '#E07A5F' },
  createdAt: '2026-12-11T10:00:00Z',
};

describe('DeleteTransactionSection', () => {
  async function setup(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(DeleteTransactionSection);
    fixture.componentRef.setInput('transaction', transaction);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    const confirmed = vi.fn();
    fixture.componentInstance.confirmed.subscribe(confirmed);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const button = (name: string) =>
      [...element.querySelectorAll('button')].find((b) => b.textContent?.trim() === name);
    const group = () => element.querySelector<HTMLElement>('[role="group"]');
    return { fixture, button, group, confirmed };
  }

  it('empieza cerrada', async () => {
    const { button, group } = await setup();

    expect(group()).toBeNull();
    expect(button('Eliminar movimiento')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('al abrir muestra descripción e importe con signo, recibe el foco y no confirma', async () => {
    const { fixture, button, group, confirmed } = await setup();

    button('Eliminar movimiento')!.click();
    await fixture.whenStable();

    expect(group()?.textContent).toContain('"Compra"');
    expect(group()?.textContent).toMatch(/-142,30/);
    expect(document.activeElement).toBe(group());
    expect(button('Eliminar movimiento')?.getAttribute('aria-expanded')).toBe('true');
    expect(confirmed).not.toHaveBeenCalled();
  });

  it('startOpen abre con el foco en la confirmación sin emitir', async () => {
    const { group, confirmed } = await setup({ startOpen: true });

    expect(group()).not.toBeNull();
    expect(document.activeElement).toBe(group());
    expect(confirmed).not.toHaveBeenCalled();
  });

  it('Cancelar cierra, devuelve el foco al disparador y no emite', async () => {
    const { fixture, button, group, confirmed } = await setup({ startOpen: true });

    button('Cancelar')!.click();
    await fixture.whenStable();

    expect(group()).toBeNull();
    expect(document.activeElement).toBe(button('Eliminar movimiento'));
    expect(confirmed).not.toHaveBeenCalled();
  });

  it('"Confirmar borrado" emite una vez', async () => {
    const { button, confirmed } = await setup({ startOpen: true });

    button('Confirmar borrado')!.click();

    expect(confirmed).toHaveBeenCalledTimes(1);
  });

  it('borrando: muestra "Eliminando…" y deshabilita las acciones', async () => {
    const { button, confirmed } = await setup({ startOpen: true, disabled: true, deleting: true });

    button('Eliminando…')!.click();

    expect(button('Eliminando…')?.disabled).toBe(true);
    expect(button('Cancelar')?.disabled).toBe(true);
    expect(button('Eliminar movimiento')?.disabled).toBe(true);
    expect(confirmed).not.toHaveBeenCalled();
  });
});
