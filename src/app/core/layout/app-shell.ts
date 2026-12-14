import { Component } from '@angular/core';

/** Contenedor visual común de la aplicación (cabecera + contenido). */
@Component({
  selector: 'app-shell',
  template: `
    <header class="shell-header">
      <span class="shell-title">Finanzas Personales</span>
    </header>
    <main class="shell-content">
      <ng-content />
    </main>
  `,
  styles: `
    .shell-header { padding: 1rem; border-bottom: 1px solid #d8d0c3; }
    .shell-title { font-weight: 600; }
    .shell-content { padding: 1rem; }
  `,
})
export class AppShell {}
