import { Component, signal } from '@angular/core';
import { LoginComponent } from './login/login';
import { GameComponent } from './game/game';

@Component({
  selector: 'app-root',
  imports: [LoginComponent, GameComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly sesionIniciada = signal(false);
  protected readonly recordSesion = signal(0);

  iniciarSesion() {
    this.sesionIniciada.set(true);
  }

  cerrarSesion() {
    this.sesionIniciada.set(false);
  }

  actualizarRecord(nuevoRecord: number) {
    this.recordSesion.set(nuevoRecord);
  }
}
