import { TestBed } from '@angular/core/testing';
import { Category } from '../../../domain/models/category.model';
import { CategoryForm, CategoryFormValue } from './category-form';

describe('CategoryForm', () => {
  async function render(category: Category | null) {
    await TestBed.configureTestingModule({ imports: [CategoryForm] }).compileComponents();
    const fixture = TestBed.createComponent(CategoryForm);
    fixture.componentRef.setInput('category', category);
    fixture.detectChanges();
    return fixture;
  }

  it('alta: emite nombre recortado, tipo y color de la paleta', async () => {
    const fixture = await render(null);
    const saved: CategoryFormValue[] = [];
    fixture.componentInstance.save.subscribe((value) => saved.push(value));
    const host = fixture.nativeElement as HTMLElement;
    const name = host.querySelector<HTMLInputElement>('input[type="text"]')!;
    name.value = '  Salud  ';
    name.dispatchEvent(new Event('input'));
    host.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(saved).toEqual([{ name: 'Salud', type: 'EXPENSE', color: '#A23E28' }]);
  });

  it('alta sin nombre no emite y muestra el error', async () => {
    const fixture = await render(null);
    const saved: CategoryFormValue[] = [];
    fixture.componentInstance.save.subscribe((value) => saved.push(value));
    const host = fixture.nativeElement as HTMLElement;
    host.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(saved).toEqual([]);
    expect(host.textContent).toContain('Escribe un nombre');
  });

  it('modificación: tipo deshabilitado y valores precargados', async () => {
    const category: Category = { code: 'abc', name: 'Salud', type: 'INCOME', color: '#22553B' };
    const fixture = await render(category);
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector<HTMLInputElement>('input[type="text"]')!.value).toBe('Salud');
    const typeButtons = [...host.querySelectorAll<HTMLButtonElement>('.type-toggle button')];
    expect(typeButtons.every((button) => button.disabled)).toBe(true);
    expect(host.textContent).toContain('El tipo no se puede cambiar');
  });
});
