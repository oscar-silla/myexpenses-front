import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CategoryException } from '../../domain/models/category-error.model';
import { HttpCategoriesRepository } from './http-categories.repository';

const BASE = 'http://localhost:8080/api/v1';

describe('HttpCategoriesRepository', () => {
  let repository: HttpCategoriesRepository;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HttpCategoriesRepository, provideHttpClient(), provideHttpClientTesting()],
    });
    repository = TestBed.inject(HttpCategoriesRepository);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('pide /categories con el parámetro type y mapea los items', async () => {
    const promise = repository.list('INCOME');
    const req = http.expectOne((r) => r.url === `${BASE}/categories`);
    expect(req.request.params.get('type')).toBe('INCOME');
    req.flush({ items: [{ code: 'SALARY', name: 'Nómina', type: 'INCOME', color: '#22553B' }] });

    expect((await promise).map((c) => c.code)).toEqual(['SALARY']);
  });

  it('sin tipo no envía el parámetro type', async () => {
    const promise = repository.list();
    const req = http.expectOne((r) => r.url === `${BASE}/categories`);
    expect(req.request.params.has('type')).toBe(false);
    req.flush({ items: [] });
    expect(await promise).toEqual([]);
  });

  it('propaga el error HTTP', async () => {
    const promise = repository.list('EXPENSE').catch((e: unknown) => e);
    http.expectOne((r) => r.url === `${BASE}/categories`).flush('x', { status: 500, statusText: 'err' });
    expect(await promise).toBeInstanceOf(HttpErrorResponse);
  });
});


describe('HttpCategoriesRepository gestión', () => {
  let repository: HttpCategoriesRepository;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HttpCategoriesRepository, provideHttpClient(), provideHttpClientTesting()],
    });
    repository = TestBed.inject(HttpCategoriesRepository);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('listActivity envía yearMonth y mapea la actividad', async () => {
    const promise = repository.listActivity({ kind: 'month', yearMonth: '2026-12' });
    const req = http.expectOne((r) => r.url === `${BASE}/categories`);
    expect(req.request.params.get('yearMonth')).toBe('2026-12');
    req.flush({
      items: [
        {
          code: 'GROCERIES',
          name: 'Alimentación',
          type: 'EXPENSE',
          color: '#C85A42',
          transactionCount: 2,
          total: 355.8,
          currency: 'EUR',
        },
      ],
    });
    const result = await promise;
    expect(result[0].transactionCount).toBe(2);
    expect(result[0].total.cents).toBe(35580);
  });

  it('create hace POST y devuelve la categoría creada', async () => {
    const promise = repository.create({ name: 'Salud', type: 'EXPENSE', color: '#4E8264' });
    const req = http.expectOne(`${BASE}/categories`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Salud', type: 'EXPENSE', color: '#4E8264' });
    req.flush({ code: 'abc', name: 'Salud', type: 'EXPENSE', color: '#4E8264' });
    expect((await promise).code).toBe('abc');
  });

  it('create con nombre duplicado lanza CategoryException already-exists', async () => {
    const promise = repository
      .create({ name: 'Salud', type: 'EXPENSE', color: '#4E8264' })
      .catch((e: unknown) => e);
    http
      .expectOne(`${BASE}/categories`)
      .flush({ code: 'CATEGORY_ALREADY_EXISTS' }, { status: 409, statusText: 'Conflict' });
    const error = await promise;
    expect(error).toBeInstanceOf(CategoryException);
    expect((error as CategoryException).error.kind).toBe('already-exists');
  });

  it('update hace PATCH a la URL codificada', async () => {
    const promise = repository.update('EXPENSE', 'a/b', { name: 'Salud' });
    const req = http.expectOne(`${BASE}/categories/EXPENSE/a%2Fb`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ code: 'a/b', name: 'Salud', type: 'EXPENSE', color: '#4E8264' });
    expect((await promise).name).toBe('Salud');
  });

  it('delete sin flag no envía deleteTransactions; con flag sí', async () => {
    const first = repository.delete('EXPENSE', 'abc', false);
    const req1 = http.expectOne((r) => r.url === `${BASE}/categories/EXPENSE/abc`);
    expect(req1.request.method).toBe('DELETE');
    expect(req1.request.params.has('deleteTransactions')).toBe(false);
    req1.flush(null, { status: 204, statusText: 'No Content' });
    await first;

    const second = repository.delete('EXPENSE', 'abc', true);
    const req2 = http.expectOne((r) => r.url === `${BASE}/categories/EXPENSE/abc`);
    expect(req2.request.params.get('deleteTransactions')).toBe('true');
    req2.flush(null, { status: 204, statusText: 'No Content' });
    await second;
  });

  it('delete en uso lanza CategoryException in-use', async () => {
    const promise = repository.delete('EXPENSE', 'abc', false).catch((e: unknown) => e);
    http
      .expectOne((r) => r.url === `${BASE}/categories/EXPENSE/abc`)
      .flush({ code: 'CATEGORY_IN_USE' }, { status: 409, statusText: 'Conflict' });
    const error = await promise;
    expect(error).toBeInstanceOf(CategoryException);
    expect((error as CategoryException).error.kind).toBe('in-use');
  });
});
