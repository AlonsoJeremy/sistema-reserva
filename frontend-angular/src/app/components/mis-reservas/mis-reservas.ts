import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ReservaService } from '../../services/reserva.service';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-mis-reservas',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './mis-reservas.html',
  styleUrls: ['./mis-reservas.css']
})
export class MisReservasComponent implements OnInit {

  reservas: any[] = [];
  cliente: any;
  cargando = true;
  mostrarModal = false;
  
  apiCanchas = 'http://localhost:8080/api/canchas'; // ✅ API de canchas

  constructor(
    private reservaService: ReservaService,
    private http: HttpClient, // ✅ Para cargar canchas
    private router: Router
  ) {}

  ngOnInit() {
    const data = localStorage.getItem('cliente_logueado');
    if (!data) return;

    this.cliente = JSON.parse(data);

    // ✅ Cargar reservas Y canchas en paralelo
    forkJoin({
      reservas: this.reservaService.getReservasPorCliente(this.cliente.id),
      canchas: this.http.get<any[]>(this.apiCanchas)
    }).subscribe({
      next: ({ reservas, canchas }) => {
        console.log('✅ CANCHAS:', canchas); // Para verificar
        
        // ✅ Mapear cada reserva con el nombre de su cancha
        this.reservas = reservas.map(r => {
          const cancha = canchas.find(c => c.id === r.canchaId);
          
          if (r.estado === 'PENDIENTE_PAGO' && r.fechaCreacion) {
            const creacion = new Date(r.fechaCreacion).getTime();
            const ahora = new Date().getTime();
            let diff = Math.floor((ahora - creacion) / 1000);
            let restante = 300 - diff;
            if (restante < 0) restante = 0;
            
            return { 
              ...r, 
              canchaNombre: cancha ? cancha.nombre : 'Cancha sin nombre',
              segundosRestantes: restante 
            };
          }
          
          return { 
            ...r, 
            canchaNombre: cancha ? cancha.nombre : 'Cancha sin nombre'
          };
        });

        console.log('✅ RESERVAS CON NOMBRES:', this.reservas); // Para verificar
        
        this.cargando = false;
        this.iniciarTemporizadores();
      },
      error: (err) => {
        console.error('❌ Error:', err);
        this.cargando = false;
      }
    });
  }

  iniciarTemporizadores() {
    setInterval(() => {
      this.reservas.forEach(r => {
        if (r.estado === 'PENDIENTE_PAGO' && r.segundosRestantes > 0) {
          r.segundosRestantes--;
        }
      });
    }, 1000);
  }

  formatearTiempo(segundos: number) {
    const m = Math.floor(segundos / 60);
    const s = segundos % 60;
    return `${m}:${s < 10 ? '0'+s : s}`;
  }

  abrirModal(): void {
    this.mostrarModal = true;
    document.body.style.overflow = 'hidden';
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    document.body.style.overflow = 'auto';
  }

  continuarPago(reserva: any) {
    const totalHoras =
      parseInt(reserva.horaFin.substring(0, 2)) -
      parseInt(reserva.horaInicio.substring(0, 2));

    const precioTotal = reserva.precio;

    this.router.navigate(['/pago'], {
      state: {
        reservas: [reserva],
        canchaId: reserva.canchaId,
        canchaNombre: reserva.canchaNombre,
        precioHora: precioTotal / totalHoras,
        totalHoras: totalHoras,
        totalPagar: precioTotal,
        clienteId: reserva.clienteId
      }
    });
  }
}