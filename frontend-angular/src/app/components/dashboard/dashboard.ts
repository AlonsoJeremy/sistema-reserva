import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { HeaderComponent } from '../shared/header/header.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit {

  cliente: any = null;
  canchas: any[] = [];

  apiUrl = 'http://localhost:8080/api/canchas';

  constructor(
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    const data = localStorage.getItem('cliente_logueado');

    if (data) {
      this.cliente = JSON.parse(data);
    } else {
      this.router.navigate(['/auth']);
      return;
    }

    this.cargarCanchas();
  }

  cargarCanchas() {
    this.http.get<any[]>(this.apiUrl)
      .subscribe({
        next: res => this.canchas = res,
        error: err => console.error('Error cargando canchas', err)
      });
  }

  logout(): void {
    localStorage.clear();
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }

  scrollToFields(): void {
    const element = document.getElementById('nuestras-canchas');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
