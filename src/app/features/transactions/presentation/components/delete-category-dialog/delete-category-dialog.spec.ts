import { TestBed } from '@angular/core/testing';
import { Category } from '../../../domain/models/category.model';
import { DeleteCategoryDialog } from './delete-category-dialog';

const category: Category = { code: 'abc', name: 'Salud', type: 'EXPENSE', color: '#4E8264' };

describe('DeleteCategoryDialog', () => {
  async function render(stage: 'confirm' | 'in-use') {
    await TestBed.configureTestingModule({ imports: [DeleteCategoryDialog] }).compileComponents();
    const fixture = TestBed.createComponent(DeleteCategoryDialog);
    fixture.componentRef.setInput('category', category);
    fixture.componentRef.setInput('stage', stage);
    fixture.detectChanges();
    return fixture;
  }

  it('primer paso: confirma sin prometer cifras de movimientos', async () => {
    const fixture = await render('confirm');
    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('¿Eliminar la categoría «Salud»?');
    expect(host.textContent).not.toContain('movimientos');
  });

  it('segundo paso: avisa de que borra todos los movimientos y es irreversible', async () => {
    const fixture = await render('in-use');
    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('todos sus movimientos');
    expect(host.textContent).toContain('irreversible');
  });
});
