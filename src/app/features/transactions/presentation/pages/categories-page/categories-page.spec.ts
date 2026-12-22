import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CategoriesFacade } from '../../../application/facades/categories.facade';
import { CategoryActivity } from '../../../domain/models/category-activity.model';
import { Category } from '../../../domain/models/category.model';
import { Money } from '../../../domain/models/money';
import { CategoriesPage } from './categories-page';

const expense: Category = { code: 'GROCERIES', name: 'Alimentación', type: 'EXPENSE', color: '#C85A42' };
const activity: CategoryActivity = {
  category: expense,
  transactionCount: 2,
  total: Money.fromAmount(355.8, 'EUR'),
};

function facadeStub() {
  return {
    activities: signal<readonly CategoryActivity[]>([activity]),
    visibleActivities: signal<readonly CategoryActivity[]>([activity]),
    loading: signal(false),
    error: signal<string | null>(null),
    period: signal(undefined),
    type: signal<'EXPENSE' | 'INCOME'>('EXPENSE'),
    submitting: signal(false),
    fieldErrors: signal({}),
    formError: signal<string | null>(null),
    expenseCount: signal(1),
    incomeCount: signal(0),
    load: vi.fn(async () => undefined),
    selectPeriod: vi.fn(async () => undefined),
    selectType: vi.fn(),
    clearFormErrors: vi.fn(),
    create: vi.fn(async () => true),
    update: vi.fn(async () => true),
    delete: vi.fn(async () => 'in-use' as const),
  };
}

describe('CategoriesPage', () => {
  async function render() {
    const facade = facadeStub();
    await TestBed.configureTestingModule({
      imports: [CategoriesPage],
      providers: [{ provide: CategoriesFacade, useValue: facade }],
    }).compileComponents();
    const fixture = TestBed.createComponent(CategoriesPage);
    fixture.detectChanges();
    return { fixture, facade, host: fixture.nativeElement as HTMLElement };
  }

  it('muestra la tarjeta con nombre, conteo y total del periodo', async () => {
    const { host, facade } = await render();
    expect(facade.load).toHaveBeenCalled();
    expect(host.textContent).toContain('Gestión de categorías');
    expect(host.textContent).toContain('Alimentación');
    expect(host.textContent).toContain('2 movimientos');
    expect(host.textContent).toContain('355,80');
    expect(host.textContent).toContain('Gastos (1)');
  });

  it('eliminar pasa al segundo paso si la fachada responde in-use', async () => {
    const { fixture, host, facade } = await render();
    const deleteButton = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
      (button) => button.textContent?.trim() === 'Eliminar',
    )!;
    deleteButton.click();
    fixture.detectChanges();
    expect(host.textContent).toContain('¿Eliminar la categoría «Alimentación»?');

    const confirm = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
      (button) => button.textContent?.trim() === 'Eliminar categoría',
    )!;
    confirm.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(facade.delete).toHaveBeenCalledWith(expense, false);
    expect(host.textContent).toContain('todos sus movimientos');
  });

  it('modificar abre un diálogo modal y cancelar lo cierra', async () => {
    const { fixture, host } = await render();
    const edit = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
      (button) => button.textContent?.trim() === 'Modificar',
    )!;
    edit.click();
    fixture.detectChanges();
    expect(host.querySelector('[role="dialog"]')).not.toBeNull();
    expect(host.textContent).toContain('Modificar categoría');

    const cancel = [...host.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find(
      (button) => button.textContent?.trim() === 'Cancelar',
    )!;
    cancel.click();
    fixture.detectChanges();
    expect(host.querySelector('[role="dialog"]')).toBeNull();
  });

  it('el diálogo de eliminar se cierra al borrar con éxito', async () => {
    const { fixture, host, facade } = await render();
    facade.delete.mockResolvedValueOnce('deleted' as never);
    [...host.querySelectorAll<HTMLButtonElement>('button')]
      .find((button) => button.textContent?.trim() === 'Eliminar')!
      .click();
    fixture.detectChanges();
    expect(host.querySelector('[role="dialog"]')).not.toBeNull();

    [...host.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')]
      .find((button) => button.textContent?.trim() === 'Eliminar categoría')!
      .click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(host.querySelector('[role="dialog"]')).toBeNull();
  });
});
