import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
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
