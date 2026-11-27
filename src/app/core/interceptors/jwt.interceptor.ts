import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * Interceptor funcional para Spring Security (JWT).
 *
 * Hace dos cosas con TODAS las peticiones HTTP que salen hacia el backend:
 * 1. Si hay un token guardado, agrega la cabecera `Authorization: Bearer <token>`.
 * 2. Si el backend responde 401 (sesión vencida) estando logueado, cierra la sesión
 *    y lleva al usuario al login, para que ingrese de nuevo.
 *
 * El login y el registro quedan afuera del punto 2: allí un 401 solo significa
 * "correo o contraseña incorrectos" y lo maneja cada pantalla.
 */
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const token = auth.obtenerToken();
  const peticion = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(peticion).pipe(
    catchError((err) => {
      const esDeAutenticacion = req.url.includes('/auth/login') || req.url.includes('/auth/registro');

      if (err instanceof HttpErrorResponse && err.status === 401 && token && !esDeAutenticacion) {
        auth.logout();
        void router.navigate(['/login'], {
          queryParams: { returnUrl: router.url, sesionVencida: '1' },
        });
      }

      return throwError(() => err);
    }),
  );
};