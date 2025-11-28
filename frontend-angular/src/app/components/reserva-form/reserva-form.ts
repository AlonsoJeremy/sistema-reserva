import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { HeaderComponent } from '../shared/header/header.component';

interface Cancha {
  id: number;
  nombre: string;
  tipo: string;
  precioHora: number;
  estado: string;
}

interface Reserva {
  id?: number;
  codigo?: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  precio: number;
  estado: string;
  cliente?: any;
  cancha?: any;
}

@Component({
  selector: 'app-reserva-form',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent],
  templateUrl: './reserva-form.html',
  styleUrls: ['./reserva-form.css']
})
export class ReservaFormComponent implements OnInit {

  canchaId!: number;
  cancha: Cancha | null = null;

  canchasInfo: any = {
    1: { nombre: 'CANCHA #1', tipo: 'FUT 6', precio: 100 },
    2: { nombre: 'CANCHA #2', tipo: 'FUT 7', precio: 120 },
    3: { nombre: 'CANCHA #3', tipo: 'FUT 9', precio: 150 }
  };

  diasSemana: { nombre: string; fecha: Date; fechaStr: string }[] = [];
  fechaSeleccionada: string = '';
  semanaOffset: number = 0;

  horarios: string[] = [];
  reservasExistentes: Reserva[] = [];
  horarioSeleccionado: string = '';
  mensaje: string = '';
  cargando: boolean = false;
  mapaAbierto: boolean = false;
  
  // Nuevas propiedades para el modal de confirmación
  mostrarModalCarga: boolean = false;
  mostrarModalExito: boolean = false;
  mostrarModalError: boolean = false;
  mensajeModal: string = '';

