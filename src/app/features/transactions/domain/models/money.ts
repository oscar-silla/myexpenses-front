/**
 * Value object monetario. El back es quien guarda el dominio real: envía
 * importes decimales con 2 decimales y una moneda (EUR). Aquí se guardan
 * en céntimos enteros para evitar errores de coma flotante.
 * TypeScript puro, sin Angular.
 */
export class Money {
  private constructor(
    readonly cents: number,
    readonly currency: string,
  ) {}

  static fromAmount(amount: number, currency: string): Money {
    return new Money(Math.round(amount * 100), currency);
  }

  static fromCents(cents: number, currency: string): Money {
    return new Money(Math.round(cents), currency);
  }

  /** Importe decimal (con signo si el Money lo tiene). */
  get amount(): number {
    return this.cents / 100;
  }
}
