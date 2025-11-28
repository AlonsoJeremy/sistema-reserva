import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { PerfilComponent } from '../../perfil/perfil';
import { MisReservasComponent } from '../../mis-reservas/mis-reservas'; // ✅ Importar

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, PerfilComponent, MisReservasComponent], // ✅ Agregar
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {

  @Input() cliente: any;
  @ViewChild('perfilModal') perfilModal!: PerfilComponent;
  @ViewChild('reservasModal') reservasModal!: MisReservasComponent; // ✅ Agregar

  constructor(private router: Router) { }

  ngOnInit(): void {
    const raw = localStorage.getItem('cliente_logueado');
    if (raw) {
      this.cliente = JSON.parse(raw);
    }
  }

  logout(): void {
    localStorage.clear();
    sessionStorage.clear();
    this.router.navigate(['/auth']);
  }

  // ✅ Abrir modal de reservas
  irAMisReservas(): void {
    this.reservasModal.abrirModal();
  }

  irAlPerfil(): void {
    const raw = localStorage.getItem('cliente_logueado');
    if (!raw) {
      this.router.navigate(['/auth']);
      return;
    }
    this.perfilModal.abrirModal();
  }

  scrollToSection(sectionId: string): void {
    if (this.router.url !== '/' && this.router.url !== '/dashboard') {
      this.router.navigate(['/']).then(() => {
        setTimeout(() => {
          this.executeScroll(sectionId);
        }, 100);
      });
    } else {
      this.executeScroll(sectionId);
    }
  }

  private executeScroll(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}