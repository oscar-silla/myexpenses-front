const euroFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
});

/** Formatea un importe en euros con el formato español (1.240,50 €). */
export function formatEuro(amountEuros: number): string {
  return euroFormatter.format(amountEuros);
}
