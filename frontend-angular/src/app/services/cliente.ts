import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cliente } from '../model/cliente';

@Injectable({
  providedIn: 'root'
})
export class ClienteService {
  // La URL base de tu API. ¡Asegúrate de que coincida con tu backend!
  private apiUrl = 'http://localhost:8080/api/clientes';

  constructor(private http: HttpClient) { }

  registrar(cliente: Cliente): Observable<Cliente> {
    return this.http.post<Cliente>(`${this.apiUrl}/registrar`, cliente);
  }

  login(credenciales: any): Observable<Cliente> {
    return this.http.post<Cliente>(`${this.apiUrl}/login`, credenciales);
  }
}
