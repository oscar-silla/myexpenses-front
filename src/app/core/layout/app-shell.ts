import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/**
 * Shell editorial: barra lateral en escritorio y barra inferior en móvil.
 * Solo Movimientos tiene ruta real de momento; el resto de destinos se
 * muestran inactivos hasta que existan sus pantallas.
 */
@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css',
})
export class AppShell {}
