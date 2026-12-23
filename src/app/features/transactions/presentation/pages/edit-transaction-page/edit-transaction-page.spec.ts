import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, ParamMap, provideRouter, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { EditTransactionFacade } from '../../../application/facades/edit-transaction.facade';
import { DeleteTransactionUseCase } from '../../../application/use-cases/delete-transaction.use-case';
import { GetTransactionUseCase } from '../../../application/use-cases/get-transaction.use-case';
import { ListCategoriesUseCase } from '../../../application/use-cases/list-categories.use-case';
import { UpdateTransactionUseCase } from '../../../application/use-cases/update-transaction.use-case';
import { Category } from '../../../domain/models/category.model';
import { EditTransactionException } from '../../../domain/models/edit-transaction-error.model';
import { Money } from '../../../domain/models/money';
import { TransactionUpdate } from '../../../domain/models/transaction-update.model';
import { Transaction, TransactionType } from '../../../domain/models/transaction.model';
import { EditTransactionPage } from './edit-transaction-page';

const ID = '3f2b8c1a-9d4e-4f6a-8b2c-1a2b3c4d5e6f';

const stored: Transaction = {
  id: ID,
  type: 'EXPENSE',
  amount: Money.fromAmount(142.3, 'EUR'),
  signedAmount: Money.fromAmount(-142.3, 'EUR'),
  description: 'Compra Mercadona',
  date: '2026-12-11',
  category: { code: 'HOUSING', name: 'Vivienda', color: '#A23E28' },
  createdAt: '2026-12-11T10:00:00Z',
};

const expense: Category[] = [
  { code: 'GROCERIES', name: 'Alimentación', type: 'EXPENSE', color: '#E07A5F' },
  { code: 'HOUSING', name: 'Vivienda', type: 'EXPENSE', color: '#A23E28' },
];
const income: Category[] = [{ code: 'SALARY', name: 'Nómina', type: 'INCOME', color: '#22553B' }];

