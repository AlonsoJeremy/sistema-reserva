import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Cliente } from '../../model/cliente';
import { ClienteService } from '../../services/cliente.service';
import { UsuarioService } from '../../services/usuario.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './auth.html',
  styleUrl: './auth.css'
})
export class AuthComponent {

  vista = signal<'login' | 'registro'>('login');

  // LOGIN usa "username" para admin y "correo" para cliente
  loginData = { username: '', password: '' };
  // REGISTRO (solo clientes)
  registroData: Cliente = {
    nombre: '',
    correo: '',
    telefono: '',
    documento: '',
    username: '',
    password: ''
  };

  notificacion = signal<{ mensaje: string, tipo: 'exito' | 'error' | 'warning' } | null>(null);

  constructor(
    private clienteService: ClienteService,
    private usuarioService: UsuarioService,
    private router: Router
  ) {}

  // ----------------------------------------------------------------
  // 🔥 LOGIN
  // ----------------------------------------------------------------
  onLogin() {

    if (!this.validarLogin()) return;

    // 1️⃣ Intentamos primero login ADMIN (username + password)
    this.usuarioService.login({
      username: this.loginData.username,
      password: this.loginData.password
    }).subscribe({
              next: (admin) => {

            if (admin && admin.rol && admin.rol.trim().toUpperCase() === 'ADMIN') {

              this.mostrarNotificacion(
                `<strong>Bienvenido Administrador</strong><span>Ingresando...</span>`,
                'exito'
              );

              localStorage.setItem('admin_logueado', JSON.stringify(admin));

              setTimeout(() => this.router.navigate(['/admin']), 1000);
              return;
            }

            // Si entra aquí es porque no es admin
            // entonces NO sigas intentando login cliente
            this.manejarErrorLogin(null);
          },


      error: () => {
        // 👉 Si falla, probamos login CLIENTE
        this.loginComoCliente();
      }
    });
  }

  private loginComoCliente() {

    const datos = {
      correo: this.loginData.username,   // porque el input es el mismo
      password: this.loginData.password
    };

    this.clienteService.login(datos).subscribe({
      next: (cliente) => {

        this.mostrarNotificacion(
          `<strong>Bienvenido de vuelta</strong><span> Ingreso exitoso</span>`,
          'exito'
        );

        localStorage.setItem('cliente_logueado', JSON.stringify(cliente));

        setTimeout(() => this.router.navigate(['/dashboard']), 1000);
      },

      error: (err) => this.manejarErrorLogin(err)
    });
  }

  // ----------------------------------------------------------------
  // 🔥 REGISTRO CLIENTE
  // ----------------------------------------------------------------
  onRegister() {

    if (!this.validarRegistro()) return;

    this.clienteService.registrar(this.registroData).subscribe({
      next: (cliente) => {

        this.mostrarNotificacion(
          `<strong>¡Cuenta creada! 🎉</strong><span> Bienvenido, ${cliente.nombre}</span>`,
          'exito'
        );

        setTimeout(() => {
          this.vista.set('login');
          this.limpiarFormularioRegistro();
        }, 1500);
      },

      error: (err) => this.manejarErrorRegistro(err)
    });
  }

  // ----------------------------------------------------------------
  // VALIDACIONES
  // ----------------------------------------------------------------
  private validarLogin(): boolean {

    if (!this.loginData.username || !this.loginData.password) {
      this.mostrarNotificacion(
        `<strong>Campos vacíos</strong><span> Ingresa usuario/correo y contraseña</span>`,
        'warning'
      );
      return false;
    }

    return true;
  }

      private validarRegistro(): boolean {

      const { nombre, correo, telefono, documento, username, password } = this.registroData;

      // NOMBRE
      if (!/^[a-zA-ZÀ-ÿ\s]{3,40}$/.test(nombre)) {
        this.mostrarNotificacion(
          `<strong>Nombre inválido</strong><span> Debe tener mínimo 3 letras y solo caracteres válidos</span>`,
          'warning'
        );
        return false;
      }

      // CORREO
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(correo)) {
        this.mostrarNotificacion(
          `<strong>Correo inválido</strong><span> Ingresa un correo válido</span>`,
          'warning'
        );
        return false;
      }

      // TELÉFONO (9 dígitos Perú)
      if (!/^\d{9}$/.test(telefono)) {
        this.mostrarNotificacion(
          `<strong>Teléfono inválido</strong><span> Debe contener 9 dígitos</span>`,
          'warning'
        );
        return false;
      }

      // DOCUMENTO (DNI Perú 8 dígitos)
      if (!/^\d{8}$/.test(documento)) {
        this.mostrarNotificacion(
          `<strong>DNI inválido</strong><span> Debe tener exactamente 8 dígitos</span>`,
          'warning'
        );
        return false;
      }

      // USERNAME
      if (!/^[a-zA-Z0-9]{4,20}$/.test(username)) {
        this.mostrarNotificacion(
          `<strong>Usuario inválido</strong><span> Debe tener mínimo 4 caracteres, sin espacios</span>`,
          'warning'
        );
        return false;
      }

      // PASSWORD
      if (!password || password.toString().length < 6) {
        this.mostrarNotificacion(
          `<strong>Contraseña muy corta</strong><span> Mínimo 6 caracteres</span>`,
          'warning'
        );
        return false;
      }

      return true;
    }


  // ----------------------------------------------------------------
  // ERRORES
  // ----------------------------------------------------------------
  private manejarErrorLogin(error: any) {

    this.mostrarNotificacion(
      `<strong>Credenciales incorrectas</strong>
       <span>Usuario/correo o contraseña inválidos</span>`,
      'error'
    );
  }

  private manejarErrorRegistro(error: any) {

    this.mostrarNotificacion(
      `<strong>Error al registrar</strong>
       <span>${error.error || 'No se pudo registrar.'}</span>`,
      'error'
    );
  }

  // ----------------------------------------------------------------
  // UTILIDADES
  // ----------------------------------------------------------------
  private mostrarNotificacion(mensaje: string, tipo: 'exito' | 'error' | 'warning') {
    this.notificacion.set({ mensaje, tipo });

    setTimeout(() => this.notificacion.set(null), 3500);
  }

  private limpiarFormularioRegistro() {
    this.registroData = {
      nombre: '',
      correo: '',
      telefono: '',
      documento: '',
      username: '',
      password: ''
    };
  }
}
