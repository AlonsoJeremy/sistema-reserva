import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { HeaderComponent } from '../shared/header/header.component';

interface DiaSemana {
  fecha: Date;
  fechaStr: string;
  nombre: string;
}

interface HorarioSlot {
  label: string;
  inicio: string;
  fin: string;
}

@Component({
  selector: 'app-nueva-reserva',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    RouterModule, 
    HttpClientModule,
    HeaderComponent
  ],
  templateUrl: './nueva-reserva.html',
  styleUrls: ['./nueva-reserva.css']
})

export class NuevaReservaComponent {

  canchaId!: number;
  cliente: any;

  cancha: any = null;             // info de la cancha (nombre, tipo, precios)
  reservasCancha: any[] = [];     // reservas existentes de esta cancha

  diasSemana: DiaSemana[] = [];
  horarios: HorarioSlot[] = [];
  semanaOffset = 0;               // 0 = semana actual, 1 = siguiente, -1 = anterior

  // selección actual
  diaSeleccionado: string | null = null;      // 'YYYY-MM-DD'
  slotsSeleccionados: HorarioSlot[] = [];

  apiReservas = 'http://localhost:8080/api/reservas';
  apiReservasRegistrar = 'http://localhost:8080/api/reservas/registrar';
  apiCanchas = 'http://localhost:8080/api/canchas';

  mensaje = '';
  tipoMensaje: 'success' | 'error' | '' = '';

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit() {
    this.canchaId = Number(this.route.snapshot.paramMap.get('id'));

    const data = localStorage.getItem('cliente_logueado');
    if (!data) {
      this.router.navigate(['/auth']);
      return;
    }

    this.cliente = JSON.parse(data);

    this.generarHorarios();
    this.generarSemana();
    this.cargarCancha();
    this.cargarReservas();

    // 🔥 AUTO-REFRESH cada 15 segundos
    setInterval(() => {
      this.cargarReservas();
    }, 15000);
  }


  // ==========================
  // CARGA DE DATOS
  // ==========================

  cargarCancha() {
    this.http.get<any[]>(this.apiCanchas).subscribe({
      next: (canchas) => {
        this.cancha = canchas.find(c => c.id === this.canchaId);
      },
      error: err => console.error('Error cargando cancha', err)
    });
  }

  cargarReservas() {
    this.http.get<any[]>(this.apiReservas).subscribe({
      next: (res) => {

        this.reservasCancha = res
          .filter(r => r.canchaId === this.canchaId)
          .filter(r => r.estado === 'PAGADO' || r.estado === 'PENDIENTE_PAGO');

        this.reservasCancha = [...this.reservasCancha];

        this.generarSemana();
      },
      error: err => console.error('Error cargando reservas', err)
    });
  }


  // ==========================
  // SEMANA / HORARIOS
  // ==========================

  generarHorarios() {
    this.horarios = [];

    const start = 6;   // 06:00
    const end = 22;    // último inicio: 23:00 (para 23:00-00:00 / 11pm-12am)

    for (let h = start; h <= end; h++) {
      let hourInicio = h;
      let hourFin = h + 1;

      if (hourInicio >= 24) hourInicio -= 24;
      if (hourFin > 24) hourFin -= 24;

      const ini = `${hourInicio.toString().padStart(2, '0')}:00`;
      const fin = `${hourFin.toString().padStart(2, '0')}:00`;

      this.horarios.push({
        label: `${ini} - ${fin}`,
        inicio: ini,
        fin: fin
      });
    }
  }

  obtenerLunes(fecha: Date): Date {
    const day = fecha.getDay(); // 0 domingo - 6 sábado
    const diff = fecha.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(fecha.getFullYear(), fecha.getMonth(), diff);
  }

  // ✅ MÉTODO ACTUALIZADO: Siempre muestra 7 días de Lunes a Domingo
  generarSemana() {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const base = new Date();
    base.setDate(base.getDate() + this.semanaOffset * 7);

    const lunes = this.obtenerLunes(base);

    this.diasSemana = [];

    const nombres = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

    // ✅ SIEMPRE mostrar los 7 días de la semana (no filtrar días pasados)
    for (let i = 0; i < 7; i++) {
      const d = new Date(lunes);
      d.setDate(lunes.getDate() + i);

      const fechaStr = d.toISOString().split('T')[0];

      this.diasSemana.push({
        fecha: d,
        fechaStr,
        nombre: nombres[i]
      });
    }

    // si cambias de semana y la selección queda fuera, la limpiamos
    if (this.diaSeleccionado &&
        !this.diasSemana.find(d => d.fechaStr === this.diaSeleccionado)) {
      this.diaSeleccionado = null;
      this.slotsSeleccionados = [];
    }
  }

