  import { Injectable } from '@angular/core';
  import { HttpClient } from '@angular/common/http';
  import { Observable } from 'rxjs';
  import { Cliente } from '../model/cliente';

  @Injectable({
    providedIn: 'root'
  })
  export class ClienteService {

    private apiUrl = 'http://localhost:8080/api/clientes'; // Tu backend

    constructor(private http: HttpClient) { }

    // 🔹 Registrar cliente
    registrar(cliente: Cliente): Observable<Cliente> {
      return this.http.post<Cliente>(`${this.apiUrl}/registrar`, cliente);
    }

    // 🔹 Login
    login(credenciales: any): Observable<Cliente> {
      return this.http.post<Cliente>(`${this.apiUrl}/login`, credenciales);
    }

    // 🔹 Obtener cliente por ID
    obtenerPorId(id: number): Observable<Cliente> {
      return this.http.get<Cliente>(`${this.apiUrl}/${id}`);
    }

    // 🔹 Obtener cliente por correo
    obtenerPorCorreo(correo: string): Observable<Cliente> {
      return this.http.get<Cliente>(`${this.apiUrl}/buscar/${correo}`);
    }

    // 🔹 Actualizar cliente
    actualizar(id: number, cliente: Cliente): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.apiUrl}/actualizar/${id}`, cliente);
    }


    // 🔹 Eliminar cliente (opcional)
    eliminar(id: number): Observable<any> {
      return this.http.delete(`${this.apiUrl}/eliminar/${id}`);
    }
  }