describe('EditTransactionPage', () => {
  const get = vi.fn<(id: string) => Promise<Transaction>>();
  const update = vi.fn<(id: string, data: TransactionUpdate) => Promise<Transaction>>();
  const remove = vi.fn<(id: string) => Promise<void>>();
  const list = vi.fn<(type?: TransactionType) => Promise<readonly Category[]>>();
  let fixture: ComponentFixture<EditTransactionPage>;
  let element: HTMLElement;
  let navigate: ReturnType<typeof vi.fn>;
  let params: BehaviorSubject<ParamMap>;

  beforeEach(() => {
    vi.resetAllMocks();
    get.mockResolvedValue(stored);
    update.mockImplementation(async (_, data) => ({
      ...stored,
      description: data.description,
      amount: data.amount,
      date: data.date,
    }));
    remove.mockResolvedValue();
    list.mockImplementation(async (type) => (type === 'INCOME' ? income : expense));
  });

  async function setup(query: Record<string, string> = {}, id = ID): Promise<void> {
    params = new BehaviorSubject(convertToParamMap({ id }));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        EditTransactionFacade,
        { provide: GetTransactionUseCase, useValue: { execute: get } },
        { provide: UpdateTransactionUseCase, useValue: { execute: update } },
        { provide: DeleteTransactionUseCase, useValue: { execute: remove } },
        { provide: ListCategoriesUseCase, useValue: { execute: list } },
        {
          provide: ActivatedRoute,
          useValue: { paramMap: params, snapshot: { queryParamMap: convertToParamMap(query) } },
        },
      ],
    });
    navigate = vi.fn(async () => true);
    TestBed.inject(Router).navigate = navigate as unknown as Router['navigate'];
    fixture = TestBed.createComponent(EditTransactionPage);
    element = fixture.nativeElement as HTMLElement;
    await settle();
  }

  async function settle(): Promise<void> {
    for (let i = 0; i < 3; i++) {
      await new Promise((resolve) => setTimeout(resolve));
      fixture.detectChanges();
      await fixture.whenStable();
    }
  }

  const field = <T extends HTMLInputElement | HTMLSelectElement = HTMLInputElement>(name: string) =>
    element.querySelector(`#edit-${name}`) as T;
  const errorOf = (name: string) =>
    element.querySelector(`#edit-${name}-error`)?.textContent?.trim();
  const button = (name: string) =>
    [...element.querySelectorAll('button')].find((b) => b.textContent?.trim() === name);
  const confirmation = () => element.querySelector<HTMLElement>('[role="group"][tabindex="-1"]');

  async function write(name: string, value: string): Promise<void> {
    const control = field<HTMLInputElement | HTMLSelectElement>(name);
    control.value = value;
    control.dispatchEvent(new Event(control instanceof HTMLSelectElement ? 'change' : 'input'));
    await settle();
  }

  async function click(name: string): Promise<void> {
    button(name)!.click();
    await settle();
  }

  async function submit(): Promise<void> {
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await settle();
  }

  describe('precarga', () => {
    it('rellena el formulario con los datos guardados', async () => {
      await setup();

      expect(get).toHaveBeenCalledWith(ID);
      expect(field('amount').value).toBe('142.3');
      expect(field('date').value).toBe('2026-12-11');
      expect(field<HTMLSelectElement>('category').value).toBe('HOUSING');
      expect(field('description').value).toBe('Compra Mercadona');
      expect(button('Gasto')?.getAttribute('aria-pressed')).toBe('true');
      expect(element.querySelector('[role="alert"]')).toBeNull();
      expect(confirmation()).toBeNull();
    });

    it('declara los límites de fecha y descripción', async () => {
      await setup();

      expect(field('date').getAttribute('min')).toBe('1900-01-01');
      expect(field('date').getAttribute('max')).toBe('2100-12-31');
      expect(field('description').getAttribute('maxlength')).toBe('60');
    });

    it('indica que está cargando', async () => {
      get.mockReturnValue(new Promise(() => undefined));
      await setup();

      expect(element.querySelector('[role="status"]')?.textContent).toContain('Cargando movimiento');
      expect(element.querySelector('form')).toBeNull();
    });

    it('un id no válido muestra que no existe, sin formulario ni borrado', async () => {
      await setup({ confirm: 'delete' }, 'abc');

      expect(get).not.toHaveBeenCalled();
      expect(element.querySelector('[role="alert"]')?.textContent).toContain('no existe');
      expect(element.querySelector('form')).toBeNull();
      expect(button('Confirmar borrado')).toBeUndefined();
    });

    it('un error de carga ofrece reintentar', async () => {
      get.mockRejectedValueOnce(new EditTransactionException({ kind: 'unknown' }));
      await setup();

      await click('Reintentar');

      expect(field('amount').value).toBe('142.3');
    });

    it('al cambiar de id en la ruta vuelve a cargar y rellenar', async () => {
      await setup();
      await write('description', 'borrador');
      const other = '11111111-2222-3333-4444-555555555555';
      get.mockResolvedValue({ ...stored, id: other, description: 'Otro' });

      params.next(convertToParamMap({ id: other }));
      await settle();

      expect(field('description').value).toBe('Otro');
    });
  });

  describe('validación y guardado', () => {
    it('envía los datos editados en céntimos y con la descripción recortada', async () => {
      await setup();
      await write('amount', '19.99');
      await write('description', '  Nueva  ');
      await write('category', 'GROCERIES');
      await write('date', '2026-11-30');

      await submit();

      expect(update).toHaveBeenCalledTimes(1);
      const [id, data] = update.mock.calls[0];
      expect(id).toBe(ID);
      expect(data).toMatchObject({
        type: 'EXPENSE',
        categoryCode: 'GROCERIES',
        description: 'Nueva',
        date: '2026-11-30',
      });
      expect(data.amount.cents).toBe(1999);
      expect(field('description').value).toBe('Nueva');
      expect(element.textContent).toContain('Cambios guardados correctamente');
    });

    it.each([
      ['amount', '', 'Introduce un importe.'],
      ['amount', '0.009', 'El importe mínimo es 0,01 €.'],
      ['amount', '1.005', 'El importe admite como máximo 2 decimales.'],
      ['amount', '1000000000', 'El importe máximo es 999.999.999,99 €.'],
      ['description', '   ', 'Escribe una descripción.'],
      ['description', 'a'.repeat(61), 'La descripción admite como máximo 60 caracteres.'],
      ['date', '', 'Introduce una fecha.'],
      ['date', '1899-12-31', 'La fecha debe estar entre el 01/01/1900 y el 31/12/2100.'],
      ['date', '2101-01-01', 'La fecha debe estar entre el 01/01/1900 y el 31/12/2100.'],
    ])('no guarda con %s = %j', async (name, value, message) => {
      await setup();
      await write(name, value);

      await submit();

      expect(update).not.toHaveBeenCalled();
      expect(errorOf(name)).toBe(message);
      expect(field(name).getAttribute('aria-invalid')).toBe('true');
      expect(element.querySelector('[role="alert"]')?.textContent).toContain(message);
    });

    it.each(['1900-01-01', '2100-12-31'])('guarda la fecha límite %s', async (date) => {
      await setup();
      await write('date', date);

      await submit();

      expect(update.mock.calls[0][1].date).toBe(date);
    });

    it('un dato antiguo fuera de rango se señala, no se guarda y sí se puede borrar', async () => {
      get.mockResolvedValue({ ...stored, date: '1899-12-31' });
      await setup();
      expect(errorOf('date')).toContain('01/01/1900');

      await submit();
      expect(update).not.toHaveBeenCalled();

      await click('Eliminar movimiento');
      await click('Confirmar borrado');
      expect(remove).toHaveBeenCalledExactlyOnceWith(ID);
    });

    it('cambiar de tipo carga sus categorías, vacía la elegida y exige otra', async () => {
      await setup();

      await click('Ingreso');

      const select = field<HTMLSelectElement>('category');
      expect([...select.options].map((o) => o.textContent?.trim())).toEqual([
        'Selecciona una categoría',
        'Nómina',
      ]);
      expect(select.value).toBe('');
      await submit();
      expect(update).not.toHaveBeenCalled();
      expect(errorOf('category')).toBe('Selecciona una categoría.');

      await write('category', 'SALARY');
      await submit();
      expect(update.mock.calls[0][1]).toMatchObject({ type: 'INCOME', categoryCode: 'SALARY' });
    });

    it('pulsar el tipo ya elegido conserva la categoría', async () => {
      await setup();

      await click('Gasto');

      expect(field<HTMLSelectElement>('category').value).toBe('HOUSING');
    });

    it('fallo de categorías: bloquea guardar, permite reintentar y conserva la categoría', async () => {
      list.mockRejectedValueOnce(new Error('boom'));
      await setup();
      expect(element.textContent).toContain('No se han podido cargar las categorías.');
      expect(button('Guardar cambios')?.disabled).toBe(true);

      // El catálogo llega bien al reintentar.
      await click('Reintentar');

      expect(button('Guardar cambios')?.disabled).toBe(false);
      expect(field<HTMLSelectElement>('category').options.length).toBe(3);
      expect(field<HTMLSelectElement>('category').value).toBe('HOUSING');
      await submit();
      expect(update).toHaveBeenCalledTimes(1);
    });

    it('404 de categoría: recarga el catálogo y muestra el rechazo en el campo', async () => {
      update.mockRejectedValue(new EditTransactionException({ kind: 'category-not-found' }));
      await setup();
      list.mockResolvedValue([expense[0]]);

      await submit();

      expect(errorOf('category')).toBe('La categoría seleccionada ya no existe.');
      expect(field<HTMLSelectElement>('category').value).toBe('');

      await write('category', 'GROCERIES');
      expect(errorOf('category')).toBeUndefined();
    });

    it('un error del servidor conserva lo escrito', async () => {
      update.mockRejectedValue(new EditTransactionException({ kind: 'unknown' }));
      await setup();
      await write('description', 'Borrador');

      await submit();

      expect(element.querySelector('[role="alert"]')?.textContent).toContain(
        'No se han podido guardar los cambios.',
      );
      expect(field('description').value).toBe('Borrador');
    });

    it('404 al guardar sustituye el formulario por "ya no existe"', async () => {
      update.mockRejectedValue(new EditTransactionException({ kind: 'not-found' }));
      await setup();

      await submit();

      expect(element.textContent).toContain('Este movimiento ya no existe.');
      expect(element.querySelector('form')).toBeNull();
    });

    it('mientras guarda deshabilita formulario y borrado y no repite la petición', async () => {
      update.mockReturnValue(new Promise(() => undefined));
      await setup();

      await submit();
      await submit();

      expect(update).toHaveBeenCalledTimes(1);
      expect(button('Guardando…')?.disabled).toBe(true);
      expect(button('Eliminar movimiento')?.disabled).toBe(true);
      expect(element.querySelector('fieldset')?.disabled).toBe(true);
    });
  });

  describe('borrado', () => {
    it('?confirm=delete abre la confirmación con el foco y no borra', async () => {
      await setup({ confirm: 'delete' });

      expect(confirmation()).not.toBeNull();
      expect(document.activeElement).toBe(confirmation());
      expect(remove).not.toHaveBeenCalled();
    });

    it.each(['true', 'DELETE', ''])('?confirm=%j no abre la confirmación', async (confirm) => {
      await setup({ confirm });
      expect(confirmation()).toBeNull();
    });

    it('cancelar no borra y devuelve el foco al botón', async () => {
      await setup({ confirm: 'delete' });

      await click('Cancelar');

      expect(remove).not.toHaveBeenCalled();
      expect(navigate).not.toHaveBeenCalled();
      expect(confirmation()).toBeNull();
      expect(document.activeElement).toBe(button('Eliminar movimiento'));
    });

    it('confirmar borra y vuelve al listado con el aviso, reemplazando el historial', async () => {
      await setup();
      await click('Eliminar movimiento');

      await click('Confirmar borrado');

      expect(remove).toHaveBeenCalledExactlyOnceWith(ID);
      expect(navigate).toHaveBeenCalledExactlyOnceWith(['/transactions'], {
        state: { notice: 'transaction-deleted' },
        replaceUrl: true,
      });
    });

    it('si el borrado falla muestra el error y no navega', async () => {
      remove.mockRejectedValue(new EditTransactionException({ kind: 'unknown' }));
      await setup({ confirm: 'delete' });

      await click('Confirmar borrado');

      expect(navigate).not.toHaveBeenCalled();
      expect(element.querySelector('[role="alert"]')?.textContent).toContain(
        'No se ha podido eliminar el movimiento.',
      );
    });

    it('si se abandona la pantalla antes de la respuesta no navega', async () => {
      let resolve!: () => void;
      remove.mockReturnValue(new Promise<void>((done) => (resolve = done)));
      await setup({ confirm: 'delete' });
      await click('Confirmar borrado');

      fixture.destroy();
      resolve();
      await new Promise((done) => setTimeout(done));

      expect(navigate).not.toHaveBeenCalled();
    });
  });
});
