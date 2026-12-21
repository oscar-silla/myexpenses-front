import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/**
 * Shell editorial: barra lateral en escritorio y barra inferior en móvil.
 * Movimientos, Registrar y Categorías tienen ruta real; Resumen se
 * muestra inactivo hasta que exista su pantalla.
 */
@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css',
})
export class AppShell {}
