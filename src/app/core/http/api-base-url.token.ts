import { InjectionToken } from '@angular/core';

/** URL base de la API. Se puede sobrescribir en app.config.ts por entorno. */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => '/api',
});
