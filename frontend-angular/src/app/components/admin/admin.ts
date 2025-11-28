import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css']
})
export class AdminComponent {

  tab: 'reservas' | 'usuarios' | 'clientes' | 'canchas' = 'reservas';

  reservas: any[] = [];
  usuarios: any[] = [];
  canchas: any[] = [];
  clientes: any[] = [];

  creandoCancha = false;

  // Modal eliminar UNA reserva
  modalVisible = false;
  reservaAEliminar: any = null;

  // Modal eliminar TODAS
  modalEliminarTodo = false;

  nueva = {
    nombre: '',
    tipo: '',
    precioDia: 0,
    precioNoche: 0,
    estado: 'DISPONIBLE'
  };

  apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {
    this.loadReservas();
    this.loadUsuarios();
    this.loadClientes();
    this.loadCanchas();
  }

  cambiarTab(tab: 'reservas' | 'usuarios' | 'clientes' | 'canchas') {
    this.tab = tab;
  }

  // ================= CLIENTES =================
  loadClientes() {
    this.http.get<any[]>(`${this.apiUrl}/clientes`)
      .subscribe(c => this.clientes = c);
  }

  getClienteNombre(id: number) {
    const c = this.clientes.find(cli => cli.id === id);
    return c ? c.nombre : '—';
  }

  // ================= RESERVAS =================

  loadReservas() {
    this.http.get<any[]>(`${this.apiUrl}/reservas`)
      .subscribe(r => this.reservas = [...r]);
  }

  actualizarEstadoReserva(id: number, estado: string) {
    this.http.put(`${this.apiUrl}/reservas/actualizar-estado`, { id, estado })
      .subscribe(() => {
        this.reservas = this.reservas.map(r =>
          r.id === id ? { ...r, estado } : r
        );
        this.toast(`Reserva #${id} → ${estado}`, 'success');
      });
  }

  abrirModalEliminar(reserva: any) {
    this.reservaAEliminar = reserva;
    this.modalVisible = true;
  }

  cerrarModal() {
    this.modalVisible = false;
    this.reservaAEliminar = null;
  }

  confirmarEliminacion() {
    if (!this.reservaAEliminar) return;

    const id = this.reservaAEliminar.id;

    this.http.delete(`${this.apiUrl}/reservas/eliminar/${id}`)
      .subscribe(() => {

        this.reservas = this.reservas.filter(r => r.id !== id);

        this.toast(`Reserva #${id} eliminada`, 'danger');

        this.cerrarModal();
      });
  }

  // ================= ELIMINAR TODAS =================

  abrirModalEliminarTodo() {
    this.modalEliminarTodo = true;
  }

  cerrarModalTodo() {
    this.modalEliminarTodo = false;
  }

  confirmarEliminarTodo() {
    this.http.delete(`${this.apiUrl}/reservas/eliminar-todos`)
      .subscribe(() => {

        this.reservas = [];

        this.toast('Todas las reservas fueron eliminadas', 'danger');

        this.cerrarModalTodo();
      });
  }

  // ================= ELIMINAR PENDIENTES =================
  eliminarPendientes() {
    this.http.delete(`${this.apiUrl}/reservas/eliminar-pendientes`)
      .subscribe(() => {
        this.loadReservas();
        this.toast("Reservas pendientes eliminadas", "danger");
      });
  }

  // ================= USUARIOS =================
  loadUsuarios() {
    this.http.get<any[]>(`${this.apiUrl}/usuarios`)
      .subscribe(u => this.usuarios = u);
  }

  // ================= CANCHAS =================

  loadCanchas() {
    this.http.get<any[]>(`${this.apiUrl}/canchas`)
      .subscribe(c => this.canchas = c);
  }

  nuevaCancha() {
    this.creandoCancha = true;
  }

  cancelarNuevaCancha() {
    this.creandoCancha = false;
  }

  guardarCancha() {
    this.http.post(`${this.apiUrl}/canchas/registrar`, this.nueva)
      .subscribe(() => {
        this.creandoCancha = false;
        this.loadCanchas();
        this.toast(`Cancha "${this.nueva.nombre}" creada`, 'success');

        this.nueva = {
          nombre: '',
          tipo: '',
          precioDia: 0,
          precioNoche: 0,
          estado: 'DISPONIBLE'
        };
      });
  }

  actualizarCancha(cancha: any) {
    this.http.put(`${this.apiUrl}/canchas/${cancha.id}`, cancha)
      .subscribe(() => {
        this.toast(`Cancha "${cancha.nombre}" actualizada`, 'info');
      });
  }

  eliminarCancha(id: number, nombre: string) {
    this.http.delete(`${this.apiUrl}/canchas/eliminar/${id}`)
      .subscribe(() => {
        this.canchas = this.canchas.filter(c => c.id !== id);
        this.toast(`Cancha "${nombre}" eliminada`, 'danger');
      });
  }

  // ================= ESTADOS VISUALES =================
  getEstadoClase(estado: string): string {
    switch (estado) {
      case 'CONFIRMADA':
      case 'PAGO_COMPLETADO':
        return 'estado-ok';
      case 'PENDIENTE':
      case 'PENDIENTE_PAGO':
        return 'estado-pendiente';
      case 'CANCELADA':
      case 'EXPIRADA':
      case 'PAGO_FALLIDO':
        return 'estado-cancelada';
      default:
        return 'estado-otro';
    }
  }

  // ================= TOASTS =================
  toast(msg: string, type: 'success' | 'info' | 'danger') {
    const cont = document.getElementById('toastContainer');
    if (!cont) return;

    const toast = document.createElement('div');
    toast.classList.add('toast', type);

    toast.innerHTML = `
      <span>${msg}</span>
      <button class="close-btn">×</button>
    `;

    cont.appendChild(toast);

    toast.querySelector('.close-btn')?.addEventListener('click', () => {
      toast.classList.add('hide');
      setTimeout(() => toast.remove(), 400);
    });

    setTimeout(() => {
      toast.classList.add('hide');
      setTimeout(() => toast.remove(), 400);
    }, 3500);
  }

  logout() {
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = '/auth';
  }
}
