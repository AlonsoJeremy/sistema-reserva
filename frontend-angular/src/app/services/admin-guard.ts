import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const adminGuard = () => {
  const router = inject(Router);

  const adminStr = localStorage.getItem('admin_logueado'); // <-- CORREGIDO

  if (!adminStr) {
    router.navigate(['/auth']);
    return false;
  }

  const admin = JSON.parse(adminStr);

  if (!admin.rol || admin.rol.trim().toUpperCase() !== 'ADMIN') {
    router.navigate(['/dashboard']);
    return false;
  }

  return true;
};
