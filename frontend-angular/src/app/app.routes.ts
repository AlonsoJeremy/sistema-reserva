import { Routes } from '@angular/router';
import { AuthComponent } from './components/auth/auth';
import { DashboardComponent } from './components/dashboard/dashboard';
import { PagoComponent } from './components/pago/pago';
import { AdminComponent } from './components/admin/admin';
import { authGuard } from './services/auth-guard';
import { adminGuard } from './services/admin-guard';

export const routes: Routes = [
  { path: 'auth', component: AuthComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  {
    path: 'nueva-reserva/:id',
    loadComponent: () =>
      import('./components/nueva-reserva/nueva-reserva')
        .then(m => m.NuevaReservaComponent),
    canActivate: [authGuard]
  },
  
  { path: 'pago', component: PagoComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [adminGuard] },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: 'auth' }
];