/**
 * Value object monetario. Guarda el importe en céntimos enteros para
 * evitar errores de coma flotante. TypeScript puro, sin Angular.
 */
export class Money {
  private constructor(readonly cents: number) {}

  static fromCents(cents: number): Money {
    return new Money(Math.round(cents));
  }

  static fromEuros(euros: number): Money {
    return new Money(Math.round(euros * 100));
  }

  static zero(): Money {
    return new Money(0);
  }

  get euros(): number {
    return this.cents / 100;
  }

  add(other: Money): Money {
    return new Money(this.cents + other.cents);
  }

  subtract(other: Money): Money {
    return new Money(this.cents - other.cents);
  }
}