  private apiUrl = 'http://localhost:8080/api';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.canchaId = +this.route.snapshot.paramMap.get('id')!;
    this.generarHorarios();
    this.generarDiasSemana();
    this.fechaSeleccionada = this.diasSemana[0].fechaStr;
    this.cargarCancha();
    this.cargarReservas();
  }

  generarHorarios(): void {
    for (let i = 6; i < 23; i++) {
      const inicio = this.formatoAmPm(i);
      const fin = this.formatoAmPm(i + 1);
      this.horarios.push(`${inicio} - ${fin}`);
    }
  }

  formatoAmPm(hora: number): string {
    const ampm = hora >= 12 ? 'pm' : 'am';
    const h12 = hora % 12 === 0 ? 12 : hora % 12;
    return `${h12}:00${ampm}`;
  }

  generarDiasSemana(): void {
    this.diasSemana = [];
    const hoy = new Date();
    const diaSemana = hoy.getDay();
    const lunes = new Date(hoy);
    const diff = diaSemana === 0 ? -6 : 1 - diaSemana;
    lunes.setDate(hoy.getDate() + diff + this.semanaOffset * 7);

    const nombres = ['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO', 'DOMINGO'];

    for (let i = 0; i < 7; i++) {
      const fecha = new Date(lunes);
      fecha.setDate(lunes.getDate() + i);
      this.diasSemana.push({
        nombre: nombres[i],
        fecha: fecha,
        fechaStr: this.formatearFecha(fecha)
      });
    }
  }

  cambiarSemana(direccion: number): void {
    this.semanaOffset += direccion;
    this.generarDiasSemana();
    this.fechaSeleccionada = this.diasSemana[0].fechaStr;
  }

  formatearFecha(fecha: Date): string {
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  formatearFechaCorta(fecha: Date): string {
    const day = String(fecha.getDate()).padStart(2, '0');
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}`;
  }

  formatearFechaLegible(fechaStr: string): string {
    const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
                   'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const [año, mes, dia] = fechaStr.split('-');
    return `${parseInt(dia)} de ${meses[parseInt(mes) - 1]} de ${año}`;
  }

  obtenerNombreMes(): string {
    if (this.diasSemana.length === 0) return '';
    const meses = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return meses[this.diasSemana[0].fecha.getMonth()];
  }

  cargarCancha(): void {
    this.http.get<Cancha>(`${this.apiUrl}/canchas/${this.canchaId}`)
      .subscribe({
        next: (data) => (this.cancha = data),
        error: () => {
          const info = this.canchasInfo[this.canchaId];
          this.cancha = {
            id: this.canchaId,
            nombre: info.nombre,
            tipo: info.tipo,
            precioHora: info.precio,
            estado: 'ACTIVO'
          };
        }
      });
  }

  cargarReservas(): void {
    this.http.get<Reserva[]>(`${this.apiUrl}/reservas/cancha/${this.canchaId}`)
      .subscribe({
        next: (data) => (this.reservasExistentes = data),
        error: () => (this.reservasExistentes = [])
      });
  }

  estaOcupado(fecha: string, horario: string): boolean {
    const [horaInicio] = horario.split(' - ');
    return this.reservasExistentes.some(r =>
      r.fecha === fecha &&
      r.horaInicio === horaInicio &&
      r.estado !== 'CANCELADA'
    );
  }

  onCeldaClick(fecha: string, horario: string): void {
    if (this.estaOcupado(fecha, horario)) {
      this.mensaje = '⚠️ Este horario ya está ocupado';
      setTimeout(() => this.mensaje = '', 3000);
      return;
    }
    this.fechaSeleccionada = fecha;
    this.seleccionarHorario(horario);
  }

  seleccionarHorario(horario: string): void {
    this.horarioSeleccionado = horario;
    this.mensaje = '';
  }

  abrirMapa(): void {
    this.mapaAbierto = true;
  }

  cerrarMapa(): void {
    this.mapaAbierto = false;
  }

  confirmarReserva(): void {
    // Validación 1: Verificar que se haya seleccionado un horario
    if (!this.horarioSeleccionado) {
      this.mensaje = '⚠️ Por favor selecciona un horario';
      setTimeout(() => this.mensaje = '', 3000);
      return;
    }

    // Validación 2: Verificar información de la cancha
    if (!this.cancha) {
      this.mensaje = '❌ Error: No se cargó la información de la cancha';
      setTimeout(() => this.mensaje = '', 3000);
      return;
    }

    // Validación 3: Verificar autenticación
    let clienteId: number | null = null;
    
    // Intentar obtener el cliente del localStorage
    const clienteLogueadoStr = localStorage.getItem('cliente_logueado');
    
    if (clienteLogueadoStr) {
      try {
        const clienteLogueado = JSON.parse(clienteLogueadoStr);
        clienteId = clienteLogueado.id;
        console.log('Cliente logueado:', clienteLogueado);
        console.log('ID del cliente:', clienteId);
      } catch (error) {
        console.error('Error al parsear cliente_logueado:', error);
      }
    }
    
    if (!clienteId) {
      this.mostrarModalError = true;
      this.mensajeModal = 'Debes iniciar sesión para realizar una reserva';
      setTimeout(() => {
        this.mostrarModalError = false;
        this.router.navigate(['/auth']);
      }, 2000);
      return;
    }

    // Validación 4: Verificar que el horario no esté ocupado (doble verificación)
    const [horaInicio, horaFin] = this.horarioSeleccionado.split(' - ');
    if (this.estaOcupado(this.fechaSeleccionada, this.horarioSeleccionado)) {
      this.mensaje = '⚠️ Este horario ya fue reservado por otro usuario';
      setTimeout(() => this.mensaje = '', 3000);
      return;
    }

    // Mostrar modal de carga
    this.mostrarModalCarga = true;
    this.cargando = true;

    const nuevaReserva = {
      fecha: this.fechaSeleccionada,
      horaInicio,
      horaFin,
      precio: this.cancha.precioHora,
      estado: 'PENDIENTE',
      cliente: { id: clienteId },
      cancha: { id: this.canchaId }
    };

    // Realizar petición HTTP
    this.http.post<Reserva>(`${this.apiUrl}/reservas`, nuevaReserva)
      .subscribe({
        next: (reservaCreada) => {
          // Ocultar modal de carga
          this.mostrarModalCarga = false;
          
          // Mostrar modal de éxito
          this.mostrarModalExito = true;
          this.mensajeModal = `Reserva confirmada para el ${this.formatearFechaLegible(this.fechaSeleccionada)} de ${horaInicio} a ${horaFin}`;
          
          // Limpiar selección
          this.horarioSeleccionado = '';
          
          // Recargar reservas para actualizar la vista
          this.cargarReservas();
          
          this.cargando = false;

          // Redirigir al dashboard después de 3 segundos
          setTimeout(() => {
            this.mostrarModalExito = false;
            this.router.navigate(['/dashboard']);
          }, 3000);
        },
        error: (error) => {
          // Ocultar modal de carga
          this.mostrarModalCarga = false;
          
          // Mostrar modal de error
          this.mostrarModalError = true;
          
          // Mensaje de error específico
          if (error.status === 409) {
            this.mensajeModal = 'Este horario ya fue reservado. Por favor selecciona otro.';
          } else if (error.status === 400) {
            this.mensajeModal = 'Datos de reserva inválidos. Verifica la información.';
          } else {
            this.mensajeModal = 'Error al procesar la reserva. Intenta nuevamente.';
          }
          
          this.cargando = false;

          // Ocultar modal de error después de 3 segundos
          setTimeout(() => {
            this.mostrarModalError = false;
            // Recargar reservas por si hubo cambios
            this.cargarReservas();
          }, 3000);
        }
      });
  }

  cerrarModalCarga(): void {
    this.mostrarModalCarga = false;
  }

  cerrarModalExito(): void {
    this.mostrarModalExito = false;
  }

  cerrarModalError(): void {
    this.mostrarModalError = false;
  }
}