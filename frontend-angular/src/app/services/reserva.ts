import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reserva } from '../model/reserva';

@Injectable({
  providedIn: 'root'
})
export class ReservaService {
  private apiUrl = 'http://localhost:8080/api/reservas';

  constructor(private http: HttpClient) { }

  /**
   * Obtiene todas las reservas de un cliente específico por su ID.
   * @param clienteId El ID del cliente.
   * @returns Un Observable con un array de Reservas.
   */
  getReservasPorCliente(clienteId: number): Observable<Reserva[]> {
    // Construimos la URL, por ejemplo: http://localhost:8080/api/reservas/cliente/1
    return this.http.get<Reserva[]>(`${this.apiUrl}/cliente/${clienteId}`);

  }
  // En reserva.service.ts
  registrar(reserva: Reserva): Observable<Reserva> {
  return this.http.post<Reserva>(`${this.apiUrl}/registrar`, reserva);
}
}
