import { InjectionToken } from '@angular/core';

/**
 * URL base de la API versionada del back (CORS habilitado para
 * http://localhost:4200). Se puede sobrescribir en app.config.ts por entorno.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => 'http://localhost:8080/api/v1',
});
