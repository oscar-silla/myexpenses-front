import { Movement } from '../models/movement.model';

/**
 * Puerto de salida del dominio. La clase abstracta actúa también como
 * token de inyección de Angular, así el dominio no importa @angular/*.
 * La implementación vive en infrastructure/.
 */
export abstract class MovementsRepository {
  abstract getMovements(): Promise<Movement[]>;
}
