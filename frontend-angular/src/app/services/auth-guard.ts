import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

// Esta es nuestra función guardiana.
export const authGuard: CanActivateFn = (route, state) => {
  // 'inject(Router)' es la forma moderna de obtener el servicio de enrutamiento.
  const router = inject(Router);

  // La clave que buscamos en el almacenamiento del navegador.
  const storageKey = 'cliente_logueado';

  // Verificamos si existe el item en localStorage.
  const isLoggedIn = localStorage.getItem(storageKey);

  if (isLoggedIn) {
    // Si el usuario ha iniciado sesión (el item existe), le permitimos el acceso.
    return true;
  } else {
    // Si no, lo redirigimos a la página de login.
    console.log('Acceso denegado. Redirigiendo a /auth'); // Un log para depurar
    router.navigate(['/auth']);
    return false; // <-- Crucial: Bloqueamos el acceso.
  }
};
