import { TRANSACTION_DELETED_NOTICE } from './navigation-notice';

describe('navigation-notice', () => {
  it('el aviso de borrado es un código estable y serializable, no un texto a mostrar', () => {
    expect(TRANSACTION_DELETED_NOTICE).toBe('transaction-deleted');
  });
});
