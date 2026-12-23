import { TestBed } from '@angular/core/testing';
import { TransactionType } from '../../../domain/models/transaction.model';
import { TypeToggle } from './type-toggle';

describe('TypeToggle', () => {
  function setup(type: TransactionType) {
    const fixture = TestBed.createComponent(TypeToggle);
    fixture.componentRef.setInput('type', type);
    const emitted: TransactionType[] = [];
    fixture.componentInstance.typeChange.subscribe((value) => emitted.push(value));
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const [expense, income] = [...element.querySelectorAll('button')];
    return { fixture, element, expense, income, emitted };
  }

  it('marca con aria-pressed el tipo recibido y agrupa los botones con nombre', () => {
    const { fixture, element, expense, income } = setup('EXPENSE');

    expect(element.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(
      'Tipo de movimiento',
    );
    expect(expense.getAttribute('aria-pressed')).toBe('true');
    expect(income.getAttribute('aria-pressed')).toBe('false');

    fixture.componentRef.setInput('type', 'INCOME');
    fixture.detectChanges();
    expect(expense.getAttribute('aria-pressed')).toBe('false');
    expect(income.getAttribute('aria-pressed')).toBe('true');
  });

  it('emite el tipo pulsado sin cambiar su estado por sí mismo', () => {
    const { fixture, expense, income, emitted } = setup('EXPENSE');

    income.click();
    expense.click();
    fixture.detectChanges();

    expect(emitted).toEqual(['INCOME', 'EXPENSE']);
    expect(income.getAttribute('aria-pressed')).toBe('false');
    expect(income.type).toBe('button');
  });
});