  cambiarSemana(delta: number) {
    // ❌ no permitir semanas en el pasado
    if (this.semanaOffset + delta < 0) return;

    this.semanaOffset += delta;
    this.generarSemana();
  }
  
  obtenerRangoSemana(): string {
    if (!this.diasSemana.length) return '';

    const inicio = this.diasSemana[0].fecha;
    const fin = this.diasSemana[this.diasSemana.length - 1].fecha;

    const f1 = this.formatearFechaCorta(inicio);
    const f2 = this.formatearFechaCorta(fin);
    return `${f1} - ${f2}`;
  }

  formatearFechaCorta(fecha: Date): string {
    const d = fecha.getDate().toString().padStart(2, '0');
    const m = (fecha.getMonth() + 1).toString().padStart(2, '0');
    return `${d}/${m}`;
  }

  // ✅ NUEVO MÉTODO: Obtener mes actual para mostrar
  obtenerMesActual(): string {
    if (!this.diasSemana.length) return '';
    
    const meses = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    
    const fecha = this.diasSemana[0].fecha;
    return meses[fecha.getMonth()];
  }

  // ✅ NUEVO MÉTODO: Formatear hora a formato AM/PM
  formatearHora(hora: string): string {
    // Convierte "06:00" a "6:00am", "13:00" a "1:00pm", etc.
    const [horaNum, minutos] = hora.split(':').map(Number);
    
    if (horaNum === 0) {
      return `12:${minutos.toString().padStart(2, '0')}am`;
    } else if (horaNum < 12) {
      return `${horaNum}:${minutos.toString().padStart(2, '0')}am`;
    } else if (horaNum === 12) {
      return `12:${minutos.toString().padStart(2, '0')}pm`;
    } else {
      return `${horaNum - 12}:${minutos.toString().padStart(2, '0')}pm`;
    }
  }

  // ==========================
  // ESTADO DE CELDAS
  // ==========================

  toMinutes(h: string): number {
    const [HH, mm] = h.split(':').map(Number);
    return HH * 60 + mm;
  }

  estaOcupado(fechaStr: string, horaInicioSlot: string): boolean {
    return this.reservasCancha.some(r => {
      if (r.fecha !== fechaStr) return false;

      const inicio = (r.horaInicio || '').substring(0, 5); // "19:00"
      const fin = (r.horaFin || '').substring(0, 5);       // "22:00"

      if (!inicio || !fin) return false;

      const slot = this.toMinutes(horaInicioSlot);
      const start = this.toMinutes(inicio);
      const end = this.toMinutes(fin);

      // Ocupado si el inicio del slot está dentro del rango [start, end)
      return slot >= start && slot < end;
    });
  }

  // ✅ NUEVO MÉTODO: Detecta si un día es pasado
  esDiaPasado(fechaStr: string): boolean {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    const fecha = new Date(fechaStr);
    fecha.setHours(0, 0, 0, 0);
    
    return fecha < hoy;
  }

  esCeldaSeleccionada(fechaStr: string, slot: HorarioSlot): boolean {
    if (this.diaSeleccionado !== fechaStr) return false;
    return this.slotsSeleccionados.some(s => s.inicio === slot.inicio && s.fin === slot.fin);
  }

