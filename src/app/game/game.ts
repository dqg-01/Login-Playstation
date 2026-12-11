import { Component, computed, signal, output, OnDestroy, ElementRef, viewChild, input, effect } from '@angular/core';

@Component({
  selector: 'app-game',
  imports: [],
  templateUrl: './game.html',
  styleUrl: './game.css',
})
export class GameComponent implements OnDestroy {
  readonly cerrarSesion = output<void>();
  readonly recordActualizado = output<number>();

  // Record que viene del componente principal (se conserva en la sesion)
  readonly recordInicial = input(0);

  // Referencia al area de juego para calcular posiciones seguras
  protected readonly areaJuego = viewChild<ElementRef<HTMLDivElement>>('areaJuego');

  // Estado del juego con signals
  protected readonly puntaje = signal(0);
  protected readonly tiempoRestante = signal(30);
  protected readonly record = signal(0);
  protected readonly juegoActivo = signal(false);
  protected readonly juegoTerminado = signal(false);

  // Posicion del objetivo (en pixeles dentro del area)
  protected readonly posicionX = signal(100);
  protected readonly posicionY = signal(100);

  // Simbolo actual del objetivo
  protected readonly simboloActual = signal('○');
  protected readonly simbolos = ['△', '○', '✕', '□'];

  // Duracion total de la partida
  private readonly duracionTotal = 30;
  private readonly tamanoObjetivo = 76;
  private intervaloId: number | null = null;

  // Valor derivado: porcentaje de tiempo restante para la barra
  protected readonly porcentajeTiempo = computed(() => {
    return (this.tiempoRestante() / this.duracionTotal) * 100;
  });

  constructor() {
    // Sincroniza el record recibido desde el componente principal
    effect(() => {
      this.record.set(this.recordInicial());
    });
  }

  iniciarPartida() {
    this.detenerTemporizador();
    this.puntaje.set(0);
    this.tiempoRestante.set(this.duracionTotal);
    this.juegoActivo.set(true);
    this.juegoTerminado.set(false);
    this.moverObjetivo();

    // Temporizador de 1 segundo
    this.intervaloId = window.setInterval(() => {
      const nuevoTiempo = this.tiempoRestante() - 1;
      this.tiempoRestante.set(nuevoTiempo);

      if (nuevoTiempo <= 0) {
        this.finalizarPartida();
      }
    }, 1000);
  }

  golpearObjetivo() {
    if (!this.juegoActivo()) {
      return;
    }

    this.puntaje.set(this.puntaje() + 1);
    this.moverObjetivo();
  }

  // Calcula una posicion aleatoria dentro del area de juego
  private moverObjetivo() {
    const contenedor = this.areaJuego()?.nativeElement;
    let anchoMax = 300;
    let altoMax = 200;
    let tamano = this.tamanoObjetivo;

    if (contenedor) {
      // Si el objetivo ya existe, usa su tamano real
      const objetivo = contenedor.querySelector('.objetivo') as HTMLElement | null;
      if (objetivo) {
        tamano = objetivo.offsetWidth;
      }
      anchoMax = contenedor.clientWidth - tamano;
      altoMax = contenedor.clientHeight - tamano;
    }

    // Asegura que los valores no sean negativos
    anchoMax = Math.max(0, anchoMax);
    altoMax = Math.max(0, altoMax);

    const nuevaX = Math.floor(Math.random() * (anchoMax + 1));
    const nuevaY = Math.floor(Math.random() * (altoMax + 1));

    this.posicionX.set(nuevaX);
    this.posicionY.set(nuevaY);

    // Cambia el simbolo para dar variedad visual
    const indice = Math.floor(Math.random() * this.simbolos.length);
    this.simboloActual.set(this.simbolos[indice]);
  }

  private finalizarPartida() {
    this.detenerTemporizador();
    this.juegoActivo.set(false);
    this.juegoTerminado.set(true);
    this.tiempoRestante.set(0);

    // Actualiza el record si el puntaje actual es mayor
    if (this.puntaje() > this.record()) {
      this.record.set(this.puntaje());
      this.recordActualizado.emit(this.puntaje());
    }
  }

  private detenerTemporizador() {
    if (this.intervaloId !== null) {
      window.clearInterval(this.intervaloId);
      this.intervaloId = null;
    }
  }

  salir() {
    this.detenerTemporizador();
    this.cerrarSesion.emit();
  }

  ngOnDestroy() {
    // Limpieza del temporizador al destruir el componente
    this.detenerTemporizador();
  }
}
