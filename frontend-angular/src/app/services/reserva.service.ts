import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reserva } from '../model/reserva';

@Injectable({
  providedIn: 'root'
})
export class ReservaService {

  private apiReservas = 'http://localhost:8080/api/reservas';
  private apiPagos = 'http://localhost:8080/api/pagos';

  constructor(private http: HttpClient) {}

  // =============================
  // 🔎 VALIDAR QUE LAS RESERVAS SIGUEN DISPONIBLES
  // =============================
  verificarReservasEstado(reservas: any[]): Observable<boolean> {
    return this.http.post<boolean>(`${this.apiReservas}/verificar-estado`, reservas);
  }

  // =============================
  // 🔥 PAGO CON CULQI (TARJETA + YAPE)
  // =============================
  pagarConTarjeta(payload: { token: string, monto: number }): Observable<any> {
    return this.http.post<any>(`${this.apiPagos}/culqi`, payload);
  }

  // =============================
  // 🔥 REGISTRAR RESERVAS (POST-PAGO)
  // =============================
  registrarMultiples(reservas: any[]): Observable<any[]> {
    return this.http.post<any[]>(`${this.apiReservas}/registrar-multiples`, reservas);
  }

  // =============================
  // 🔥 REGISTRAR MULTIPLES PAGOS
  // =============================
  registrarPagoMultiple(pagos: any[]): Observable<any[]> {
    return this.http.post<any[]>(`${this.apiPagos}/registrar-multiple`, pagos);
  }

  // =============================
  // 🔎 LISTAR RESERVAS POR CLIENTE
  // =============================
    getReservasPorCliente(idCliente: number) {
    return this.http.get<any[]>(`http://localhost:8080/api/reservas/cliente/${idCliente}`);
  }
  // =============================
  // 🔎 LISTAR TODAS LAS RESERVAS
  // =============================
  listarTodas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(this.apiReservas);
  }

  // =============================
  // 🔎 BUSCAR POR ID
  // =============================
  buscarPorId(id: number): Observable<Reserva> {
    return this.http.get<Reserva>(`${this.apiReservas}/${id}`);
  }

  // =============================
  // 🗑 ELIMINAR
  // =============================
  eliminar(id: number): Observable<string> {
    return this.http.delete(`${this.apiReservas}/eliminar/${id}`, {
      responseType: 'text'
    });
  }

  // =============================
  // ✏ ACTUALIZAR ESTADO DE RESERVA
  // =============================
  actualizarReserva(data: any): Observable<any> {
    return this.http.put<any>(`${this.apiReservas}/actualizar-estado`, data);
  }

  // =============================
  // 🔎 LISTAR POR CANCHA Y FECHA
  // =============================
  listarPorCanchaYFecha(canchaId: number, fecha: string): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(`${this.apiReservas}/cancha/${canchaId}/fecha/${fecha}`);
  }

  // =============================
  // 🔎 LISTAR POR CANCHA (SEMANA)
  // =============================
  listarPorCancha(canchaId: number): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(`${this.apiReservas}/cancha/${canchaId}`);
  }

}