  // ✅ MÉTODO ACTUALIZADO: Bloquea días pasados
  onCeldaClick(fechaStr: string, slot: HorarioSlot): void {
    // ✅ Bloquear días pasados
    if (this.esDiaPasado(fechaStr)) {
      this.mostrarMensaje('No puedes reservar en fechas pasadas', 'error');
      return;
    }

    // si está ocupado, no dejamos seleccionar
    if (this.estaOcupado(fechaStr, slot.inicio)) {
      this.mostrarMensaje('Este horario ya está ocupado', 'error');
      return;
    }

    // si es otro día, reiniciamos selección al nuevo día
    if (this.diaSeleccionado && this.diaSeleccionado !== fechaStr) {
      this.diaSeleccionado = fechaStr;
      this.slotsSeleccionados = [slot];
      this.mostrarMensaje(`Horario seleccionado: ${fechaStr} ${slot.label}`, 'success');
      return;
    }

    // mismo día o primera vez
    if (!this.diaSeleccionado) {
      this.diaSeleccionado = fechaStr;
      this.slotsSeleccionados = [slot];
      this.mostrarMensaje(`Horario seleccionado: ${fechaStr} ${slot.label}`, 'success');
      return;
    }

    // ya hay selección en el mismo día: toggle del slot
    const existe = this.slotsSeleccionados.find(s => s.inicio === slot.inicio && s.fin === slot.fin);
    if (existe) {
      this.slotsSeleccionados = this.slotsSeleccionados.filter(s => s.inicio !== slot.inicio || s.fin !== slot.fin);
    } else {
      this.slotsSeleccionados.push(slot);
    }

    // ordenar por hora para mantener bloque
    this.slotsSeleccionados.sort((a, b) => this.toMinutes(a.inicio) - this.toMinutes(b.inicio));
  }

  // ==========================
  // REGISTRAR RESERVA + IR A PAGO (Culqi flow)
  // ==========================

  registrarReserva() {
    if (!this.diaSeleccionado || this.slotsSeleccionados.length === 0) {
      this.mostrarMensaje('Selecciona al menos un horario en el calendario', 'error');
      return;
    }

    // tomamos el primer inicio y último fin de la lista ordenada
    const inicio = this.slotsSeleccionados[0].inicio;
    const fin = this.slotsSeleccionados[this.slotsSeleccionados.length - 1].fin;

    const body = {
      canchaId: this.canchaId,
      clienteId: this.cliente.id,
      fecha: this.diaSeleccionado,
      horaInicio: inicio,
      horaFin: fin
    };

    this.http.post(this.apiReservasRegistrar, body).subscribe({
      next: (reservaCreada: any) => {
        this.mostrarMensaje('Reserva creada correctamente. Redirigiendo a pago...', 'success');

        // calculamos antes de navegar
        const totalHoras = this.totalHoras;
        const totalPagar = this.totalPagar;

        let tarifa = 0;
        if (totalHoras > 0) {
          tarifa = totalPagar / totalHoras;
        }

        setTimeout(() => {
          this.router.navigate(['/pago'], {
            state: {
              reservas: [reservaCreada],
              canchaId: this.canchaId,
              canchaNombre: this.cancha && this.cancha.nombre ? this.cancha.nombre : 'Cancha',
              precioHora: tarifa,
              totalHoras: totalHoras,
              totalPagar: totalPagar,
              clienteId: this.cliente.id
            }
          });
        }, 800);
      },
      error: (err) => {
        console.error(err);
        this.mostrarMensaje(err.error || 'Error al registrar la reserva', 'error');
      }
    });
  }

  volverMenu() {
    this.router.navigate(['/dashboard']);
  }

  // ==========================
  // MENSAJES
  // ==========================

  mostrarMensaje(msg: string, tipo: 'success' | 'error') {
    this.mensaje = msg;
    this.tipoMensaje = tipo;
    setTimeout(() => {
      this.mensaje = '';
      this.tipoMensaje = '';
    }, 3000);
  }

  // helpers para el HTML
  get totalHoras(): number {
    return this.slotsSeleccionados.length;
  }

  get totalPagar(): number {
    if (!this.cancha || this.slotsSeleccionados.length === 0) return 0;

    const primerInicio = this.slotsSeleccionados[0].inicio;
    const hInicio = parseInt(primerInicio.substring(0, 2), 10);
    const limiteDia = 18;
    const esNoche = hInicio >= limiteDia;

    let tarifa = 0;
    if (esNoche && this.cancha.precioNoche) tarifa = this.cancha.precioNoche;
    else if (!esNoche && this.cancha.precioDia) tarifa = this.cancha.precioDia;
    else if (this.cancha.precioHora) tarifa = this.cancha.precioHora;

    return tarifa * this.totalHoras;
  }

}