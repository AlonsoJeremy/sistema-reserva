declare var Culqi: any;

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ReservaService } from '../../services/reserva.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-pago',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pago.html',
  styleUrls: ['./pago.css']
})
export class PagoComponent {

  reservas: any[] = [];
  canchaId: number = 0;
  canchaNombre: string = '';

  precioHora: number = 0;
  totalHoras: number = 0;
  totalPagar: number = 0;

  mensaje: string = '';
  procesando: boolean = false;

  tiempoRestante: number = 0;
  temporizador: any;

  constructor(
    private router: Router,
    private reservaService: ReservaService,
    private http: HttpClient
  ) {

    // 🔥 Recibimos los datos del registro de reserva
    const data = history.state || {};

    this.reservas = data.reservas || [];
    if (!this.reservas.length && data.reserva) {
      this.reservas = [data.reserva];
    }

    this.canchaId = data.canchaId || 0;
    this.canchaNombre = data.canchaNombre || '';
    this.precioHora = data.precioHora || 0;
    this.totalHoras = data.totalHoras || 0;
    this.totalPagar = data.totalPagar || 0;

    console.log("STATE PAGO:", data);

    // temporizador desde backend
    if (this.reservas.length && this.reservas[0].segundosRestantes >= 0) {
      this.tiempoRestante = this.reservas[0].segundosRestantes;
    } else {
      this.tiempoRestante = 300;
    }

    if (!this.reservas.length || !this.totalPagar) {
      this.mensaje = '⚠ No hay datos de reserva.';
      setTimeout(() => this.router.navigate(['/dashboard']), 2000);
      return;
    }

    this.iniciarTemporizador();

    // CALLBACK CULQI
    (window as any).culqi = () => {
      console.log("CALLBACK CULQI EJECUTADO");
      if (Culqi.token) {
        this.procesarPagoCulqi(Culqi.token.id);
      } else {
        console.error("ERROR CULQI:", Culqi.error);
        this.mensaje = "❌ Error procesando pago Culqi.";
        this.procesando = false;
      }
    };
  }

  // --------------------------------------------------
  // TEMPORIZADOR
  // --------------------------------------------------
  iniciarTemporizador() {
    this.temporizador = setInterval(() => {
      this.tiempoRestante--;

      if (this.tiempoRestante <= 0) {
        clearInterval(this.temporizador);
        this.mensaje = "⏳ Tu reserva expiró automáticamente.";

        this.reservaService.verificarReservasEstado(this.reservas)
          .subscribe(() => {
            setTimeout(() => this.router.navigate(['/nueva-reserva', this.canchaId]), 2000);
          });
      }

    }, 1000);
  }

  get minutosRestantes() {
    return Math.floor(this.tiempoRestante / 60);
  }

  get segundosRestantes() {
    return this.tiempoRestante % 60;
  }

  // --------------------------------------------------
  // CULQI CHECKOUT
  // --------------------------------------------------

  pagarConCulqi() {

    if (!this.totalPagar || this.totalPagar <= 0) {
      this.mensaje = '⚠ Error: no se cargó el monto.';
      this.procesando = false;
      return;
    }

    this.procesando = true;
    this.mensaje = '';

    console.log("ABRIENDO CULQI CON MONTO:", this.totalPagar);

    try {

      Culqi.publicKey = 'pk_test_t0jn4CVAQZE3noG8';

      Culqi.settings({
        title: 'SoccerPlex',
        currency: 'PEN',
        amount: Math.round(this.totalPagar * 100),  // Monto en céntimos
        description: `Reserva ${this.canchaNombre} - ${this.totalHoras}h`
      });

      Culqi.options({
        paymentMethods: {
          tarjeta: true,
          yape: true,
          bancaMovil: false,
          agente: false,
        }
      });

      Culqi.open();

    } catch (e) {
      console.error("ERROR AL CARGAR CULQI:", e);
      this.mensaje = "❌ No se pudo iniciar Culqi.";
      this.procesando = false;
    }
  }

  // --------------------------------------------------
  // PROCESAR TOKEN DE CULQI
  // --------------------------------------------------

      procesarPagoCulqi(token: string) {
      this.procesando = true;
      this.mensaje = "Procesando pago...";

      const payload = {
        token: token,
        monto: this.totalPagar,
        reservaId: this.reservas[0].id
      };

      console.log("ENVIANDO A BACKEND:", payload);

      this.reservaService.pagarConTarjeta(payload).subscribe({
        next: (resp: any) => {

          console.log("RESPUESTA BACKEND:", resp);

          if (!resp || !resp.chargeId) {
            this.mensaje = "❌ Error: no se recibió confirmación de pago.";
            this.procesando = false;
            return;
          }

          this.mensaje = "✔ Pago completado con éxito.";
          clearInterval(this.temporizador);
          this.procesando = false;

          // YA NO LLAMAMOS registrarPagoMultiple
          // EL BACKEND YA MARCÓ LA RESERVA COMO PAGADA

          setTimeout(() => this.router.navigate(['/dashboard']), 1500);
        },

        error: (err) => {
          console.error("ERROR BACKEND:", err);
          this.mensaje = "❌ Error en el pago.";
          this.procesando = false;
        }
      });
    }


  volverCalendario() {
    this.router.navigate(['/nueva-reserva', this.canchaId]);
  }
}
