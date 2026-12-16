import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CreateTransactionException } from '../../domain/models/create-transaction-error.model';
import { Money } from '../../domain/models/money';
import { NewTransaction } from '../../domain/models/new-transaction.model';
import { HttpTransactionsRepository } from './http-transactions.repository';

const BASE = 'http://localhost:8080/api/v1';

const input: NewTransaction = {
  type: 'EXPENSE',
  amount: Money.fromAmount(142.3, 'EUR'),
  categoryCode: 'GROCERIES',
  description: 'Compra',
  date: '2026-12-11',
};

const createdDto = {
  id: 'abc',
  type: 'EXPENSE',
  amount: 142.3,
  signedAmount: -142.3,
  currency: 'EUR',
  description: 'Compra',
  date: '2026-12-11',
  category: { code: 'GROCERIES', name: 'Alimentación', color: '#E07A5F' },
  createdAt: '2026-12-11T10:15:00Z',
};

describe('HttpTransactionsRepository.createTransaction', () => {
  let repository: HttpTransactionsRepository;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HttpTransactionsRepository, provideHttpClient(), provideHttpClientTesting()],
    });
    repository = TestBed.inject(HttpTransactionsRepository);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function failWith(respond: (req: ReturnType<HttpTestingController['expectOne']>) => void) {
    const promise = repository.createTransaction(input).catch((e: unknown) => e);
    respond(http.expectOne(`${BASE}/transactions`));
    return promise;
  }

  it('hace POST con el importe decimal (142.30) y devuelve la transacción de dominio', async () => {
    const promise = repository.createTransaction(input);
    const req = http.expectOne(`${BASE}/transactions`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      type: 'EXPENSE',
      amount: 142.3,
      categoryCode: 'GROCERIES',
      description: 'Compra',
      date: '2026-12-11',
    });
    req.flush(createdDto, { status: 201, statusText: 'Created' });

    const created = await promise;
    expect(created.id).toBe('abc');
    expect(created.amount.cents).toBe(14230);
  });

  it('no envía date si no hay fecha', async () => {
    const promise = repository.createTransaction({ ...input, date: undefined });
    const req = http.expectOne(`${BASE}/transactions`);
    expect('date' in req.request.body).toBe(false);
    req.flush(createdDto, { status: 201, statusText: 'Created' });
    await promise;
  });

  it('400 con errors[].field se traduce a validation con los campos', async () => {
    const error = await failWith((req) =>
      req.flush(
        { status: 400, code: 'VALIDATION_ERROR', errors: [{ field: 'amount', message: 'x' }] },
        { status: 400, statusText: 'Bad Request' },
      ),
    );

    expect(error).toBeInstanceOf(CreateTransactionException);
    const failure = (error as CreateTransactionException).error;
    expect(failure.kind).toBe('validation');
    expect(failure.kind === 'validation' && Object.keys(failure.fieldErrors)).toEqual(['amount']);
  });

  it('422 CATEGORY_NOT_FOUND se traduce a category-not-found', async () => {
    const error = await failWith((req) =>
      req.flush(
        { status: 422, code: 'CATEGORY_NOT_FOUND' },
        { status: 422, statusText: 'Unprocessable Entity' },
      ),
    );
    expect((error as CreateTransactionException).error).toEqual({ kind: 'category-not-found' });
  });

  it('500 con cuerpo HTML se traduce a unknown', async () => {
    const error = await failWith((req) =>
      req.flush('<html>boom</html>', { status: 500, statusText: 'Server Error' }),
    );
    expect(error).toBeInstanceOf(CreateTransactionException);
    expect((error as CreateTransactionException).error).toEqual({ kind: 'unknown' });
  });

  it('error de red se traduce a unknown', async () => {
    const error = await failWith((req) => req.error(new ProgressEvent('error')));
    expect(error).toBeInstanceOf(CreateTransactionException);
    expect((error as CreateTransactionException).error).toEqual({ kind: 'unknown' });
    expect(error).not.toBeInstanceOf(HttpErrorResponse);
  });
});
