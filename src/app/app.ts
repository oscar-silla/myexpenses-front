import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppShell } from './core/layout/app-shell';

@Component({
  imports: [AppShell, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
