import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Cliente } from '../../model/cliente';
import { ClienteService } from '../../services/cliente.service';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './perfil.html',
  styleUrls: ['./perfil.css']
})
export class PerfilComponent implements OnInit {
  cliente: Cliente = { id: 0, nombre:'', correo:'', telefono:'', documento:'', username:'' };
  cargando = true;
  errorMensaje = '';
  mensajeExito: string = '';
  mensajeError: string = '';
  mostrarModal = false; // 🔥 AGREGADO: Controla si el modal está visible

  constructor(private clienteService: ClienteService) {} // 🔥 ELIMINADO: Router ya no se necesita

  ngOnInit(): void {
    const raw = localStorage.getItem('cliente_logueado');
    if (!raw) {
      this.errorMensaje = 'No hay datos de sesión';
      this.cargando = false;
      return;
    }

    const stored = JSON.parse(raw);
    const id = stored?.id;
    const correo = stored?.correo;

    if (id) this.cargarPorId(id);
    else if (correo) this.cargarPorCorreo(correo);
    else {
      this.errorMensaje = 'No hay datos de sesión';
      this.cargando = false;
    }
  }

  cargarPorId(id: number): void {
    this.clienteService.obtenerPorId(id).subscribe({
      next: data => { 
        this.cliente = data; 
        this.cargando = false; 
      },
      error: () => { 
        this.errorMensaje = 'Error cargando perfil'; 
        this.cargando = false; 
      }
    });
  }

  cargarPorCorreo(correo: string): void {
    this.clienteService.obtenerPorCorreo(correo).subscribe({
      next: data => { 
        this.cliente = data; 
        this.cargando = false; 
      },
      error: () => { 
        this.errorMensaje = 'Error cargando perfil por correo'; 
        this.cargando = false; 
      }
    });
  }

  guardar(): void {
    if (!this.cliente.id) {
      this.mensajeError = 'ID faltante';
      this.mensajeExito = '';
      this.mostrarToast();
      return;
    }

    this.clienteService.actualizar(this.cliente.id, this.cliente).subscribe({
      next: updated => {
        localStorage.setItem('cliente_logueado', JSON.stringify(updated));
        this.mensajeExito = 'Perfil actualizado correctamente';
        this.mensajeError = '';
        this.mostrarToast();
        
        // 🔥 AGREGADO: Cerrar modal automáticamente después de 2 segundos
        setTimeout(() => {
          this.cerrarModal();
        }, 2000);
      },
      error: () => {
        this.mensajeError = 'Error al actualizar. Verifique los datos';
        this.mensajeExito = '';
        this.mostrarToast();
      }
    });
  }

  mostrarToast(): void {
    setTimeout(() => {
      this.mensajeExito = '';
      this.mensajeError = '';
    }, 3000);
  }

  // 🔥 Abre el modal
  abrirModal(): void {
    this.mostrarModal = true;
    document.body.style.overflow = 'hidden'; // Bloquea el scroll del body
  }

  // 🔥 Cierra el modal
  cerrarModal(): void {
    this.mostrarModal = false;
    document.body.style.overflow = 'auto'; // Restaura el scroll del body
  }
}