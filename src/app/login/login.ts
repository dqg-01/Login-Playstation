import { Component, output, signal } from '@angular/core';

@Component({
  selector: 'app-login',
  imports: [],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  // Credenciales predefinidas para fines academicos
  private readonly usuarioCorrecto = 'Youtubeman';
  private readonly contrasenaCorrecta = 'playing1234';

  protected readonly usuario = signal('');
  protected readonly contrasena = signal('');
  protected readonly mostrarContrasena = signal(false);
  protected readonly mensajeError = signal('');

  readonly loginCorrecto = output<void>();

  actualizarUsuario(valor: string) {
    this.usuario.set(valor);
  }

  actualizarContrasena(valor: string) {
    this.contrasena.set(valor);
  }

  alternarContrasena() {
    this.mostrarContrasena.set(!this.mostrarContrasena());
  }

  iniciarSesion() {
    const usuarioIngresado = this.usuario().trim();
    const contrasenaIngresada = this.contrasena();

    // Validacion de campos vacios
    if (usuarioIngresado === '' || contrasenaIngresada === '') {
      this.mensajeError.set('Por favor completa todos los campos.');
      return;
    }

    // Validacion de credenciales
    if (usuarioIngresado === this.usuarioCorrecto && contrasenaIngresada === this.contrasenaCorrecta) {
      this.mensajeError.set('');
      this.loginCorrecto.emit();
    } else {
      this.mensajeError.set('Usuario o contraseña incorrectos');
    }
  }
}
