import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
export const negocioGuard: CanActivateFn = () => {
  const a = inject(AuthService);
  return a.esRol('NEGOCIO') || a.esRol('ADMIN') ? true : inject(Router).createUrlTree(['/cliente']);
};
export const adminGuard: CanActivateFn = () => {
  const a = inject(AuthService);
  return a.esRol('ADMIN') ? true : inject(Router).createUrlTree(['/cliente']);
};
