const formatters = new Map<string, Intl.NumberFormat>();

/** Formatea un importe con el formato español (1.240,50 €). Moneda ISO 4217, EUR por defecto. */
export function formatCurrency(amount: number, currency = 'EUR'): string {
  let formatter = formatters.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat('es-ES', { style: 'currency', currency });
    formatters.set(currency, formatter);
  }
  return formatter.format(amount);
}
