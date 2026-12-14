/** Forma en la que la API devuelve un movimiento. No sale de infrastructure/. */
export interface MovementDto {
  id: string;
  type: 'income' | 'expense';
  amountEuros: number;
  category: string;
  description: string;
  date: string;
}
